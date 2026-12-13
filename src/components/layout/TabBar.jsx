import { NavLink } from "react-router-dom";
import { useStore } from "@/store/StoreProvider";

const Item = ({ to, icon, label, badge, end }) => (
  <NavLink to={to} end={end} className="tab">
    <span className="tab-ic">{icon}{badge > 0 && <em>{badge}</em>}</span>
    <span className="tab-lbl">{label}</span>
  </NavLink>
);

export default function TabBar() {
  const { cartCount, myNotifs, openSell } = useStore();
  const unread = myNotifs.filter((n) => !n.read).length;
  return (
    <nav className="tabbar" aria-label="Main">
      <Item to="/" end icon="🏠" label="Home" />
      <Item to="/categories" icon="🗂️" label="Categories" />
      <button className="tab tab-sell" onClick={openSell} aria-label="Sell your book">
        <span className="sell-fab">📖</span>
        <span className="tab-lbl">Sell Book</span>
      </button>
      <Item to="/cart" icon="🛒" label="Cart" badge={cartCount} />
      <Item to="/account" icon="👤" label="Account" badge={unread} />
    </nav>
  );
}
