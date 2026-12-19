import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
} from "firebase/firestore";
import { auth, db } from "../firebase";

function Orders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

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
  }, [refresh]);

  const upcoming = orders.filter((o) => o.order_status !== "CP");
  const completed = orders.filter((o) => o.order_status === "CP");

  // DEMO ONLY: stands in for the salon marking the service as done
  const demoComplete = async (id) => {
    await updateDoc(doc(db, "appointment", id), { order_status: "CP" });
    setRefresh((r) => r + 1);
  };

  // DEMO ONLY: stands in for the stylist sending a reschedule offer
  const demoOffer = async (id) => {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
    await updateDoc(doc(db, "appointment", id), {
      reschedule_offer: { date: tomorrow, time: "11:00" },
    });
    setRefresh((r) => r + 1);
  };

  const OrderCard = ({ o, done }) => (
    <div className="order-card">
      <h3>{o.stylist_name}</h3>
      <p>{(o.services || []).join(", ")}</p>
      <p>
        {o.appointment_date} · {o.appointment_time} · Rs {o.total_price}
      </p>
      {o.salon_name && <p>Salon: {o.salon_name}</p>}

      {!done && o.reschedule_offer && (
        <button
          onClick={() => navigate("/reschedule", { state: { appointmentId: o.id } })}
        >
          View reschedule offer
        </button>
      )}

      {!done && (
        <div className="demo-box">
          <small>Demo only:</small>
          <button className="back-button" onClick={() => demoOffer(o.id)}>
            Stylist sends reschedule offer
          </button>
          <button className="back-button" onClick={() => demoComplete(o.id)}>
            Mark service completed
          </button>
        </div>
      )}

      {done &&
        (o.rating ? (
          <p className="rated-text">
            Your rating: {"★".repeat(o.rating)}
            {"☆".repeat(5 - o.rating)}
          </p>
        ) : (
          <button
            onClick={() =>
              navigate("/rating", {
                state: { appointmentId: o.id, stylist: o.stylist_name },
              })
            }
          >
            Rate stylist
          </button>
        ))}
    </div>
  );

  return (
    <main className="home-container">
      <h1>Order History</h1>

      <section className="selection-card request-card">
        {loading && <p className="timer-text">Loading...</p>}
        {error && <p className="error-text">{error}</p>}

        <h2>Upcoming Orders</h2>
        {!loading && upcoming.length === 0 && (
          <p className="timer-text">No upcoming orders</p>
        )}
        {upcoming.map((o) => (
          <OrderCard key={o.id} o={o} done={false} />
        ))}

        <h2 className="booking-title">Recently Completed Orders</h2>
        {!loading && completed.length === 0 && (
          <p className="timer-text">No completed orders yet</p>
        )}
        {completed.map((o) => (
          <OrderCard key={o.id} o={o} done={true} />
        ))}
      </section>
    </main>
  );
}

export default Orders;