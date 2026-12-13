import { Link } from "react-router-dom";
import { useStore } from "@/store/StoreProvider";
import EmptyState from "@/components/ui/EmptyState";
import NotificationList from "@/components/notifications/NotificationList";

export default function Notifications() {
  const { user } = useStore();
  if (!user)
    return (
      <main className="wrap">
        <EmptyState icon="🔒" title="Please login" text="Login to see your notifications." action={{ to: "/login", label: "Login" }} />
        <p className="center-t"><Link to="/register">Create an account</Link></p>
      </main>
    );
  return (
    <main className="wrap narrow">
      <div className="page-title"><h1>🔔 Notifications</h1><p>Orders, payments and your book listings.</p></div>
      <NotificationList scope="user" />
    </main>
  );
}
