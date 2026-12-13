import NotificationList from "@/components/notifications/NotificationList";

export default function AdminNotifications() {
  return (
    <>
      <div className="adm-head"><h2>Notifications</h2></div>
      <NotificationList scope="admin" />
    </>
  );
}
