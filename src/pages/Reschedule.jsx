import { useEffect, useState } from "react";
import { useLocation, useNavigate, Navigate } from "react-router-dom";
import { doc, getDoc, updateDoc, deleteField } from "firebase/firestore";
import { db } from "../firebase";

function Reschedule() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [appt, setAppt] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const appointmentId = state?.appointmentId;

  useEffect(() => {
    if (!appointmentId) return;
    const load = async () => {
      const snap = await getDoc(doc(db, "appointment", appointmentId));
      if (snap.exists()) setAppt(snap.data());
    };
    load();
  }, [appointmentId]);

  if (!appointmentId) return <Navigate to="/orders" replace />;
  if (!appt) return null;

  const offer = appt.reschedule_offer;

  const handleConfirm = async () => {
    setError("");
    if (!navigator.onLine) {
      setError("Mobile not connected to internet");
      return;
    }
    try {
      setLoading(true);
      await updateDoc(doc(db, "appointment", appointmentId), {
        appointment_date: offer.date,
        appointment_time: offer.time,
        reschedule_offer: deleteField(),
      });
      alert("Your appointment is rescheduled successfully");
      navigate("/orders");
    } catch (err) {
      console.error(err);
      setError("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="home-container">
      <h1>Reschedule</h1>

      <section className="selection-card">
        {!offer ? (
          <p className="timer-text">There is no reschedule offer for this appointment.</p>
        ) : (
          <>
            <p className="salon-line"><b>Stylist:</b> {appt.stylist_name}</p>
            <p className="salon-line"><b>Services:</b> {(appt.services || []).join(", ")}</p>
            <p className="salon-line">
              <b>Current:</b> {appt.appointment_date} · {appt.appointment_time}
            </p>
            <p className="success-text">
              Offered: {offer.date} · {offer.time}
            </p>

            <button onClick={handleConfirm} disabled={loading}>
              {loading ? "Confirming..." : "Confirm"}
            </button>
            <div className="salon-actions">
              <button
                className="back-button"
                onClick={() => alert("Call option will be connected later")}
              >
                Call
              </button>
              <button
                className="back-button"
                onClick={() => alert("Chat option will be connected later")}
              >
                Chat
              </button>
            </div>
          </>
        )}

        <button className="back-button" onClick={() => navigate("/orders")}>
          Go Back
        </button>
        {error && <p className="error-text">{error}</p>}
      </section>
    </main>
  );
}

export default Reschedule;