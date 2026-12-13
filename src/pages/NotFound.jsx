import EmptyState from "@/components/ui/EmptyState";

export default function NotFound() {
  return (
    <main className="wrap">
      <EmptyState icon="🧭" title="Page not found" text="The page you are looking for has moved or doesn't exist." action={{ to: "/", label: "Back to home" }} />
    </main>
  );
}
