import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";
import { getStatus } from "../utils/orderStatus";

function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [o, setO] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const snap = await getDoc(doc(db, "appointment", id));
        if (snap.exists()) setO({ id: snap.id, ...snap.data() });
      } catch (err) {
        console.error(err);
        setError("Error: " + err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm("Do you want to cancel this appointment?")) return;
    setError("");
    if (!navigator.onLine) {
      setError("Mobile not connected to internet");
      return;
    }
    try {
      setBusy(true);
      await updateDoc(doc(db, "appointment", id), {
        order_status: "CA",
        cancelled_at: serverTimestamp(),
        modified_by: auth.currentUser.uid,
        modified_at: serverTimestamp(),
      });
      setO((prev) => ({ ...prev, order_status: "CA" }));
      alert("Your appointment has been cancelled");
    } catch (err) {
      console.error(err);
      setError("Error: " + err.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <main className="home-container">
        <p className="timer-text">Loading...</p>
      </main>
    );
  }

  if (!o) {
    return (
      <main className="home-container">
        <h1>Order not found</h1>
        {error && <p className="error-text">{error}</p>}
        <section className="selection-card">
          <button onClick={() => navigate("/orders")}>Back to orders</button>
        </section>
      </main>
    );
  }

  const st = getStatus(o);
  const isOpen = o.order_status !== "CP" && o.order_status !== "CA";
  const needsSalon = isOpen && !o.request_status;
  const needsPayment = isOpen && o.request_status === "AC" && o.payment_status !== "PAID";

  return (
    <main className="home-container">
      <h1>Order Details</h1>

      <section className="selection-card request-card">
        <div className="order-top">
          <h2 className="details-name">{o.stylist_name}</h2>
          <span className={`status-badge ${st.cls}`}>{st.label}</span>
        </div>

        <p className="salon-line"><b>Category:</b> {o.main_category} · {o.sub_category}</p>
        <p className="salon-line"><b>Date and time:</b> {o.appointment_date} · {o.appointment_time}</p>
        {o.salon_name && <p className="salon-line"><b>Salon:</b> {o.salon_name}</p>}

        <h3 className="section-title">Services</h3>
        <table className="service-table">
          <tbody>
            {(o.services || []).map((s, i) => (
              <tr key={i}>
                <td>{s}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="total-line">Total: Rs {o.total_price}</p>

        {o.payment_status === "PAID" && (
          <>
            <h3 className="section-title">Payment</h3>
            <p className="salon-line"><b>Method:</b> {o.payment_method}</p>
            <p className="salon-line"><b>Paid:</b> Rs {o.amount_paid}</p>
            {o.amount_remaining > 0 && (
              <p className="salon-line"><b>To pay after service:</b> Rs {o.amount_remaining}</p>
            )}
          </>
        )}

        {o.rating && (
          <>
            <h3 className="section-title">Your review</h3>
            <p className="rated-text">
              {"★".repeat(o.rating)}{"☆".repeat(5 - o.rating)}
            </p>
            <p className="salon-line">{o.review}</p>
          </>
        )}

        {o.reschedule_offer && isOpen && (
          <button
            onClick={() => navigate("/reschedule", { state: { appointmentId: o.id } })}
          >
            View reschedule offer
          </button>
        )}

        {needsSalon && (
          <button
            onClick={() =>
              navigate("/salons", {
                state: { appointmentId: o.id, total: o.total_price, stylist: o.stylist_name },
              })
            }
          >
            Choose a salon
          </button>
        )}

        {needsPayment && (
          <button
            onClick={() =>
              navigate("/payment", {
                state: { appointmentId: o.id, total: o.total_price, salonName: o.salon_name },
              })
            }
          >
            Proceed to pay
          </button>
        )}

        {o.order_status === "CP" && !o.rating && (
          <button
            onClick={() =>
              navigate("/rating", {
                state: { appointmentId: o.id, stylist: o.stylist_name },
              })
            }
          >
            Rate stylist
          </button>
        )}

        {isOpen && o.order_status !== "IN" && (
          <button className="danger-btn" onClick={handleCancel} disabled={busy}>
            {busy ? "Please wait..." : "Cancel appointment"}
          </button>
        )}

        <button className="back-button" onClick={() => navigate("/orders")}>
          Back to orders
        </button>

        {error && <p className="error-text">{error}</p>}
      </section>
    </main>
  );
}

export default OrderDetails;