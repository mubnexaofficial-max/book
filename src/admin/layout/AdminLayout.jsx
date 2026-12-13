import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useStore } from "@/store/StoreProvider";
import NotifBell from "@/components/notifications/NotifBell";

const NAV = [
  ["/admin", "📊", "Dashboard", true],
  ["/admin/orders", "📦", "Orders"],
  ["/admin/listings", "📖", "Sell requests"],
  ["/admin/products", "📚", "Products"],
  ["/admin/reviews", "⭐", "Reviews"],
];

export default function AdminLayout() {
  const { setAdmin, orders, listings } = useStore();
  const nav = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const fresh = orders.filter((o) => o.status === "New" || o.payment?.status === "Pending").length;
  const pendL = listings.filter((l) => l.status === "Pending" || l.payment?.status === "Pending").length;
  const badge = (label) => (label === "Orders" ? fresh : label === "Sell requests" ? pendL : 0);
  const title = loc.pathname.startsWith("/admin/notifications") ? "Notifications" : NAV.find(([to, , , end]) => (end ? loc.pathname === to : loc.pathname.startsWith(to)))?.[2] || "Admin";
  const logout = () => { setAdmin(false); nav("/admin/login"); };

  return (
    <div className="adm">
      <aside className={"adm-side" + (open ? " open" : "")}>
        <Link to="/admin" className="logo light"><span className="logo-mark">📖</span><span className="logo-text">Books<i>Troupe</i></span><em>ADMIN</em></Link>
        <nav onClick={() => setOpen(false)}>
          {NAV.map(([to, ic, label, end]) => (
            <NavLink key={to} to={to} end={end}>
              <span className="n-ic">{ic}</span><span>{label}</span>
              {badge(label) > 0 && <em>{badge(label)}</em>}
            </NavLink>
          ))}
        </nav>
        <div className="adm-side-foot">
          <Link to="/"><span className="n-ic">🏬</span>View store</Link>
          <button onClick={logout}><span className="n-ic">🚪</span>Logout</button>
        </div>
      </aside>
      {open && <div className="adm-scrim" onClick={() => setOpen(false)} />}

      <div className="adm-main">
        <header className="adm-top">
          <button className="adm-burger" onClick={() => setOpen(true)} aria-label="Open menu">☰</button>
          <h1>{title}</h1>
          <NotifBell scope="admin" className="act adm-bell" />
          <Link to="/" className="btn sm ghost">View store</Link>
        </header>
        <div className="adm-body"><Outlet /></div>
      </div>

      {/* phone bottom nav */}
      <nav className="adm-tabs" aria-label="Admin">
        {NAV.map(([to, ic, label, end]) => (
          <NavLink key={to} to={to} end={end}><span>{ic}{badge(label) > 0 && <em>{badge(label)}</em>}</span><small>{label === "Sell requests" ? "Sell" : label}</small></NavLink>
        ))}
      </nav>
    </div>
  );
}
