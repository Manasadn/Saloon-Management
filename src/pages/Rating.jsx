import { useLocation, useNavigate, Navigate } from "react-router-dom";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import RatingsReview from "./RatingsReview";

function Rating() {
  const navigate = useNavigate();
  const { state } = useLocation();

  if (!state?.appointmentId) return <Navigate to="/orders" replace />;

  const handleSubmitReview = async ({ rating, review }) => {
    await updateDoc(doc(db, "appointment", state.appointmentId), {
      rating,
      review,
      rated_at: serverTimestamp(),
    });
    setTimeout(() => navigate("/orders"), 1500);
  };

  return (
    <RatingsReview
      stylistName={state.stylist}
      onSubmitReview={handleSubmitReview}
    />
  );
}

export default Rating;