import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";
import SocialButtons from "../components/SocialButtons";

const staffHome = (role) =>
  ({ admin: "/admin", salon_owner: "/owner" })[role] || "/stylist-panel";

const MAX_RESEND = 4;
const OTP_SECONDS = 300; // 5 minutes

function OtpBoxes({ value, onChange }) {
  const refs = useRef([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || "");

  const update = (i, ch) => {
    const next = [...digits];
    next[i] = ch;
    onChange(next.join(""));
  };

  const handleChange = (i, e) => {
    const ch = e.target.value.replace(/\D/g, "").slice(-1);
    if (!ch) return;
    update(i, ch);
    if (i < 5) refs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === "Backspace") {
      if (digits[i]) {
        update(i, "");
      } else if (i > 0) {
        update(i - 1, "");
        refs.current[i - 1]?.focus();
      }
    }
  };

  const handlePaste = (e) => {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!text) return;
    e.preventDefault();
    onChange(text);
    refs.current[Math.min(text.length, 5)]?.focus();
  };

  return (
    <div className="otp-boxes" onPaste={handlePaste}>
      {digits.map((d, i) => (
        <span key={i} className="otp-slot">
          <input
            ref={(el) => (refs.current[i] = el)}
            className="otp-box"
            type="tel"
            inputMode="numeric"
            maxLength={1}
            value={d}
            onChange={(e) => handleChange(i, e)}
            onKeyDown={(e) => handleKeyDown(i, e)}
          />
          {i === 2 && <span className="otp-dash">-</span>}
        </span>
      ))}
    </div>
  );
}

function PhoneAuth() {
  const navigate = useNavigate();
  const [signUpMode, setSignUpMode] = useState(false);
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [resendCount, setResendCount] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const verifierRef = useRef(null);

  const clearVerifier = () => {
    if (verifierRef.current) {
      try {
        verifierRef.current.clear();
      } catch {
        // already cleared
      }
      verifierRef.current = null;
    }
    const box = document.getElementById("recaptcha-container");
    if (box) box.innerHTML = "";
  };

  useEffect(() => {
    return () => clearVerifier();
  }, []);

  useEffect(() => {
    if (!confirmation || secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [confirmation, secondsLeft]);

  const formatTime = (s) =>
    `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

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

      clearVerifier();
      verifierRef.current = new RecaptchaVerifier(auth, "recaptcha-container", {
        size: "invisible",
      });

      const result = await signInWithPhoneNumber(
        auth,
        `+91${mobile}`,
        verifierRef.current
      );

      setConfirmation(result);
      setOtp("");
      setSecondsLeft(OTP_SECONDS);
      if (isResend) setResendCount((c) => c + 1);
    } catch (err) {
      console.error(err);
      clearVerifier();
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

      // Salon owners and stylists have a staff document
      const staffSnap = await getDoc(doc(db, "staff", user.uid));
      if (staffSnap.exists()) {
        alert("You have completed phone authentication successfully");
        navigate(
          staffHome(staffSnap.data().role)
        );
        return;
      }

      const ref = doc(db, "customer", user.uid);
      const snap = await getDoc(ref);

      alert("You have completed phone authentication successfully");

      if (snap.exists() && snap.data().name) {
        navigate("/");
      } else {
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

  const handleSocialLogin = async (user) => {
    try {
      const staff = await getDoc(doc(db, "staff", user.uid));
      if (staff.exists()) {
        navigate(staffHome(staff.data().role));
        return;
      }
      const snap = await getDoc(doc(db, "customer", user.uid));
      navigate(snap.data()?.name ? "/" : "/register");
    } catch (err) {
      console.error(err);
      setError("Error: " + err.message);
    }
  };

  return (
    <main className="home-container">
      <h1>{signUpMode ? "Sign up" : "Login"}</h1>
      <p>
        {signUpMode
          ? "New here? Enter your mobile number. You will fill in your details after the OTP."
          : "Enter your mobile number to continue."}
      </p>

      <section className="selection-card">
        <h2>{confirmation ? "Enter your otp" : "Phone Authentication"}</h2>

        {!confirmation ? (
          <>
            <label>Mobile Number</label>
            <div className="phone-row">
              <span className="phone-prefix">+91</span>
              <input
                type="tel"
                className="field-input"
                placeholder="mobile number"
                value={mobile}
                maxLength={10}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
              />
            </div>

            <button onClick={() => sendOtp(false)} disabled={loading}>
              {loading ? "Sending..." : "Send OTP"}
            </button>

            <p className="switch-line">
              {signUpMode ? "Already have an account? " : "Don't have an account? "}
              <button
                className="link-btn"
                onClick={() => {
                  setSignUpMode(!signUpMode);
                  setError("");
                }}
              >
                {signUpMode ? "Log in" : "Sign up"}
              </button>
            </p>

            <SocialButtons onDone={handleSocialLogin} onError={setError} />
          </>
        ) : (
          <>
            <p className="timer-text">Enter the code we send to +91 {mobile}</p>

            <OtpBoxes value={otp} onChange={setOtp} />

            <p className="timer-text">
              {secondsLeft > 0
                ? `Code is expired in ${formatTime(secondsLeft)}`
                : "Code has expired"}
            </p>

            <button
              className="link-btn resend-link"
              onClick={() => sendOtp(true)}
              disabled={loading || resendCount >= MAX_RESEND}
            >
              Resend ({MAX_RESEND - resendCount} left)
            </button>

            <button onClick={verifyOtp} disabled={loading}>
              {loading ? "Verifying..." : "Verify"}
            </button>

            <button
              className="back-button"
              onClick={() => {
                setConfirmation(null);
                setOtp("");
                setError("");
                clearVerifier();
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