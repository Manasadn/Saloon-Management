import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import Pic from "../components/Pic";

const categories = [
  { value: "Men", label: "Men", img: "cat-men" },
  { value: "Women", label: "Women", img: "cat-women" },
  { value: "Child", label: "Children", img: "cat-children" },
];

const services = [
  { label: "Haircut", img: "svc-haircut", term: "Hair cut" },
  { label: "Facial", img: "svc-facial", term: "Facial" },
  { label: "Spa", img: "svc-spa", term: "spa" },
  { label: "Colour", img: "svc-colour", term: "colour" },
  { label: "Nails", img: "svc-nails", term: "Manicure" },
  { label: "Beard", img: "svc-beard", term: "Beard" },
];

// Sample offer texts for the banner
const slides = [
  { img: "banner", big: "30%", accent: "Off", line: "on 1st service" },
  { img: "offer-2", big: "Glow", accent: "up", line: "Facials from Rs 150" },
  { img: "offer-3", big: "Kids", accent: "cuts", line: "Gentle and fun haircuts" },
];

function Home() {
  const navigate = useNavigate();
  const [stylists, setStylists] = useState([]);
  const [salons, setSalons] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [search, setSearch] = useState("");
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        const sSnap = await getDocs(collection(db, "stylist"));
        setStylists(
          sSnap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .filter((s) => s.status === "AA")
        );
        const salonSnap = await getDocs(collection(db, "salon"));
        setSalons(
          salonSnap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .filter((s) => s.status === "AA")
        );
        const me = await getDoc(doc(db, "customer", auth.currentUser.uid));
        if (me.exists()) setCustomerName(me.data().first_name || me.data().name || "");
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, []);

  // Rotate the offer banner
  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % slides.length), 4500);
    return () => clearInterval(t);
  }, []);

  const popular = [...stylists]
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 6);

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
    navigate(`/stylist/${id}`, { state: { mainCategory: "", subCategory: "" } });

  const viewAll = () =>
    navigate("/stylists", {
      state: { mainCategory: "All", subCategory: "All services" },
    });

  const pickService = (t) => {
    setSearch(t);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const tagsFor = (s) => {
    const tags = [];
    if ((s.rating || 0) >= 4.8) tags.push({ text: "Best choice", cls: "tag-blue" });
    if (s.language) tags.push({ text: s.language, cls: "tag-green" });
    if (s.city) tags.push({ text: "Near you", cls: "tag-orange" });
    return tags.slice(0, 2);
  };

  const cur = slides[slide];

  return (
    <main className="app-page">
      <div className="hero-head">
        <div className="loc">
          📍 Home {customerName && <span className="hi">· Hi {customerName}</span>}
        </div>
        <div className="hero-search">
          <span className="s-icon">🔍</span>
          <input
            type="text"
            placeholder="Search ur stylist"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {term && (
          <div className="search-drop">
            {results.length === 0 && (
              <p className="timer-text">No stylist found for "{search}"</p>
            )}
            {results.map((s) => (
              <div key={s.id} className="search-result" onClick={() => openStylist(s.id)}>
                <Pic url={s.photo} name={s.id} fallback="stylist-default" className="mini-pic" />
                <div className="stylist-info">
                  <h3>{s.name}</h3>
                  <small>{s.role} · ★ {s.rating}</small>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <section className="banner slide-fade" key={slide}>
        <Pic name={cur.img} className="banner-img" />
        <div className="banner-text">
          <h2>
            {cur.big} <span>{cur.accent}</span>
          </h2>
          <p>{cur.line}</p>
          <button className="banner-btn" onClick={viewAll}>SEE MORE</button>
        </div>
      </section>
      <div className="dots">
        {slides.map((_, i) => (
          <i
            key={i}
            onClick={() => setSlide(i)}
            style={{
              width: i === slide ? 30 : 22,
              background:
                i === slide ? "linear-gradient(135deg,#6b2d5c,#d6457a)" : "#ecd9e4",
            }}
          />
        ))}
      </div>

      <h2 className="block-title">Categories</h2>
      <div className="cat-row">
        {categories.map((c) => (
          <button
            key={c.value}
            className="cat-item"
            onClick={() => navigate("/subcategories", { state: { mainCategory: c.value } })}
          >
            <Pic name={c.img} className="cat-img" />
            <span>{c.label} ▾</span>
          </button>
        ))}
      </div>

      <h2 className="block-title">Our services</h2>
      <div className="svc-row">
        {services.map((s) => (
          <button key={s.label} className="svc-item" onClick={() => pickService(s.term)}>
            <Pic name={s.img} />
            {s.label}
          </button>
        ))}
      </div>

      <div className="voucher">
        <span>🎟 You have 5 voucher here</span>
        <span>›</span>
      </div>

      <h2 className="block-title">
        popular in your city
        <button className="view-all" onClick={viewAll}>View all</button>
      </h2>
      <div className="photo-row">
        {popular.length === 0 && <p className="timer-text">Loading stylists...</p>}
        {popular.map((s) => (
          <div key={s.id} className="photo-card" onClick={() => openStylist(s.id)}>
            <Pic url={s.photo} name={s.id} fallback="stylist-default" />
            <h3>{s.name}</h3>
            <small>{s.experience} · ★ {s.rating}</small>
            <div className="tag-row center">
              {tagsFor(s).map((t) => (
                <span key={t.text} className={`tag ${t.cls}`}>{t.text}</span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {salons.length > 0 && (
        <>
          <h2 className="block-title">Featured salons</h2>
          <div className="photo-row">
            {salons.map((s) => (
              <div key={s.id} className="salon-card" onClick={viewAll}>
                <Pic name={s.id} fallback="salon1" />
                <h3>{s.name}</h3>
                <small>📍 {s.area} · {s.distance}</small>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}

export default Home;