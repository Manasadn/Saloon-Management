import { NavLink } from "react-router-dom";

const items = [
  { to: "/", label: "Home", icon: "🏠", end: true },
  { to: "/orders", label: "My order", icon: "📋" },
  { to: "/inbox", label: "Inbox", icon: "💬" },
  { to: "/profile", label: "Account", icon: "👤" },
];

export default function BottomNav() {
  return (
    <nav className="bottom-nav">
      {items.map((it) => (
        <NavLink
          key={it.to}
          to={it.to}
          end={it.end}
          className={({ isActive }) => `bn-item ${isActive ? "active" : ""}`}
        >
          <span>{it.icon}</span>
          <small>{it.label}</small>
        </NavLink>
      ))}
    </nav>
  );
}