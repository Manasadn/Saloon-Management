import { useEffect, useState, cloneElement } from "react";
import { Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";

function StaffRoute({ role, children }) {
  const [state, setState] = useState({ loading: true, user: null, staff: null });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      if (!u) {
        setState({ loading: false, user: null, staff: null });
        return;
      }
      try {
        const snap = await getDoc(doc(db, "staff", u.uid));
        setState({ loading: false, user: u, staff: snap.exists() ? snap.data() : null });
      } catch (err) {
        console.error(err);
        setState({ loading: false, user: u, staff: null });
      }
    });
    return unsubscribe;
  }, []);

  if (state.loading) return null;
  if (!state.user) return <Navigate to="/login" replace />;
  if (!state.staff || state.staff.role !== role) return <Navigate to="/" replace />;

  return cloneElement(children, { staff: state.staff });
}

export default StaffRoute;