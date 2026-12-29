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

function RequestCard({ o, showButtons, busyId, onAnswer }) {
  const st = getStatus(o);
  return (
    <div className="order-card">
      <div className="order-top">
        <h3>{(o.services || []).join(", ")}</h3>
        <span className={`status-badge ${st.cls}`}>{st.label}</span>
      </div>
      <p>Stylist: {o.stylist_name}</p>
      <p>
        {o.appointment_date} · {o.appointment_time} · Rs {o.total_price}
      </p>
      <p>
        {o.main_category} · {o.sub_category}
      </p>
      {showButtons && (
        <div className="salon-actions">
          <button onClick={() => onAnswer(o.id, "AC")} disabled={busyId === o.id}>
            Accept
          </button>
          <button
            className="danger-btn"
            onClick={() => onAnswer(o.id, "RJ")}
            disabled={busyId === o.id}
          >
            Reject
          </button>
        </div>
      )}
    </div>
  );
}

function OwnerRequests({ staff }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        const q = query(
          collection(db, "appointment"),
          where("salon_id", "==", staff.salon_id)
        );
        const snap = await getDocs(q);
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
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
  }, [staff.salon_id, refresh]);

  const answer = async (id, status) => {
    setError("");
    if (!navigator.onLine) {
      setError("Mobile not connected to internet");
      return;
    }
    try {
      setBusyId(id);
      await updateDoc(doc(db, "appointment", id), {
        request_status: status,
        modified_by: auth.currentUser.uid,
        modified_at: serverTimestamp(),
      });
      setRefresh((r) => r + 1);
    } catch (err) {
      console.error(err);
      setError("Error: " + err.message);
    } finally {
      setBusyId("");
    }
  };

  const open = orders.filter((o) => o.order_status !== "CA");
  const newRequests = open.filter((o) => o.request_status === "RS");
  const answered = open.filter(
    (o) => o.request_status === "AC" || o.request_status === "RJ"
  );

  return (
    <main className="home-container">
      <h1>Salon Requests</h1>
      <p>{staff.name}</p>

      <section className="selection-card request-card">
        <button className="back-button" onClick={() => setRefresh((r) => r + 1)}>
          Refresh
        </button>

        {loading && <p className="timer-text">Loading...</p>}
        {error && <p className="error-text">{error}</p>}

        <h2 className="booking-title">New requests ({newRequests.length})</h2>
        {!loading && newRequests.length === 0 && (
          <p className="timer-text">No new requests</p>
        )}
        {newRequests.map((o) => (
          <RequestCard key={o.id} o={o} showButtons busyId={busyId} onAnswer={answer} />
        ))}

        <h2 className="booking-title">Answered ({answered.length})</h2>
        {!loading && answered.length === 0 && (
          <p className="timer-text">Nothing answered yet</p>
        )}
        {answered.map((o) => (
          <RequestCard
            key={o.id}
            o={o}
            showButtons={false}
            busyId={busyId}
            onAnswer={answer}
          />
        ))}
      </section>
    </main>
  );
}

export default OwnerRequests;