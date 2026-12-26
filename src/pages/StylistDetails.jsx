import { useEffect, useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";

function StylistDetails() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [stylist, setStylist] = useState(null);
  const [tab, setTab] = useState("services");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const snap = await getDoc(doc(db, "stylist", id));
        if (snap.exists()) setStylist({ id: snap.id, ...snap.data() });
      } catch (err) {
        console.error(err);
        setError("Error: " + err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleSelect = () => {
    navigate("/request", {
      state: {
        mainCategory: state?.mainCategory || "",
        subCategory: state?.subCategory || "",
        stylist: stylist.name,
        stylistId: stylist.id,
      },
    });
  };

  if (loading) {
    return (
      <main className="home-container">
        <p className="timer-text">Loading...</p>
      </main>
    );
  }

  if (!stylist) {
    return (
      <main className="home-container">
        <h1>Stylist not found</h1>
        {error && <p className="error-text">{error}</p>}
        <section className="selection-card">
          <button onClick={() => navigate(-1)}>Go Back</button>
        </section>
      </main>
    );
  }

  return (
    <main className="home-container">
      <section className="selection-card request-card">
        <div className="details-header">
          <div className="stylist-avatar big">{stylist.name.charAt(0)}</div>
          <div>
            <h2 className="details-name">{stylist.name}</h2>
            <p className="salon-line">{stylist.role}</p>
            <p className="salon-line">
              ★ {stylist.rating} · {stylist.experience} experience
            </p>
            <p className="salon-line">
              {[stylist.city, stylist.language].filter(Boolean).join(" · ")}
            </p>
            {stylist.working_hours && (
              <p className="salon-line">Hours: {stylist.working_hours}</p>
            )}
          </div>
        </div>

        <div className="tabs">
          <button
            className={`tab ${tab === "services" ? "active" : ""}`}
            onClick={() => setTab("services")}
          >
            Services
          </button>
          <button
            className={`tab ${tab === "profile" ? "active" : ""}`}
            onClick={() => setTab("profile")}
          >
            Profile
          </button>
        </div>

        {tab === "services" && (
          <>
            {(stylist.services || []).length === 0 ? (
              <p className="timer-text">No services listed.</p>
            ) : (
              <table className="service-table">
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Duration</th>
                    <th>Price (Rs)</th>
                  </tr>
                </thead>
                <tbody>
                  {stylist.services.map((s) => (
                    <tr key={s.id}>
                      <td>{s.name}</td>
                      <td>{s.duration}</td>
                      <td>{s.price}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}

        {tab === "profile" && (
          <>
            {stylist.about && <p className="about-text">{stylist.about}</p>}
            {stylist.address && (
              <p className="salon-line"><b>Location:</b> {stylist.address}</p>
            )}

            <h3 className="section-title">Certifications</h3>
            {(stylist.certifications || []).length === 0 ? (
              <p className="timer-text">No certifications added.</p>
            ) : (
              stylist.certifications.map((c, i) => (
                <div key={i} className="cert-card">
                  <b>{c.title}</b>
                  <span>{c.issuer} · {c.year}</span>
                </div>
              ))
            )}

            <h3 className="section-title">Professional Gallery</h3>
            {(stylist.gallery || []).length === 0 ? (
              <p className="timer-text">No work photos added.</p>
            ) : (
              <div className="gallery-grid">
                {stylist.gallery.map((g, i) => (
                  <div key={i} className="gallery-tile">
                    <span className="gallery-title">{g.title}</span>
                    <span className="gallery-likes">♥ {g.likes}</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        <button onClick={handleSelect}>Select this stylist</button>
        <button className="back-button" onClick={() => navigate(-1)}>
          Go Back
        </button>
      </section>
    </main>
  );
}

export default StylistDetails;