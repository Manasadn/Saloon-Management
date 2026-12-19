import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";

const MAX_RESEND = 4;
const OTP_SECONDS = 300; // 5 minutes

function PhoneAuth() {
  const navigate = useNavigate();
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [resendCount, setResendCount] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Countdown timer for OTP expiry
  useEffect(() => {
    if (!confirmation || secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [confirmation, secondsLeft]);

  const formatTime = (s) =>
    `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  // Starts with 6, 7, 8 or 9 and has exactly 10 digits
  const isValidMobile = (num) => /^[6-9]\d{9}$/.test(num);

  const sendOtp = async (isResend = false) => {
    setError("");

    if (!navigator.onLine) {
      setError("Mobile not connected to internet");
      return;
    }
    if (!mobile) {
      setError("Please enter the mobile number to continue");
      return;
    }
    if (!isValidMobile(mobile)) {
      setError("Mobile number you entered is invalid");
      return;
    }
    if (isResend && resendCount >= MAX_RESEND) {
      setError("You have reached the maximum number of resend attempts");
      return;
    }

    try {
      setLoading(true);

      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(
          auth,
          "recaptcha-container",
          { size: "invisible" }
        );
      }

      const result = await signInWithPhoneNumber(
        auth,
        `+91${mobile}`,
        window.recaptchaVerifier
      );

      setConfirmation(result);
      setOtp("");
      setSecondsLeft(OTP_SECONDS);
      if (isResend) setResendCount((c) => c + 1);
    } catch (err) {
      console.error(err);
      // Reset reCAPTCHA so the user can try again
      if (window.recaptchaVerifier) {
        window.recaptchaVerifier.clear();
        window.recaptchaVerifier = null;
      }
      if (err.code === "auth/invalid-phone-number") {
        setError("Mobile number you entered is invalid");
      } else if (err.code === "auth/too-many-requests") {
        setError("Too many attempts. Please try again later.");
      } else if (err.code === "auth/billing-not-enabled") {
        setError("Real SMS needs billing. Use the test phone number.");
      } else {
        setError("Error: " + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    setError("");

    if (!navigator.onLine) {
      setError("Mobile not connected to internet");
      return;
    }
    if (!otp) {
      setError("Please enter the otp");
      return;
    }
    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter the valid otp number");
      return;
    }
    if (secondsLeft <= 0) {
      setError("Code has expired. Please resend the OTP.");
      return;
    }

    try {
      setLoading(true);
      const result = await confirmation.confirm(otp);
      const user = result.user;
      const ref = doc(db, "customer", user.uid);
      const snap = await getDoc(ref);

      alert("You have completed phone authentication successfully");

      if (snap.exists() && snap.data().name) {
        // Returning customer who already registered
        navigate("/");
      } else {
        // New customer: save phone details, then register
        await setDoc(
          ref,
          {
            mobile_number: mobile,
            status: "OV",
            resend_count: resendCount,
            created_by: user.uid,
            created_at: serverTimestamp(),
          },
          { merge: true }
        );
        navigate("/register");
      }
    } catch (err) {
      console.error(err);
      if (err.code === "auth/invalid-verification-code") {
        setError("Otp you entered is invalid");
      } else if (err.code === "auth/code-expired") {
        setError("Code has expired. Please resend the OTP.");
      } else {
        setError("Error: " + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="home-container">
      <h1>Login</h1>
      <p>Enter your mobile number to continue.</p>

      <section className="selection-card">
        <h2>Phone Authentication</h2>

        <label>Mobile Number</label>
        <div className="phone-row">
          <span className="phone-prefix">+91</span>
          <input
            type="tel"
            className="field-input"
            placeholder="Enter 10 digit mobile number"
            value={mobile}
            maxLength={10}
            disabled={!!confirmation}
            onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
          />
        </div>

        {!confirmation ? (
          <button onClick={() => sendOtp(false)} disabled={loading}>
            {loading ? "Sending..." : "Send OTP"}
          </button>
        ) : (
          <>
            <label>Enter OTP</label>
            <input
              type="tel"
              className="field-input otp-input"
              placeholder="6 digit code"
              value={otp}
              maxLength={6}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            />

            <p className="timer-text">
              {secondsLeft > 0
                ? `Code expires in ${formatTime(secondsLeft)}`
                : "Code has expired"}
            </p>

            <button onClick={verifyOtp} disabled={loading}>
              {loading ? "Verifying..." : "Verify"}
            </button>

            <button
              className="back-button"
              onClick={() => sendOtp(true)}
              disabled={loading || resendCount >= MAX_RESEND}
            >
              Resend OTP ({MAX_RESEND - resendCount} left)
            </button>

            <button
              className="back-button"
              onClick={() => {
                setConfirmation(null);
                setOtp("");
                setError("");
              }}
            >
              Change number
            </button>
          </>
        )}

        {error && <p className="error-text">{error}</p>}

        <div id="recaptcha-container"></div>
      </section>
    </main>
  );
}

export default PhoneAuth;