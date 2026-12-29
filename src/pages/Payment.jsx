import { useState } from "react";
import { useLocation, useNavigate, Navigate } from "react-router-dom";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";

const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY_ID;

const loadRazorpay = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

function Payment() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [method, setMethod] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!state || !state.appointmentId) return <Navigate to="/" replace />;

  const total = state.total;
  const advance = Math.max(1, Math.round(total * 0.5)); // assumption: advance = 50%
  const amount = method === "advance" ? advance : total;

  const saveAndFinish = async (paymentId) => {
    await updateDoc(doc(db, "appointment", state.appointmentId), {
      payment_method: method === "advance" ? "Pay Advance" : "Pay Now",
      amount_paid: amount,
      amount_remaining: total - amount,
      payment_status: "PAID",
      order_status: "SC",
      payment_id: paymentId,
      modified_by: auth.currentUser.uid,
      modified_at: serverTimestamp(),
    });
    alert(
      method === "advance"
        ? "You should pay the remaining amount after completion of the service"
        : "Payment successful"
    );
    navigate("/orders");
  };

  const handleAgree = async () => {
    setError("");

    if (!navigator.onLine) {
      setError("Mobile not connected to internet");
      return;
    }
    if (!method) {
      setError("Please select a payment method");
      return;
    }

    // No key set: keep the simulated payment so the flow still works
    if (!RAZORPAY_KEY) {
      try {
        setLoading(true);
        await saveAndFinish("simulated");
      } catch (err) {
        console.error(err);
        setError("Error: " + err.message);
      } finally {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    const ready = await loadRazorpay();
    if (!ready) {
      setLoading(false);
      setError("Could not load the payment window. Check your internet.");
      return;
    }

    const checkout = new window.Razorpay({
      key: RAZORPAY_KEY,
      amount: amount * 100, // Razorpay uses paise
      currency: "INR",
      name: "SalonCare",
      description: `${method === "advance" ? "Advance" : "Full"} payment: ${state.salonName || "Salon"}`,
      prefill: { contact: auth.currentUser?.phoneNumber || "" },
      theme: { color: "#a34f65" },
      handler: async (response) => {
        try {
          await saveAndFinish(response.razorpay_payment_id);
        } catch (err) {
          console.error(err);
          setError(
            "Payment done (id " +
              response.razorpay_payment_id +
              ") but saving failed: " +
              err.message
          );
        } finally {
          setLoading(false);
        }
      },
      modal: {
        ondismiss: () => setLoading(false),
      },
    });

    checkout.on("payment.failed", (resp) => {
      setError("Payment failed: " + (resp.error?.description || "please try again"));
      setLoading(false);
    });

    checkout.open();
  };

  return (
    <main className="home-container">
      <h1>Payment</h1>
      <p>{state.salonName}</p>

      <section className="selection-card">
        <h2>Select Payment Method</h2>

        <div
          className={`stylist-option ${method === "now" ? "selected" : ""}`}
          onClick={() => setMethod("now")}
        >
          <div className="stylist-info">
            <h3>Pay Now</h3>
            <p>Pay the full amount: Rs {total}</p>
          </div>
          <input
            type="radio"
            checked={method === "now"}
            onChange={() => setMethod("now")}
          />
        </div>

        <div
          className={`stylist-option ${method === "advance" ? "selected" : ""}`}
          onClick={() => setMethod("advance")}
        >
          <div className="stylist-info">
            <h3>Pay Advance</h3>
            <p>Pay Rs {advance} now, the rest after the service</p>
          </div>
          <input
            type="radio"
            checked={method === "advance"}
            onChange={() => setMethod("advance")}
          />
        </div>

        {method && <p className="total-line">You will pay: Rs {amount}</p>}
        {method === "advance" && (
          <p className="error-text">
            The remaining amount to be paid after the service is completed.
          </p>
        )}

        <button onClick={handleAgree} disabled={loading}>
          {loading ? "Processing..." : "Agree"}
        </button>

        {!RAZORPAY_KEY && (
          <p className="timer-text">Test mode: payment is simulated (no key set).</p>
        )}

        {error && <p className="error-text">{error}</p>}
      </section>
    </main>
  );
}

export default Payment;