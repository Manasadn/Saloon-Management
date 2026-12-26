import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, getDocs, doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";

const subCategories = {
  Men: ["Hair care", "Body care", "Beard care"],
  Women: ["Hair care", "Body care", "Makeup"],
  Child: ["Hair care", "Body care"],
};

function Home() {
  const navigate = useNavigate();
  const [mainCategory, setMainCategory] = useState("");
  const [subCategory, setSubCategory] = useState("");
  const [stylists, setStylists] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const snap = await getDocs(collection(db, "stylist"));
        setStylists(
          snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .filter((s) => s.status === "AA")
        );
        const me = await getDoc(doc(db, "customer", auth.currentUser.uid));
        if (me.exists()) setCustomerName(me.data().name || "");
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, []);

  const popular = [...stylists]
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 3);

  const term = search.trim().toLowerCase();
  const results = term
    ? stylists.filter(
        (s) =>
          s.name.toLowerCase().includes(term) ||
          (s.role || "").toLowerCase().includes(term) ||
          (s.services || []).some((x) => x.name.toLowerCase().includes(term))
      )
    : [];

  const openStylist = (id) =>
    navigate(`/stylist/${id}`, { state: { mainCategory, subCategory } });

  const handleContinue = async () => {
    setError("");

    if (!navigator.onLine) {
      setError("Mobile not connected to internet");
      return;
    }
    if (!mainCategory) {
      setError("Please select a category.");
      return;
    }
    if (!subCategory) {
      setError("You should select at least one sub category");
      return;
    }

    try {
      setLoading(true);
      // remember the last choice on the customer's own profile
      await setDoc(
        doc(db, "customer", auth.currentUser.uid),
        {
          last_main_category: mainCategory,
          last_sub_category: subCategory,
          modified_by: auth.currentUser.uid,
          modified_at: serverTimestamp(),
        },
        { merge: true }
      );
      alert("You have successfully selected the main and sub category.");
      navigate("/stylists", { state: { mainCategory, subCategory } });
    } catch (err) {
      console.error(err);
      setError("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="home-container">
      <h1>{customerName ? `Hi ${customerName}, welcome!` : "Welcome to SalonCare"}</h1>
      <p>Select your category to explore our salon services.</p>

      <section className="offer-banner">
        <h2>30% Off</h2>
        <p>on your 1st service</p>
      </section>

      <section className="selection-card search-card">
        <input
          type="text"
          className="field-input"
          placeholder="Search for a stylist or a service"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {term && results.length === 0 && (
          <p className="timer-text">No stylist found for "{search}"</p>
        )}
        {results.map((s) => (
          <div key={s.id} className="search-result" onClick={() => openStylist(s.id)}>
            <div className="stylist-avatar small">{s.name.charAt(0)}</div>
            <div className="stylist-info">
              <h3>{s.name}</h3>
              <small>{s.role} · ★ {s.rating}</small>
            </div>
          </div>
        ))}
      </section>

      <section className="selection-card">
        <h2>Choose Your Category</h2>

        <label>Main Category</label>
        <div className="chip-row">
          {Object.keys(subCategories).map((c) => (
            <button
              key={c}
              type="button"
              className={`chip ${mainCategory === c ? "active" : ""}`}
              onClick={() => {
                setMainCategory(c);
                setSubCategory("");
              }}
            >
              {c}
            </button>
          ))}
        </div>

        {mainCategory && (
          <>
            <label>Sub Category</label>
            <div className="chip-row">
              {subCategories[mainCategory].map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`chip ${subCategory === s ? "active" : ""}`}
                  onClick={() => setSubCategory(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </>
        )}

        <button onClick={handleContinue} disabled={loading}>
          {loading ? "Saving..." : "Continue"}
        </button>

        {error && <p className="error-text">{error}</p>}
      </section>

      {popular.length > 0 && (
        <section className="popular-section">
          <h2>Popular stylists in your city</h2>
          <div className="popular-row">
            {popular.map((s) => (
              <div key={s.id} className="popular-card" onClick={() => openStylist(s.id)}>
                <div className="stylist-avatar">{s.name.charAt(0)}</div>
                <h3>{s.name}</h3>
                <small>{s.experience} · ★ {s.rating}</small>
                <small>{s.role}</small>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export default Home;