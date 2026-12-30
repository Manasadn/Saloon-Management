import { useEffect, useState } from "react";
import { Routes, Route, Link, useNavigate, useLocation } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import "./App.css";
import "./theme.css";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminPanel from "./pages/AdminPanel";
import StaffRoute from "./components/StaffRoute";
import BottomNav from "./components/BottomNav";
import AuthShell from "./components/AuthShell";
import Home from "./pages/Home";
import SubCategories from "./pages/SubCategories";
import Inbox from "./pages/Inbox";
import Chat from "./pages/Chat";
import StylistSelection from "./pages/StylistSelection";
import StylistDetails from "./pages/StylistDetails";
import ServiceRequest from "./pages/ServiceRequest";
import PhoneAuth from "./pages/PhoneAuth";
import Registration from "./pages/Registration";
import SalonRequest from "./pages/SalonRequest";
import Payment from "./pages/Payment";
import Profile from "./pages/Profile";
import Orders from "./pages/Orders";
import OrderDetails from "./pages/OrderDetails";
import Reschedule from "./pages/Reschedule";
import Rating from "./pages/Rating";
import OwnerRequests from "./pages/OwnerRequests";
import StylistPanel from "./pages/StylistPanel";

const protect = (page) => <ProtectedRoute>{page}</ProtectedRoute>;

function App() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [loggedIn, setLoggedIn] = useState(false);
  const [role, setRole] = useState("customer");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setLoggedIn(!!u);
      if (!u) {
        setRole("customer");
        return;
      }
      try {
        const snap = await getDoc(doc(db, "staff", u.uid));
        setRole(snap.exists() ? snap.data().role : "customer");
      } catch {
        setRole("customer");
      }
    });
    return unsubscribe;
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  const isAuthPage = ["/login", "/register"].includes(pathname);
  const showBottomNav =
    loggedIn &&
    role === "customer" &&
    !isAuthPage &&
    !pathname.startsWith("/chat");

  return (
    <div className="app">
      {!isAuthPage && (
        <header className="navbar">
          <h2>SalonCare</h2>
          <div className="nav-right">
            {loggedIn && role === "admin" && (
              <Link className="nav-link" to="/admin">Admin</Link>
            )}
            {loggedIn && role === "salon_owner" && (
              <Link className="nav-link" to="/owner">Requests</Link>
            )}
            {loggedIn && role === "stylist" && (
              <>
                <Link className="nav-link" to="/stylist-panel">My appointments</Link>
                <Link className="nav-link" to="/stylist-inbox">Messages</Link>
              </>
            )}
            {loggedIn && (
              <button className="logout-btn" onClick={handleLogout}>
                Logout
              </button>
            )}
          </div>
        </header>
      )}

      <Routes>
        <Route
          path="/admin"
          element={
            <StaffRoute role="admin">
              <AdminPanel />
            </StaffRoute>
          }
        />
        <Route path="/login" element={<AuthShell><PhoneAuth /></AuthShell>} />
        <Route path="/register" element={<AuthShell><Registration /></AuthShell>} />
        <Route path="/" element={protect(<Home />)} />
        <Route path="/subcategories" element={protect(<SubCategories />)} />
        <Route path="/inbox" element={protect(<Inbox />)} />
        <Route path="/chat/:chatId" element={protect(<Chat />)} />
        <Route path="/stylists" element={protect(<StylistSelection />)} />
        <Route path="/stylist/:id" element={protect(<StylistDetails />)} />
        <Route path="/request" element={protect(<ServiceRequest />)} />
        <Route path="/salons" element={protect(<SalonRequest />)} />
        <Route path="/payment" element={protect(<Payment />)} />
        <Route path="/profile" element={protect(<Profile />)} />
        <Route path="/orders" element={protect(<Orders />)} />
        <Route path="/orders/:id" element={protect(<OrderDetails />)} />
        <Route path="/reschedule" element={protect(<Reschedule />)} />
        <Route path="/rating" element={protect(<Rating />)} />
        <Route
          path="/owner"
          element={
            <StaffRoute role="salon_owner">
              <OwnerRequests />
            </StaffRoute>
          }
        />
        <Route
          path="/stylist-panel"
          element={
            <StaffRoute role="stylist">
              <StylistPanel />
            </StaffRoute>
          }
        />
        <Route
          path="/stylist-inbox"
          element={
            <StaffRoute role="stylist">
              <Inbox />
            </StaffRoute>
          }
        />
      </Routes>

      {showBottomNav && <BottomNav />}
    </div>
  );
}

export default App;