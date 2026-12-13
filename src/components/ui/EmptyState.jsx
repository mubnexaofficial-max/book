import { Link } from "react-router-dom";

export default function EmptyState({ icon = "📭", title, text, action }) {
  return (
    <div className="empty-card">
      <div className="empty-ic" aria-hidden>{icon}</div>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action && (
        action.onClick ? <button className="btn" onClick={action.onClick}>{action.label}</button> : <Link className="btn" to={action.to}>{action.label}</Link>
      )}
    </div>
  );
}
