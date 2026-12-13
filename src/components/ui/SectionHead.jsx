import { Link } from "react-router-dom";

export default function SectionHead({ eyebrow, title, to, cta = "View all →" }) {
  return (
    <div className="sec-head">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h2>{title}</h2>
      </div>
      {to && <Link to={to} className="view-all">{cta}</Link>}
    </div>
  );
}
