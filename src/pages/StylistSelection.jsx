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
  const [openId, setOpenId] = useState(null);
  const [city, setCity] = useState("");
  const [language, setLanguage] = useState("");
  const [sortBy, setSortBy] = useState("rating");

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

  const options = (key) =>
    [...new Set(stylists.map((s) => s[key]).filter(Boolean))].sort();

  // experience is stored as text such as "4 years"
  const value = (s) => parseFloat(s[sortBy]) || 0;

  const visible = stylists
    .filter((s) => (!city || s.city === city) && (!language || s.language === language))
    .sort((a, b) => value(b) - value(a));

  const changeFilter = (setter) => (e) => {
    setter(e.target.value);
    setSelectedId(""); // never keep a hidden stylist selected
  };

  const photos = (title, urls, alt) => (
    <>
      <h4>{title}</h4>
      {urls?.length ? (
        <div className="photo-row">
          {urls.map((url) => (
            <img key={url} src={url} alt={alt} />
          ))}
        </div>
      ) : (
        <p className="timer-text">Nothing added yet.</p>
      )}
    </>
  );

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
        services: chosen.services,
        mobile: chosen.mobile_number,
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

        <label>Sort by</label>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="rating">Rating</option>
          <option value="experience">Experience</option>
        </select>
        <label>City</label>
        <select value={city} onChange={changeFilter(setCity)}>
          <option value="">All cities</option>
          {options("city").map((c) => <option key={c}>{c}</option>)}
        </select>
        <label>Language</label>
        <select value={language} onChange={changeFilter(setLanguage)}>
          <option value="">All languages</option>
          {options("language").map((l) => <option key={l}>{l}</option>)}
        </select>

        {visible.map((stylist) => (
          <div key={stylist.id}>
          <div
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
          <button
            className="back-button"
            onClick={() => setOpenId(openId === stylist.id ? null : stylist.id)}
          >
            {openId === stylist.id ? "Hide details" : "View more"}
          </button>
          {openId === stylist.id && (
            <div className="salon-details">
              {photos("Certifications", stylist.certifications, "Certification")}
              {photos("Professional gallery", stylist.gallery, "Work by " + stylist.name)}
            </div>
          )}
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