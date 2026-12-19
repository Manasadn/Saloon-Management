import { useState } from "react";
import { useLocation, useNavigate, Navigate } from "react-router-dom";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";

function Rating() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!state?.appointmentId) return <Navigate to="/orders" replace />;

  const handleSubmit = async () => {
    setError("");
    if (!navigator.onLine) {
      setError("Mobile not connected to internet");
      return;
    }
    if (!rating || !review.trim()) {
      setError("you should select the rating and write review before submitting");
      return;
    }
    try {
      setLoading(true);
      await updateDoc(doc(db, "appointment", state.appointmentId), {
        rating,
        review: review.trim(),
        rated_at: serverTimestamp(),
      });
      alert("you have provided rating and review successfully to stylist");
      navigate("/orders");
    } catch (err) {
      console.error(err);
      setError("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="home-container">
      <h1>Ratings</h1>
      <p>{state.stylist}</p>

      <section className="selection-card">
        <div className="stars">
          {[1, 2, 3, 4, 5].map((n) => (
            <span
              key={n}
              className={`star ${n <= rating ? "on" : ""}`}
              onClick={() => setRating(n)}
            >
              ★
            </span>
          ))}
        </div>

        <label>Write your Experience</label>
        <textarea
          className="field-input"
          rows={4}
          maxLength={300}
          value={review}
          onChange={(e) => setReview(e.target.value)}
        />

        <button onClick={handleSubmit} disabled={loading}>
          {loading ? "Submitting..." : "Submit"}
        </button>
        <button className="back-button" onClick={() => navigate("/orders")}>
          Go Back
        </button>

        {error && <p className="error-text">{error}</p>}
      </section>
    </main>
  );
}

export default Rating;