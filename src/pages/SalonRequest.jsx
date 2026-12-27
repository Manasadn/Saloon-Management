import { useEffect, useState } from "react";
import { useLocation, useNavigate, Navigate } from "react-router-dom";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "../firebase";
import Pic from "../components/Pic";

function SalonRequest() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [salons, setSalons] = useState([]);
  const [loadingSalons, setLoadingSalons] = useState(true);
  const [openId, setOpenId] = useState(null);
  const [requested, setRequested] = useState(null); // salon object
  const [requestStatus, setRequestStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const appointmentId = state?.appointmentId;

  useEffect(() => {
    const load = async () => {
      try {
        const snap = await getDocs(collection(db, "salon"));
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((s) => s.status === "AA");
        setSalons(list);
      } catch (err) {
        console.error(err);
        setError("Error: " + err.message);
      } finally {
        setLoadingSalons(false);
      }
    };
    load();
  }, []);

  // Listen for the salon's answer (RS = requested, AC = accepted, RJ = rejected)
  useEffect(() => {
    if (!requested || !appointmentId) return;
    const unsubscribe = onSnapshot(doc(db, "appointment", appointmentId), (snap) => {
      if (snap.exists()) setRequestStatus(snap.data().request_status || "");
    });
    return unsubscribe;
  }, [requested, appointmentId]);

  if (!state || !appointmentId) return <Navigate to="/" replace />;

  const sendRequest = async (salon) => {
    setError("");
    if (!navigator.onLine) {
      setError("Mobile not connected to internet");
      return;
    }
    try {
      setLoading(true);
      await updateDoc(doc(db, "appointment", appointmentId), {
        salon_id: salon.id,
        salon_name: salon.name,
        request_status: "RS",
        modified_by: auth.currentUser.uid,
        modified_at: serverTimestamp(),
      });
      setRequested(salon);
      setRequestStatus("RS");
    } catch (err) {
      console.error(err);
      setError("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const tryAnother = () => {
    setRequested(null);
    setRequestStatus("");
  };

  // Accepted
  if (requested && requestStatus === "AC") {
    return (
      <main className="home-container">
        <h1>Request Accepted</h1>
        <section className="selection-card">
          <Pic name={requested.id} fallback="salon1" className="salon-photo" />
          <p className="success-text">{requested.name} has accepted your request.</p>
          <p className="salon-line"><b>Contact:</b> {requested.contact}</p>
          <p className="salon-line"><b>Location:</b> {requested.address}</p>
          <button
            onClick={() =>
              navigate("/payment", {
                state: {
                  appointmentId,
                  total: state.total,
                  salonName: requested.name,
                },
              })
            }
          >
            Proceed to pay
          </button>
        </section>
      </main>
    );
  }

  // Rejected
  if (requested && requestStatus === "RJ") {
    return (
      <main className="home-container">
        <h1>Request Declined</h1>
        <section className="selection-card">
          <p className="error-text">{requested.name} is not accepted your request</p>
          <button onClick={tryAnother}>Choose another salon</button>
        </section>
      </main>
    );
  }

  // Waiting
  if (requested) {
    return (
      <main className="home-container">
        <h1>Request Sent</h1>
        <section className="selection-card">
          <Pic name={requested.id} fallback="salon1" className="salon-photo" />
          <p className="timer-text">
            Waiting for {requested.name} to accept your request...
          </p>
          <p className="timer-text">
            This page updates by itself when the salon answers. You can also
            check later in My orders.
          </p>
          <button className="back-button" onClick={() => navigate("/orders")}>
            Go to My orders
          </button>
        </section>
      </main>
    );
  }

  // Choose a salon
  return (
    <main className="home-container">
      <h1>Choose a Salon</h1>
      <p>Stylist: {state.stylist}</p>

      <section className="selection-card stylist-card">
        <h2>Salons near you</h2>

        {loadingSalons && <p className="timer-text">Loading salons...</p>}
        {!loadingSalons && !error && salons.length === 0 && (
          <p className="timer-text">No salons available right now.</p>
        )}

        {salons.map((salon) => (
          <div key={salon.id} className="salon-option">
            <Pic name={salon.id} fallback="salon1" className="salon-photo" />
            <h3>{salon.name}</h3>
            <p>{salon.type} · {salon.distance} · {salon.area}</p>

            {openId === salon.id && (
              <div className="salon-details">
                <div className="chair-row">
                  <figure>
                    <Pic name="chair-1" />
                    Chair Photo 1
                  </figure>
                  <figure>
                    <Pic name="chair-2" />
                    Chair Photo 2
                  </figure>
                </div>
                <p><b>Contact:</b> {salon.contact}</p>
                <p><b>Location:</b> {salon.address}</p>
              </div>
            )}

            <div className="salon-actions">
              <button
                className="back-button"
                onClick={() => setOpenId(openId === salon.id ? null : salon.id)}
              >
                {openId === salon.id ? "Hide" : "View more"}
              </button>
              <button onClick={() => sendRequest(salon)} disabled={loading}>
                {loading ? "Sending..." : "Send request"}
              </button>
            </div>
          </div>
        ))}

        {error && <p className="error-text">{error}</p>}
      </section>
    </main>
  );
}

export default SalonRequest;