import { useEffect, useState } from "react";
import { useLocation, useNavigate, Navigate } from "react-router-dom";
import { collection, addDoc, doc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";
import { getOrCreateChat } from "../utils/chat";

function ServiceRequest() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [allServices, setAllServices] = useState([]);
  const [stylistPhone, setStylistPhone] = useState("");
  const [selected, setSelected] = useState(state?.serviceIds || []);
  const [showAdd, setShowAdd] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [address, setAddress] = useState("");
  const [loc, setLoc] = useState({});
  const [editAddress, setEditAddress] = useState(false);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [loadingData, setLoadingData] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const stylistId = state?.stylistId;

  useEffect(() => {
    if (!stylistId) return;
    const load = async () => {
      try {
        const sSnap = await getDoc(doc(db, "stylist", stylistId));
        if (sSnap.exists()) {
          setAllServices(sSnap.data().services || []);
          setStylistPhone(sSnap.data().phone || "");
        }
        const cSnap = await getDoc(doc(db, "customer", auth.currentUser.uid));
        if (cSnap.exists()) {
          const c = cSnap.data();
          setCustomerName(c.name || "");
          setAddress(c.location || "");
          setLoc({
            state_id: c.state_id || "",
            city_id: c.city_id || "",
            area_id: c.area_id || "",
          });
        }
      } catch (err) {
        console.error(err);
        setError("Error: " + err.message);
      } finally {
        setLoadingData(false);
      }
    };
    load();
  }, [stylistId]);

  if (!state || !stylistId) return <Navigate to="/" replace />;

  const today = new Date().toISOString().split("T")[0];

  const toggleService = (id) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );

  const chosen = allServices.filter((s) => selected.includes(s.id));
  const others = allServices.filter((s) => !selected.includes(s.id));
  const total = chosen.reduce((sum, s) => sum + s.price, 0);

  const handleCall = () => {
    if (!stylistPhone) {
      setError("The stylist's phone number is not available yet.");
      return;
    }
    window.location.href = `tel:${stylistPhone}`;
  };

  const handleChat = async () => {
    setError("");
    if (!navigator.onLine) {
      setError("Mobile not connected to internet");
      return;
    }
    try {
      const chatId = await getOrCreateChat(stylistId, state.stylist);
      navigate(`/chat/${chatId}`);
    } catch (err) {
      console.error(err);
      setError("Error: " + err.message);
    }
  };

  const handleRequest = async () => {
    setError("");

    if (!navigator.onLine) {
      setError("Mobile not connected to internet");
      return;
    }
    if (chosen.length === 0) {
      setError("Please select at least one service.");
      return;
    }
    if (!address.trim()) {
      setError("Please enter the service address.");
      return;
    }
    if (!date || !time) {
      setError("Please enter the Date and Time to confirm");
      return;
    }
    if (date < today) {
      setError("Please enter the valid Date and Time");
      return;
    }

    try {
      setLoading(true);
      const ref = await addDoc(collection(db, "appointment"), {
        customer_id: auth.currentUser.uid,
        stylist_id: stylistId,
        stylist_name: state.stylist,
        main_category: state.mainCategory,
        sub_category: state.subCategory,
        services: chosen.map((s) => s.name),
        total_price: total,
        service_address: address.trim(),
        state_id: loc.state_id || "",
        city_id: loc.city_id || "",
        area_id: loc.area_id || "",
        appointment_date: date,
        appointment_time: time,
        created_by: auth.currentUser.uid,
        created_at: serverTimestamp(),
        status: "AA",
      });
      alert("You have successfully sent a request to Stylist.");
      navigate("/salons", {
        state: { appointmentId: ref.id, total, stylist: state.stylist },
      });
    } catch (err) {
      console.error(err);
      setError("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="home-container">
      <h1>Service request</h1>

      <section className="selection-card request-card">
        <div className="order-top">
          <div className="details-header">
            <div className="stylist-avatar">{state.stylist.charAt(0)}</div>
            <h2 className="details-name">{state.stylist}</h2>
          </div>
          {customerName && <span className="salon-line">👤 {customerName}</span>}
        </div>

        <h3 className="section-title">Service Address</h3>
        {editAddress ? (
          <div className="address-row">
            <input
              className="field-input"
              value={address}
              maxLength={100}
              placeholder="House, street, area, city"
              onChange={(e) => setAddress(e.target.value)}
            />
            <button className="link-btn" onClick={() => setEditAddress(false)}>
              Save
            </button>
          </div>
        ) : (
          <div className="address-row">
            <span>📍 {address || "No address added"}</span>
            <button className="link-btn" onClick={() => setEditAddress(true)}>
              Change address
            </button>
          </div>
        )}

        <h3 className="section-title">Selected Services</h3>
        {loadingData && <p className="timer-text">Loading...</p>}
        {!loadingData && chosen.length === 0 && (
          <p className="timer-text">No services selected.</p>
        )}
        {chosen.length > 0 && (
          <table className="service-table">
            <thead>
              <tr>
                <th>Services</th>
                <th>Duration</th>
                <th>Price</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {chosen.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{s.duration}</td>
                  <td>{s.price}</td>
                  <td>
                    <button className="link-btn" onClick={() => toggleService(s.id)}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <button className="link-btn add-more" onClick={() => setShowAdd(!showAdd)}>
          {showAdd ? "Hide" : "+ Add more ..."}
        </button>

        {showAdd && (
          <div className="add-box">
            {others.length === 0 ? (
              <p className="timer-text">No more services from this stylist.</p>
            ) : (
              others.map((s) => (
                <label key={s.id} className="add-item">
                  <input type="checkbox" onChange={() => toggleService(s.id)} />
                  <span>
                    {s.name} · {s.duration} · Rs {s.price}
                  </span>
                </label>
              ))
            )}
          </div>
        )}

        <p className="total-line">Total: Rs {total}</p>

        <h3 className="section-title">Booking details</h3>

        <label>Appointment date</label>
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

        <div className="salon-actions">
          <button className="back-button" onClick={handleCall}>
            📞 Call
          </button>
          <button className="back-button" onClick={handleChat}>
            💬 Chat
          </button>
        </div>

        <button className="back-button" onClick={() => navigate(-1)}>
          Go Back
        </button>

        {error && <p className="error-text">{error}</p>}
      </section>
    </main>
  );
}

export default ServiceRequest;