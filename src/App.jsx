
import { useState } from "react";
import "./App.css";

function App() {
  const [mainCategory, setMainCategory] = useState("");
  const [subCategory, setSubCategory] = useState("");
  const [selectedStylist, setSelectedStylist] = useState("");
  const [page, setPage] = useState("home");

  const stylists = [
    { id: 1, name: "Ananya", role: "Senior Hair Stylist", experience: "5 years" },
    { id: 2, name: "Priya", role: "Beauty Specialist", experience: "4 years" },
    { id: 3, name: "Kavya", role: "Professional Stylist", experience: "3 years" },
    { id: 4, name: "Sneha", role: "Senior Beauty Expert", experience: "6 years" },
  ];

  const handleContinue = () => {
    if (!mainCategory || !subCategory) {
      alert("Please select your category and subcategory.");
      return;
    }
    setPage("stylists");
  };

  const handleStylistContinue = () => {
    if (!selectedStylist) {
      alert("Please select a stylist.");
      return;
    }
    alert(`You selected ${selectedStylist}. Appointment booking will be the next step.`);
  };

  return (
    <div className="app">
      <header className="navbar">
        <h2>SalonCare</h2>
        <span>Salon Management System</span>
      </header>

      {page === "home" ? (
        <main className="home-container">
          <h1>Welcome to SalonCare</h1>
          <p>Select your category to explore our salon services.</p>

          <section className="selection-card">
            <h2>Choose Your Category</h2>

            <label>Main Category</label>
            <select
              value={mainCategory}
              onChange={(e) => {
                setMainCategory(e.target.value);
                setSubCategory("");
              }}
            >
              <option value="">Select category</option>
              <option value="Men">Men</option>
              <option value="Women">Women</option>
              <option value="Child">Child</option>
            </select>

            {mainCategory && (
              <>
                <label>Sub Category</label>
                <select
                  value={subCategory}
                  onChange={(e) => setSubCategory(e.target.value)}
                >
                  <option value="">Select subcategory</option>
                  <option value="Hair care">Hair care</option>
                  <option value="Body care">Body care</option>
                </select>
              </>
            )}

            <button onClick={handleContinue}>Continue</button>
          </section>
        </main>
      ) : (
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
                <div className="stylist-avatar">
                  {stylist.name.charAt(0)}
                </div>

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

            <button onClick={handleStylistContinue}>
              Continue
            </button>

            <button
              className="back-button"
              onClick={() => {
                setPage("home");
                setSelectedStylist("");
              }}
            >
              Go Back
            </button>
          </section>
        </main>
      )}
    </div>
  );
}

export default App;
