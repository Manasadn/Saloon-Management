import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, query, where, getDocs } from "firebase/firestore";
import { auth, db } from "../firebase";
import { getStatus } from "../utils/orderStatus";

function Orders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [tab, setTab] = useState("upcoming");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const q = query(
          collection(db, "appointment"),
          where("customer_id", "==", auth.currentUser.uid)
        );
        const snap = await getDocs(q);
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) =>
          (b.appointment_date || "").localeCompare(a.appointment_date || "")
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
  }, []);

  const groups = {
    upcoming: orders.filter((o) => o.order_status !== "CP" && o.order_status !== "CA"),
    completed: orders.filter((o) => o.order_status === "CP"),
    cancelled: orders.filter((o) => o.order_status === "CA"),
  };

  const shown = groups[tab];

  return (
    <main className="home-container">
      <h1>My Orders</h1>

      <section className="selection-card request-card">
        <div className="tabs">
          {[
            ["upcoming", "Upcoming"],
            ["completed", "Completed"],
            ["cancelled", "Cancelled"],
          ].map(([key, label]) => (
            <button
              key={key}
              className={`tab ${tab === key ? "active" : ""}`}
              onClick={() => setTab(key)}
            >
              {label} ({groups[key].length})
            </button>
          ))}
        </div>

        {loading && <p className="timer-text">Loading...</p>}
        {error && <p className="error-text">{error}</p>}
        {!loading && !error && shown.length === 0 && (
          <p className="timer-text">No {tab} orders</p>
        )}

        {shown.map((o) => {
          const st = getStatus(o);
          return (
            <div key={o.id} className="order-card">
              <div className="order-top">
                <h3>{o.stylist_name}</h3>
                <span className={`status-badge ${st.cls}`}>{st.label}</span>
              </div>
              <p>{(o.services || []).join(", ")}</p>
              <p>
                {o.appointment_date} · {o.appointment_time} · Rs {o.total_price}
              </p>
              {o.salon_name && <p>Salon: {o.salon_name}</p>}
              {o.reschedule_offer && o.order_status !== "CA" && (
                <p className="offer-note">New time offered by stylist</p>
              )}
              <button onClick={() => navigate(`/orders/${o.id}`)}>View details</button>
            </div>
          );
        })}
      </section>
    </main>
  );
}

export default Orders;