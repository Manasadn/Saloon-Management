import { useState } from "react";
import { useLocation, useNavigate, Navigate } from "react-router-dom";

const stylists = [
  { id: 1, name: "Ananya", role: "Senior Hair Stylist", experience: "5 years" },
  { id: 2, name: "Priya", role: "Beauty Specialist", experience: "4 years" },
  { id: 3, name: "Kavya", role: "Professional Stylist", experience: "3 years" },
  { id: 4, name: "Sneha", role: "Senior Beauty Expert", experience: "6 years" },
];

function StylistSelection() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [selectedStylist, setSelectedStylist] = useState("");

  // If someone opens /stylists directly, send them back to Home
  if (!state) return <Navigate to="/" replace />;

  const { mainCategory, subCategory } = state;

  const handleContinue = () => {
    if (!selectedStylist) {
      alert("Please select a stylist.");
      return;
    }

    const chosen = stylists.find((s) => s.name === selectedStylist);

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

        {stylists.map((stylist) => (
          <div
            key={stylist.id}
            className={`stylist-option ${
              selectedStylist === stylist.name ? "selected" : ""
            }`}
            onClick={() => setSelectedStylist(stylist.name)}
          >
            <div className="stylist-avatar">{stylist.name.charAt(0)}</div>

            <div className="stylist-info">
              <h3>{stylist.name}</h3>
              <p>{stylist.role}</p>
              <small>{stylist.experience} experience</small>
            </div>

            <input
              type="radio"
              checked={selectedStylist === stylist.name}
              onChange={() => setSelectedStylist(stylist.name)}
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