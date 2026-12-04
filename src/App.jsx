import { Routes, Route } from "react-router-dom";
import "./App.css";
import Home from "./pages/Home";
import StylistSelection from "./pages/StylistSelection";
import ServiceRequest from "./pages/ServiceRequest";

function App() {
  return (
    <div className="app">
      <header className="navbar">
        <h2>SalonCare</h2>
        <span>Salon Management System</span>
      </header>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/stylists" element={<StylistSelection />} />
        <Route path="/request" element={<ServiceRequest />} />
      </Routes>
    </div>
  );
}

export default App;