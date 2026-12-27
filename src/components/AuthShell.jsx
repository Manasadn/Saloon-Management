import Pic from "./Pic";

// Wraps the login and sign up pages in a salon hero background with the logo
export default function AuthShell({ children }) {
  return (
    <div className="auth-shell">
      <div className="auth-bg">
        <Pic name="auth-bg" />
      </div>
      <div className="auth-overlay" />
      <div className="auth-content">
        <div className="auth-brand">
          <Pic name="logo" className="auth-logo" />
          <h1>SalonCare</h1>
          <p>Book the best stylists, right at home</p>
        </div>
        {children}
      </div>
    </div>
  );
}