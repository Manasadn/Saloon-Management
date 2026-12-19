import { useState } from "react";
import { useLocation, useNavigate, Navigate } from "react-router-dom";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";

const services = [
  { id: 1, name: "Hair cut", duration: "1 hour", price: 600 },
  { id: 2, name: "Hair dye", duration: "50 min", price: 150 },
  { id: 3, name: "Facial", duration: "50 min", price: 150 },
  { id: 4, name: "Skin care", duration: "45 min", price: 400 },
];

function ServiceRequest() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [selected, setSelected] = useState([]);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [loading, setLoading] = useState(false);

    if (!state || state.stylistId === undefined) {
    return <Navigate to="/" replace />;
  }

  const today = new Date().toISOString().split("T")[0];

  const toggleService = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const chosenServices = services.filter((s) => selected.includes(s.id));
  const total = chosenServices.reduce((sum, s) => sum + s.price, 0);

  const handleRequest = async () => {
    if (!navigator.onLine) {
      alert("Mobile not connected to internet");
      return;
    }
    if (chosenServices.length === 0) {
      alert("Please select at least one service.");
      return;
    }
    if (!date || !time) {
      alert("Please enter the Date and Time to confirm");
      return;
    }
    if (date < today) {
      alert("Please enter the valid Date and Time");
      return;
    }

    try {
      setLoading(true);
            const ref = await addDoc(collection(db, "appointment"),{
        customer_id: auth.currentUser.uid,
        stylist_id: state.stylistId,
        stylist_name: state.stylist,
        main_category: state.mainCategory,
        sub_category: state.subCategory,
        services: chosenServices.map((s) => s.name),
        total_price: total,
        appointment_date: date,
        appointment_time: time,
        created_at: serverTimestamp(),
        status: "AA",
      });
            alert("You have successfully sent a request to Stylist.");
      navigate("/salons", {
        state: { appointmentId: ref.id, total, stylist: state.stylist },
      });
    } catch (error) {
      console.error(error);
      alert("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="home-container">
      <h1>Service Request</h1>
      <p>
        {state.mainCategory} · {state.subCategory} · Stylist: {state.stylist}
      </p>

      <section className="selection-card request-card">
        <h2>Select Services</h2>

        <table className="service-table">
          <thead>
            <tr>
              <th>Service</th>
              <th>Duration</th>
              <th>Price (Rs)</th>
              <th>Select</th>
            </tr>
          </thead>
          <tbody>
            {services.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.duration}</td>
                <td>{s.price}</td>
                <td>
                  <input
                    type="checkbox"
                    checked={selected.includes(s.id)}
                    onChange={() => toggleService(s.id)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="total-line">Total: Rs {total}</p>

        <h2 className="booking-title">Booking Details</h2>

        <label>Appointment Date</label>
        <input
          type="date"
          className="field-input"
          min={today}
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />

        <label>Appointment Time</label>
        <input
          type="time"
          className="field-input"
          value={time}
          onChange={(e) => setTime(e.target.value)}
        />

        <button onClick={handleRequest} disabled={loading}>
          {loading ? "Sending..." : "Request for service"}
        </button>
        <button className="back-button" onClick={() => navigate(-1)}>
          Go Back
        </button>
      </section>
    </main>
  );
}

export default ServiceRequest;