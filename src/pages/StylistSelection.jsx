import { useEffect, useState } from "react";
import { useLocation, useNavigate, Navigate } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";

function StylistSelection() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [stylists, setStylists] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const snap = await getDocs(collection(db, "stylist"));
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((s) => s.status === "AA")
          .sort((a, b) => (b.rating || 0) - (a.rating || 0));
        setStylists(list);
      } catch (err) {
        console.error(err);
        setError("Error: " + err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // If someone opens /stylists directly, send them back to Home
  if (!state) return <Navigate to="/" replace />;

  const { mainCategory, subCategory } = state;

  const handleContinue = () => {
    if (!selectedId) {
      alert("Please select a stylist.");
      return;
    }
    const chosen = stylists.find((s) => s.id === selectedId);
    navigate("/request", {
      state: {
        mainCategory,
        subCategory,
        stylist: chosen.name,
        stylistId: chosen.id,
      },
    });
  };

  return (
    <main className="home-container">
      <h1>Choose Your Stylist</h1>
      <p>
        {mainCategory} · {subCategory}
      </p>

      <section className="selection-card stylist-card">
        <h2>Available Stylists</h2>

        {loading && <p className="timer-text">Loading stylists...</p>}
        {error && <p className="error-text">{error}</p>}
        {!loading && !error && stylists.length === 0 && (
          <p className="timer-text">No stylists available right now.</p>
        )}

        {stylists.map((stylist) => (
          <div
            key={stylist.id}
            className={`stylist-option ${
              selectedId === stylist.id ? "selected" : ""
            }`}
            onClick={() => setSelectedId(stylist.id)}
          >
            <div className="stylist-avatar">{stylist.name.charAt(0)}</div>

            <div className="stylist-info">
              <h3>{stylist.name}</h3>
              <p>{stylist.role}</p>
              <small>
                {stylist.experience} experience · ★ {stylist.rating}
              </small>
            </div>

            <input
              type="radio"
              checked={selectedId === stylist.id}
              onChange={() => setSelectedId(stylist.id)}
            />
          </div>
        ))}

        <button onClick={handleContinue}>Continue</button>

        <button className="back-button" onClick={() => navigate("/")}>
          Go Back
        </button>
      </section>
    </main>
  );
}

export default StylistSelection;