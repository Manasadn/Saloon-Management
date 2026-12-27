import { useEffect, useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import Pic from "../components/Pic";

const DEFAULT_BRANDS = ["loreal", "nivea"];

function StylistDetails() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [stylist, setStylist] = useState(null);
  const [tab, setTab] = useState("services");
  const [selected, setSelected] = useState([]);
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

  const toggle = (sid) =>
    setSelected((prev) =>
      prev.includes(sid) ? prev.filter((x) => x !== sid) : [...prev, sid]
    );

  const handleContinue = () => {
    setError("");
    if (selected.length === 0) {
      setError("Please select at least one service.");
      setTab("services");
      return;
    }
    navigate("/request", {
      state: {
        mainCategory: state?.mainCategory || "",
        subCategory: state?.subCategory || "",
        stylist: stylist.name,
        stylistId: stylist.id,
        serviceIds: selected,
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

  const tags = [stylist.language, stylist.city].filter(Boolean);
  const coverName = Number(stylist.id.replace(/\D/g, "")) % 2 === 1 ? "salon1" : "salon2";
  const total = (stylist.services || [])
    .filter((s) => selected.includes(s.id))
    .reduce((sum, s) => sum + s.price, 0);

  return (
    <main className="home-container">
      <section className="selection-card request-card">
        <div className="cover-wrap">
          <Pic name={coverName} className="detail-cover" />
          <Pic
            url={stylist.photo}
            name={stylist.id}
            fallback="stylist-default"
            className="detail-photo"
          />
        </div>

        <div className="detail-title">
          <div className="tag-row">
            {tags.map((t) => (
              <span key={t} className="tag tag-green">{t}</span>
            ))}
            <span className="tag tag-orange">Near you</span>
          </div>
          <h2 className="details-name">{stylist.name}</h2>
          {stylist.working_hours && (
            <p className="salon-line">🕒 {stylist.working_hours}</p>
          )}
        </div>

        <div className="info-row">
          <span className="stars-text">
            {"★".repeat(Math.round(stylist.rating || 0))}
            {"☆".repeat(5 - Math.round(stylist.rating || 0))}
          </span>
          <b>{Number(stylist.rating || 0).toFixed(1)}</b>
        </div>
        <div className="info-row">
          <span>📍 {stylist.address || stylist.city}</span>
        </div>

        <div className="tabs">
          <button
            className={`tab ${tab === "services" ? "active" : ""}`}
            onClick={() => setTab("services")}
          >
            services
          </button>
          <button
            className={`tab ${tab === "profile" ? "active" : ""}`}
            onClick={() => setTab("profile")}
          >
            profile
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
                    <th>Services</th>
                    <th>Duration</th>
                    <th>Price (Rs)</th>
                    <th>Select service</th>
                  </tr>
                </thead>
                <tbody>
                  {stylist.services.map((s) => (
                    <tr key={s.id}>
                      <td>{s.name}</td>
                      <td>{s.duration}</td>
                      <td>{s.price}</td>
                      <td>
                        <input
                          type="checkbox"
                          checked={selected.includes(s.id)}
                          onChange={() => toggle(s.id)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {selected.length > 0 && <p className="total-line">Total: Rs {total}</p>}

            <h3 className="section-title">Brands</h3>
            <div className="brand-row">
              {(stylist.brands || DEFAULT_BRANDS).map((b) => (
                <Pic key={b} name={`brand-${b}`} className="brand-logo" />
              ))}
            </div>
          </>
        )}

        {tab === "profile" && (
          <>
            {stylist.about && <p className="about-text">{stylist.about}</p>}
            <p className="salon-line">
              <b>Experience:</b> {stylist.experience} · <b>Role:</b> {stylist.role}
            </p>

            <h3 className="section-title">Endeavor</h3>
            {(stylist.gallery || []).length === 0 ? (
              <p className="timer-text">No work photos added.</p>
            ) : (
              <div className="gallery-grid">
                {stylist.gallery.map((g, i) => (
                  <div key={i} className="photo-tile">
                    <Pic name={`work-${(i % 4) + 1}`} />
                    <div className="photo-caption">
                      <span>{g.title}</span>
                      <span>♥ {g.likes}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <h3 className="section-title">Certifications</h3>
            {(stylist.certifications || []).length === 0 ? (
              <p className="timer-text">No certifications added.</p>
            ) : (
              stylist.certifications.map((c, i) => (
                <div key={i} className="cert-card cert-row">
                  <Pic name="certificate" className="cert-thumb" />
                  <div className="cert-text">
                    <b>{c.title}</b>
                    <span>{c.issuer} · {c.year}</span>
                  </div>
                </div>
              ))
            )}
          </>
        )}

        <button onClick={handleContinue}>Continue</button>
        <button className="back-button" onClick={() => navigate(-1)}>
          Go Back
        </button>

        {error && <p className="error-text">{error}</p>}
      </section>
    </main>
  );
}

export default StylistDetails;