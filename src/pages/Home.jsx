import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();
  const [mainCategory, setMainCategory] = useState("");
  const [subCategory, setSubCategory] = useState("");

  const handleContinue = () => {
    if (!mainCategory || !subCategory) {
      alert("Please select your category and subcategory.");
      return;
    }
    navigate("/stylists", { state: { mainCategory, subCategory } });
  };

  return (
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
  );
}

export default Home;