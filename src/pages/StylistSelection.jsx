import { useEffect, useState } from "react";
import { useLocation, useNavigate, Navigate } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";

const years = (text) => parseInt(text, 10) || 0;

function StylistSelection() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [stylists, setStylists] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [sortBy, setSortBy] = useState("rating");
  const [city, setCity] = useState("");
  const [language, setLanguage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const snap = await getDocs(collection(db, "stylist"));
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((s) => s.status === "AA");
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

  const cities = [...new Set(stylists.map((s) => s.city).filter(Boolean))];
  const languages = [...new Set(stylists.map((s) => s.language).filter(Boolean))];

  const visible = stylists
    .filter((s) => !city || s.city === city)
    .filter((s) => !language || s.language === language)
    .sort((a, b) => {
      if (sortBy === "experience") return years(b.experience) - years(a.experience);
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return (b.rating || 0) - (a.rating || 0);
    });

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

        <div className="filter-row">
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="rating">Sort by: Rating</option>
            <option value="experience">Sort by: Experience</option>
            <option value="name">Sort by: Name</option>
          </select>
          <select value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">City</option>
            {cities.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select value={language} onChange={(e) => setLanguage(e.target.value)}>
            <option value="">Language</option>
            {languages.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>

        {loading && <p className="timer-text">Loading stylists...</p>}
        {error && <p className="error-text">{error}</p>}
        {!loading && !error && visible.length === 0 && (
          <p className="timer-text">No stylists available right now.</p>
        )}

        {visible.map((stylist) => (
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
                {stylist.city ? ` · ${stylist.city}` : ""}
                {stylist.language ? ` · ${stylist.language}` : ""}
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