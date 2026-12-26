import { useState } from "react";

export default function RatingsReview({ stylistName = "John", onSubmitReview }) {
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!navigator.onLine) {
      setError("Mobile not connected to internet");
      return;
    }

    if (rating === 0 || review.trim() === "") {
      setError("You should select the rating and write review before submitting");
      return;
    }

    try {
      setLoading(true);
      if (onSubmitReview) {
        await onSubmitReview({ stylistName, rating, review: review.trim() });
      }
      setSuccess("You have provided rating and review successfully to stylist");
      setRating(0);
      setReview("");
    } catch (err) {
      console.error(err);
      setError("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.heading}>Ratings &amp; Review</h2>
        <p style={styles.stylistName}>{stylistName}</p>

        <form onSubmit={handleSubmit}>
          <div style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                style={{
                  ...styles.starButton,
                  color: star <= rating ? "#f5a623" : "#ccc",
                }}
                aria-label={`Rate ${star} stars`}
              >
                ★
              </button>
            ))}
          </div>

          <label htmlFor="review-text" style={styles.label}>
            Write your Experience
          </label>
          <textarea
            id="review-text"
            rows="4"
            maxLength={300}
            value={review}
            onChange={(e) => setReview(e.target.value)}
            placeholder="Share your experience with the stylist..."
            style={styles.textarea}
          />

          <button
            type="submit"
            style={{ ...styles.submitButton, opacity: loading ? 0.6 : 1 }}
            disabled={loading}
          >
            {loading ? "Submitting..." : "Submit"}
          </button>

          {error && <p style={styles.errorText}>{error}</p>}
          {success && <p style={styles.successText}>{success}</p>}
        </form>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    padding: "24px 16px",
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    padding: "24px",
    borderRadius: "9px",
    border: "1px solid #e4cbd1",
    backgroundColor: "#fff5f7",
    color: "#703b4b",
    textAlign: "center",
  },
  heading: {
    margin: "0 0 8px",
  },
  stylistName: {
    margin: "0 0 16px",
    fontSize: "18px",
    fontWeight: 600,
  },
  starsRow: {
    display: "flex",
    justifyContent: "center",
    gap: "8px",
    marginBottom: "18px",
  },
  starButton: {
    background: "none",
    border: "none",
    fontSize: "34px",
    cursor: "pointer",
    padding: 0,
  },
  label: {
    display: "block",
    textAlign: "left",
    fontWeight: 600,
    marginBottom: "6px",
  },
  textarea: {
    width: "100%",
    padding: "12px",
    borderRadius: "9px",
    border: "1px solid #e4cbd1",
    fontSize: "14px",
    boxSizing: "border-box",
    marginBottom: "16px",
  },
  submitButton: {
    width: "100%",
    padding: "12px",
    borderRadius: "9px",
    border: "none",
    backgroundColor: "#703b4b",
    color: "#ffffff",
    fontSize: "15px",
    fontWeight: 600,
    cursor: "pointer",
  },
  errorText: {
    marginTop: "12px",
    color: "#c0392b",
    fontSize: "14px",
  },
  successText: {
    marginTop: "12px",
    color: "#2e7d32",
    fontSize: "14px",
  },
};