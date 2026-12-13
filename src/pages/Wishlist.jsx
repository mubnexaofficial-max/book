import { useStore } from "@/store/StoreProvider";
import ProductCard from "@/components/product/ProductCard";
import EmptyState from "@/components/ui/EmptyState";

export default function Wishlist() {
  const { wish, products } = useStore();
  const list = products.filter((p) => wish.includes(p.id));
  return (
    <main className="wrap">
      <div className="page-title"><h1>My Wishlist ♥</h1><p>{list.length} saved item{list.length === 1 ? "" : "s"}</p></div>
      {list.length ? (
        <div className="pgrid">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      ) : (
        <EmptyState icon="♡" title="Nothing saved yet" text="Tap the heart on any book to save it here." action={{ to: "/shop", label: "Browse books" }} />
      )}
    </main>
  );
}
