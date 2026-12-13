import { Link, useNavigate } from "react-router-dom";
import { useStore } from "@/store/StoreProvider";
import EmptyState from "@/components/ui/EmptyState";
import { timeAgo } from "@/utils/format";

// scope: "user" | "admin"
export default function NotificationList({ scope = "user", compact = false }) {
  const { myNotifs, adminNotifs, markRead, markAllRead, clearNotifs } = useStore();
  const items = scope === "admin" ? adminNotifs : myNotifs;
  const nav = useNavigate();
  const unread = items.filter((n) => !n.read).length;

  if (!items.length)
    return <EmptyState icon="🔔" title="No notifications yet" text={scope === "admin" ? "New orders, payments and sell requests will show up here." : "Order, payment and listing updates will show up here."} />;

  return (
    <div className="nl">
      <div className="nl-head">
        <small>{unread ? `${unread} unread` : "All caught up"}</small>
        <span>
          {unread > 0 && <button className="lnk" onClick={() => markAllRead(scope)}>Mark all read</button>}
          <button className="lnk danger" onClick={() => clearNotifs(scope)}>Clear all</button>
        </span>
      </div>
      {(compact ? items.slice(0, 5) : items).map((n) => (
        <button key={n.id} className={"nl-item" + (n.read ? "" : " new")} onClick={() => { markRead(n.id); n.link && nav(n.link); }}>
          <span className="nl-ic">{n.icon || "🔔"}</span>
          <span className="nl-tx"><b>{n.title}</b><span>{n.text}</span><small>{timeAgo(n.date)}</small></span>
          {!n.read && <i className="nl-dot" />}
        </button>
      ))}
      {compact && items.length > 5 && <Link className="lnk" to={scope === "admin" ? "/admin/notifications" : "/notifications"}>View all →</Link>}
    </div>
  );
}
