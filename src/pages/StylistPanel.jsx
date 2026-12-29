import { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "../firebase";
import { getStatus } from "../utils/orderStatus";

function AppointmentRow({ o, onChange }) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const today = new Date().toISOString().split("T")[0];
  const st = getStatus(o);

  const save = async (changes) => {
    setError("");
    if (!navigator.onLine) {
      setError("Mobile not connected to internet");
      return;
    }
    try {
      setBusy(true);
      await updateDoc(doc(db, "appointment", o.id), {
        ...changes,
        modified_by: auth.currentUser.uid,
        modified_at: serverTimestamp(),
      });
      onChange();
    } catch (err) {
      console.error(err);
      setError("Error: " + err.message);
    } finally {
      setBusy(false);
    }
  };

  const sendOffer = () => {
    if (!date || !time) {
      setError("Please choose a date and time for the offer");
      return;
    }
    if (date < today) {
      setError("Please enter the valid Date and Time");
      return;
    }
    save({ reschedule_offer: { date, time } });
  };

  const accepted = o.request_status === "AC";

  return (
    <div className="order-card">
      <div className="order-top">
        <h3>{(o.services || []).join(", ")}</h3>
        <span className={`status-badge ${st.cls}`}>{st.label}</span>
      </div>
      <p>
        {o.appointment_date} · {o.appointment_time} · Rs {o.total_price}
      </p>
      {o.salon_name && <p>Salon: {o.salon_name}</p>}
      {o.reschedule_offer && (
        <p className="offer-note">
          Offer sent: {o.reschedule_offer.date} · {o.reschedule_offer.time}
        </p>
      )}

      {o.order_status !== "IN" && (
        <>
          <label>Reschedule offer</label>
          <input
            type="date"
            className="field-input"
            min={today}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <input
            type="time"
            className="field-input"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
        </>
      )}

      <div className="salon-actions">
        {o.order_status !== "IN" && (
          <button onClick={sendOffer} disabled={busy}>
            Send offer
          </button>
        )}
        {accepted && o.order_status !== "IN" && (
          <button
            className="back-button"
            onClick={() => save({ order_status: "IN" })}
            disabled={busy}
          >
            Start service
          </button>
        )}
        {accepted && o.order_status === "IN" && (
          <button onClick={() => save({ order_status: "CP" })} disabled={busy}>
            Mark completed
          </button>
        )}
      </div>
      {!accepted && (
        <p className="timer-text">
          Start service appears after the salon accepts this booking.
        </p>
      )}
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}

function StylistPanel({ staff }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        const q = query(
          collection(db, "appointment"),
          where("stylist_id", "==", staff.stylist_id)
        );
        const snap = await getDocs(q);
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((o) => o.order_status !== "CP" && o.order_status !== "CA");
        list.sort((a, b) =>
          (a.appointment_date || "").localeCompare(b.appointment_date || "")
        );
        setOrders(list);
      } catch (err) {
        console.error(err);
        setError("Error: " + err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [staff.stylist_id, refresh]);

  return (
    <main className="home-container">
      <h1>My Appointments</h1>
      <p>{staff.name}</p>

      <section className="selection-card request-card">
        <button className="back-button" onClick={() => setRefresh((r) => r + 1)}>
          Refresh
        </button>

        {loading && <p className="timer-text">Loading...</p>}
        {error && <p className="error-text">{error}</p>}
        {!loading && !error && orders.length === 0 && (
          <p className="timer-text">No open appointments</p>
        )}

        {orders.map((o) => (
          <AppointmentRow
            key={o.id}
            o={o}
            onChange={() => setRefresh((r) => r + 1)}
          />
        ))}
      </section>
    </main>
  );
}

export default StylistPanel;