import { useEffect, useState } from "react";
import { useLocation, useNavigate, Navigate } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import Pic from "../components/Pic";

const years = (text) => parseInt(text, 10) || 0;

function StylistSelection() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [stylists, setStylists] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [sortBy, setSortBy] = useState("rating");
  const [city, setCity] = useState("");
  const [language, setLanguage] = useState("");
  const [country, setCountry] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const snap = await getDocs(collection(db, "stylist"));
        const list = snap.docs
          .map((d) => ({ id: d.id, country: "India", ...d.data() }))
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

  const unique = (key) => [...new Set(stylists.map((s) => s[key]).filter(Boolean))];

  const visible = stylists
    .filter((s) => !city || s.city === city)
    .filter((s) => !language || s.language === language)
    .filter((s) => !country || s.country === country)
    .sort((a, b) => {
      if (sortBy === "experience") return years(b.experience) - years(a.experience);
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return (b.rating || 0) - (a.rating || 0);
    });

  const tagsFor = (s) => {
    const tags = [];
    if (s.language) tags.push({ text: s.language, cls: "tag-green" });
    if (s.city) tags.push({ text: s.city, cls: "tag-orange" });
    if ((s.rating || 0) >= 4.8) tags.push({ text: "Best choice", cls: "tag-blue" });
    return tags;
  };

  const openStylist = (id) =>
    navigate(`/stylist/${id}`, { state: { mainCategory, subCategory } });

  const handleContinue = () => {
    if (!selectedId) {
      alert("Please select a stylist.");
      return;
    }
    openStylist(selectedId);
  };

  return (
    <main className="home-container">
      <h1>Stylist's Edge</h1>
      <p>
        {mainCategory} · {subCategory}
      </p>

      <section className="selection-card stylist-card">
        <div className="filter-row filter-wrap">
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="rating">Sort by: Rating</option>
            <option value="experience">Sort by: Experience</option>
            <option value="name">Sort by: Name</option>
          </select>
          <select value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">City</option>
            {unique("city").map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select value={language} onChange={(e) => setLanguage(e.target.value)}>
            <option value="">Language</option>
            {unique("language").map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
          <select value={country} onChange={(e) => setCountry(e.target.value)}>
            <option value="">Country</option>
            {unique("country").map((c) => (
              <option key={c} value={c}>{c}</option>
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
            <Pic
              url={stylist.photo}
              name={stylist.id}
              fallback="stylist-default"
              className="list-photo"
            />

            <div className="stylist-info">
              <h3>{stylist.name}</h3>
              <p>
                {(stylist.services || []).slice(0, 2).map((s) => s.name).join(", ") ||
                  stylist.role}
              </p>
              <small>
                {stylist.experience} · {"★".repeat(Math.round(stylist.rating || 0))}{" "}
                {stylist.rating}
              </small>
              <div className="tag-row">
                {tagsFor(stylist).map((t) => (
                  <span key={t.text} className={`tag ${t.cls}`}>{t.text}</span>
                ))}
              </div>
              <button
                type="button"
                className="more-link"
                onClick={(e) => {
                  e.stopPropagation();
                  openStylist(stylist.id);
                }}
              >
                more...
              </button>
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