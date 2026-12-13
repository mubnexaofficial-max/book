import { Link, useParams, useSearchParams } from "react-router-dom";
import { useStore } from "@/store/StoreProvider";
import { getCategoryBySlug, shopLink } from "@/config/taxonomy";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import SectionHead from "@/components/ui/SectionHead";
import SubcategoryTiles from "@/components/product/SubcategoryTiles";
import ProductShelf from "@/components/product/ProductShelf";
import ProductListing from "@/components/product/ProductListing";
import NotFound from "./NotFound";

// /category/books  → hero + every book type + bestsellers + full list
// /category/books?sub=Novels → same page, filtered to that type
export default function CategoryPage() {
  const { slug } = useParams();
  const [sp] = useSearchParams();
  const { products } = useStore();
  const cat = getCategoryBySlug(slug);
  if (!cat) return <NotFound />;

  const sub = sp.get("sub");
  const inCat = products.filter((p) => p.cat === cat.name);
  const items = sub ? inCat.filter((p) => p.sub === sub) : inCat;
  const best = inCat.filter((p) => p.best || p.monthTop).slice(0, 8);

  return (
    <main className="wrap">
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: cat.name, to: sub ? `/category/${cat.slug}` : undefined }, ...(sub ? [{ label: sub }] : [])]} />

      <section className={`cat-hero tone-${cat.tone}`}>
        <div>
          <span className="eyebrow light">{cat.icon} CATEGORY</span>
          <h1>{sub || cat.name}</h1>
          <p>{sub ? `Browse ${sub.toLowerCase()} in ${cat.name}.` : cat.blurb}</p>
          <div className="cat-hero-stats"><b>{items.length}</b> products · <b>{cat.subs.length}</b> types</div>
        </div>
        <span className="cat-hero-emoji" aria-hidden>{cat.icon}</span>
      </section>

      <SectionHead title={`All ${cat.name} types`} eyebrow="BROWSE BY TYPE" />
      <SubcategoryTiles cat={cat} active={sub} />

      {!sub && best.length > 0 && (
        <>
          <SectionHead eyebrow="🔥 FAN FAVOURITES" title={`Best of ${cat.name}`} />
          <ProductShelf items={best} />
        </>
      )}

      <ProductListing items={items} title={sub ? `${sub}` : `All ${cat.name}`} />

      <p className="more-link"><Link to={shopLink()}>Browse the full store →</Link></p>
    </main>
  );
}
