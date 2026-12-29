import { useEffect, useState } from "react";
import { useLocation, useNavigate, Navigate } from "react-router-dom";
import { doc, getDoc, updateDoc, deleteField, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";
import { getOrCreateChat } from "../utils/chat";

function Reschedule() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [appt, setAppt] = useState(null);
  const [distance, setDistance] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const appointmentId = state?.appointmentId;

  useEffect(() => {
    if (!appointmentId) return;
    const load = async () => {
      try {
        const snap = await getDoc(doc(db, "appointment", appointmentId));
        if (!snap.exists()) return;
        const data = snap.data();
        setAppt(data);
        if (data.salon_id) {
          const s = await getDoc(doc(db, "salon", data.salon_id));
          if (s.exists()) setDistance(s.data().distance || "");
        }
        if (data.stylist_id) {
          const st = await getDoc(doc(db, "stylist", data.stylist_id));
          if (st.exists()) setPhone(st.data().phone || "");
        }
      } catch (err) {
        console.error(err);
        setError("Error: " + err.message);
      }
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
        modified_by: auth.currentUser.uid,
        modified_at: serverTimestamp(),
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

  const handleCall = () => {
    if (!phone) {
      setError("The stylist's phone number is not available yet.");
      return;
    }
    window.location.href = `tel:${phone}`;
  };

  const handleChat = async () => {
    setError("");
    if (!navigator.onLine) {
      setError("Mobile not connected to internet");
      return;
    }
    try {
      const chatId = await getOrCreateChat(appt.stylist_id, appt.stylist_name);
      navigate(`/chat/${chatId}`);
    } catch (err) {
      console.error(err);
      setError("Error: " + err.message);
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
            <div className="resched-row">{appt.stylist_name}</div>
            {(appt.services || []).map((s, i) => (
              <div key={i} className="resched-row">{s}</div>
            ))}
            <div className="resched-row">
              Distance{distance ? `: ${distance}` : ": not available"}
            </div>
            <div className="resched-row">
              Services (Date &amp; Time): {offer.date} · {offer.time}
            </div>
            <p className="timer-text">
              Current booking: {appt.appointment_date} · {appt.appointment_time}
            </p>

            <button onClick={handleConfirm} disabled={loading}>
              {loading ? "Confirming..." : "Confirm"}
            </button>
            <div className="salon-actions">
              <button className="back-button" onClick={handleCall}>📞 Call</button>
              <button className="back-button" onClick={handleChat}>💬 Chat</button>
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