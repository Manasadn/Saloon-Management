import { useState } from "react";
import { useLocation, useNavigate, Navigate } from "react-router-dom";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";

function Payment() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [method, setMethod] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!state || !state.appointmentId) return <Navigate to="/" replace />;

  const total = state.total;
  const advance = Math.round(total * 0.5); // assumption: advance = 50%
  const amount = method === "advance" ? advance : total;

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
    try {
      setLoading(true);
      await updateDoc(doc(db, "appointment", state.appointmentId), {
        payment_method: method === "advance" ? "Pay Advance" : "Pay Now",
        amount_paid: amount,
        amount_remaining: total - amount,
        payment_status: "PAID",
        modified_by: auth.currentUser.uid,
        modified_at: serverTimestamp(),
      });
      alert(
        method === "advance"
          ? "You should pay the remaining amount after completion of the service"
          : "Payment successful"
      );
      navigate("/");
    } catch (err) {
      console.error(err);
      setError("Error: " + err.message);
    } finally {
      setLoading(false);
    }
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

        {error && <p className="error-text">{error}</p>}
      </section>
    </main>
  );
}

export default Payment;