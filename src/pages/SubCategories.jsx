import { useEffect, useState } from "react";
import { useLocation, useNavigate, Navigate } from "react-router-dom";
import { collection, getDocs, doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";
import Pic from "../components/Pic";

const options = {
  Men: [
    ["Hair care", "sub-hair-care"],
    ["Body care", "sub-body-care"],
    ["Beard care", "sub-beard-care"],
    ["Makeup", "sub-makeup"],
  ],
  Women: [
    ["Hair care", "sub-hair-care"],
    ["Body care", "sub-body-care"],
    ["Makeup", "sub-makeup"],
  ],
  Child: [
    ["Hair care", "sub-hair-care"],
    ["Body care", "sub-body-care"],
  ],
};

function SubCategories() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [selected, setSelected] = useState([]);
  const [top, setTop] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const snap = await getDocs(collection(db, "stylist"));
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((s) => s.status === "AA")
          .sort((a, b) => (b.rating || 0) - (a.rating || 0))
          .slice(0, 6);
        setTop(list);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, []);

  if (!state?.mainCategory) return <Navigate to="/" replace />;

  const main = state.mainCategory;
  const list = options[main] || [];
  const title = main === "Child" ? "Children" : main;

  const toggle = (name) =>
    setSelected((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]
    );

  const handleContinue = async () => {
    setError("");
    if (!navigator.onLine) {
      setError("Mobile not connected to internet");
      return;
    }
    if (selected.length === 0) {
      setError("You should select at least one sub category");
      return;
    }
    const subCategory = selected.join(", ");
    try {
      setLoading(true);
      await setDoc(
        doc(db, "customer", auth.currentUser.uid),
        {
          last_main_category: main,
          last_sub_category: subCategory,
          modified_by: auth.currentUser.uid,
          modified_at: serverTimestamp(),
        },
        { merge: true }
      );
      alert("You have successfully selected the main and sub category.");
      navigate("/stylists", { state: { mainCategory: main, subCategory } });
    } catch (err) {
      console.error(err);
      setError("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="app-page">
      <div className="sub-head">
        <button className="back-circle" onClick={() => navigate("/")}>←</button>
        <h1>subcategories</h1>
      </div>

      <div className="members-strip">
        👁 200 members are on same categories · {title}
      </div>

      <div className="sub-grid">
        {list.map(([name, img]) => (
          <div
            key={name}
            className={`sub-tile ${selected.includes(name) ? "on" : ""}`}
            onClick={() => toggle(name)}
          >
            <Pic name={img} />
            <div className="sub-label">
              <span>{name}</span>
              <span className="sub-check">{selected.includes(name) ? "✓" : ""}</span>
            </div>
          </div>
        ))}
      </div>

      <h2 className="block-title">
        top stylish in this categories
        <button
          className="view-all"
          onClick={() =>
            navigate("/stylists", {
              state: { mainCategory: main, subCategory: selected.join(", ") || "All services" },
            })
          }
        >
          View all
        </button>
      </h2>
      <div className="photo-row">
        {top.map((s) => (
          <div
            key={s.id}
            className="photo-card"
            onClick={() =>
              navigate(`/stylist/${s.id}`, {
                state: { mainCategory: main, subCategory: selected.join(", ") },
              })
            }
          >
            <Pic url={s.photo} name={s.id} fallback="stylist-default" />
            <h3>{s.name}</h3>
            <small>{s.experience} · ★ {s.rating}</small>
          </div>
        ))}
      </div>

      <div className="cta-wrap">
        <button className="primary-btn" onClick={handleContinue} disabled={loading}>
          {loading ? "Saving..." : "Continue"}
        </button>
        {error && <p className="error-text">{error}</p>}
      </div>
    </main>
  );
}

export default SubCategories;