import { NavLink } from "react-router-dom";
import { useStore } from "@/store/StoreProvider";

export default function NotifBell({ scope = "user", className = "act" }) {
  const { myNotifs, adminNotifs } = useStore();
  const n = (scope === "admin" ? adminNotifs : myNotifs).filter((x) => !x.read).length;
  return (
    <NavLink to={scope === "admin" ? "/admin/notifications" : "/notifications"} className={className} aria-label={`Notifications${n ? `, ${n} unread` : ""}`}>
      <span className="ic">🔔</span>{n > 0 && <em className="dot">{n > 9 ? "9+" : n}</em>}<span className="lbl">Alerts</span>
    </NavLink>
  );
}
