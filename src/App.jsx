import { useEffect, useState } from "react";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./firebase";
import "./App.css";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import StylistSelection from "./pages/StylistSelection";
import ServiceRequest from "./pages/ServiceRequest";
import PhoneAuth from "./pages/PhoneAuth";
import Registration from "./pages/Registration";
import SalonRequest from "./pages/SalonRequest";
import Payment from "./pages/Payment";
import Profile from "./pages/Profile";
import Orders from "./pages/Orders";
import Reschedule from "./pages/Reschedule";
import Rating from "./pages/Rating";
const protect = (page) => <ProtectedRoute>{page}</ProtectedRoute>;

function App() {
  const navigate = useNavigate();
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => setLoggedIn(!!u));
    return unsubscribe;
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  return (
    <div className="app">
      <header className="navbar">
        <h2>SalonCare</h2>
        <div className="nav-right">
          {loggedIn && (
            <>
              <Link className="nav-link" to="/">Home</Link>
              <Link className="nav-link" to="/orders">My orders</Link>
              <Link className="nav-link" to="/profile">Profile</Link>
              <button className="logout-btn" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
        </div>
      </header>

      <Routes>
        <Route path="/login" element={<PhoneAuth />} />
        <Route path="/register" element={<Registration />} />
        <Route path="/" element={protect(<Home />)} />
        <Route path="/stylists" element={protect(<StylistSelection />)} />
        <Route path="/request" element={protect(<ServiceRequest />)} />
        <Route path="/salons" element={protect(<SalonRequest />)} />
        <Route path="/payment" element={protect(<Payment />)} />
        <Route path="/profile" element={protect(<Profile />)} />
        <Route path="/orders" element={protect(<Orders />)} />
        <Route path="/reschedule" element={protect(<Reschedule />)} />
        <Route path="/rating" element={protect(<Rating />)} />
      </Routes>
    </div>
  );
}

export default App;