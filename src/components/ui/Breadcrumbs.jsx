import { Link } from "react-router-dom";

export default function Breadcrumbs({ items }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      {items.map((it, i) => (
        <span key={i}>
          {it.to ? <Link to={it.to}>{it.label}</Link> : <b aria-current="page">{it.label}</b>}
          {i < items.length - 1 && <i>›</i>}
        </span>
      ))}
    </nav>
  );
}
