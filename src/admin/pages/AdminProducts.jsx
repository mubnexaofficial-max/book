import { useMemo, useRef, useState } from "react";
import { useStore } from "@/store/StoreProvider";
import { CATEGORIES, getCategory } from "@/config/taxonomy";
import { art } from "@/config/seed";
import { shrinkImage } from "@/utils/image";
import { inr } from "@/utils/format";

const EMPTY = { name: "", author: "", cat: "Books", sub: "", meta: "", price: "", mrp: "", min: 1, max: 10, stock: 100, desc: "", best: false, images: [] };

export default function AdminProducts() {
  const { products, setProducts, say } = useStore();
  const [f, setF] = useState(EMPTY);
  const [eid, setEid] = useState(null);
  const [q, setQ] = useState("");
  const [cf, setCf] = useState("All");
  const [formOpen, setFormOpen] = useState(false);
  const file = useRef();

  const subs = getCategory(f.cat)?.subs || [];
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const setCat = (e) => setF({ ...f, cat: e.target.value, sub: "" });

  const pick = async (e) => {
    const files = [...e.target.files];
    try { const im = await Promise.all(files.map((x) => shrinkImage(x))); setF((x) => ({ ...x, images: [...x.images, ...im] })); }
    catch { say("Could not read image"); }
    e.target.value = "";
  };

  const reset = () => { setF(EMPTY); setEid(null); setFormOpen(false); };
  const save = (e) => {
    e.preventDefault();
    if (f.mrp !== "" && +f.price > +f.mrp) return say("Price cannot be more than MRP");
    const p = {
      ...f, price: +f.price, mrp: +f.mrp || +f.price, min: +f.min || 1, max: +f.max || 10, stock: +f.stock,
      sub: f.sub || subs[0]?.name || "",
      images: f.images.length ? f.images : [art("📦", "#e8ecff")],
      desc: f.desc || "100% original product.",
    };
    if (eid) { setProducts(products.map((x) => (x.id === eid ? { ...x, ...p } : x))); say("Product updated"); }
    else { setProducts([{ ...p, id: Date.now() }, ...products]); say("Product added"); }
    reset();
  };
  const edit = (p) => { setF({ ...EMPTY, ...p }); setEid(p.id); setFormOpen(true); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const inline = (id, k, v) => setProducts(products.map((p) => (p.id === id ? { ...p, [k]: v } : p)));
  const remove = (p) => window.confirm(`Delete "${p.name}"?`) && setProducts(products.filter((x) => x.id !== p.id));

  const list = useMemo(
    () => products.filter((p) => (cf === "All" || p.cat === cf) && (!q || `${p.name}${p.author || ""}${p.sub}`.toLowerCase().includes(q.toLowerCase()))),
    [products, cf, q],
  );

  return (
    <>
      <div className="adm-head">
        <h2>Products <small>({products.length})</small></h2>
        <button className="btn sm" onClick={() => (formOpen ? reset() : setFormOpen(true))}>{formOpen ? "Close" : "+ Add product"}</button>
      </div>

      {formOpen && (
        <form className="box pform" onSubmit={save}>
          <h3>{eid ? "Edit product" : "Add new product"}</h3>
          <div className="pf-grid">
            <label>Name<input required placeholder="Product / book name" value={f.name} onChange={set("name")} /></label>
            <label>Author / brand<input value={f.author || ""} onChange={set("author")} /></label>
            <label>Category<select value={f.cat} onChange={setCat}>{CATEGORIES.map((c) => <option key={c.slug}>{c.name}</option>)}</select></label>
            <label>Type / sub-category<select value={f.sub} onChange={set("sub")}><option value="">Select type…</option>{subs.map((s) => <option key={s.name}>{s.name}</option>)}</select></label>
            <label>Selling price ₹<input required type="number" min="0" value={f.price} onChange={set("price")} /></label>
            <label>MRP ₹<input type="number" min="0" value={f.mrp} onChange={set("mrp")} /></label>
            <label>Min order<input type="number" min="1" value={f.min} onChange={set("min")} /></label>
            <label>Max order<input type="number" min="1" value={f.max} onChange={set("max")} /></label>
            <label>Stock<input type="number" min="0" value={f.stock} onChange={set("stock")} /></label>
            <label>Detail line<input placeholder="e.g. Class 10 · 200 pages" value={f.meta || ""} onChange={set("meta")} /></label>
          </div>
          <label className="chk"><input type="checkbox" checked={!!f.best} onChange={(e) => setF({ ...f, best: e.target.checked })} /> Mark as best seller</label>
          <label>Description<textarea rows="3" value={f.desc} onChange={set("desc")} /></label>
          <div className="imgs">
            {f.images.map((m, i) => (
              <div key={i}><img src={m} alt="" /><button type="button" aria-label="Remove image" onClick={() => setF({ ...f, images: f.images.filter((_, k) => k !== i) })}>✕</button></div>
            ))}
            <button type="button" className="addimg" onClick={() => file.current.click()}>＋<small>Add images</small></button>
            <input ref={file} hidden multiple type="file" accept="image/*" onChange={pick} />
          </div>
          <div className="acts"><button className="btn">{eid ? "Save changes" : "Add product"}</button><button type="button" className="btn ghost" onClick={reset}>Cancel</button></div>
        </form>
      )}

      <div className="toolbar">
        <input placeholder="Search products…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={cf} onChange={(e) => setCf(e.target.value)} aria-label="Category filter"><option>All</option>{CATEGORIES.map((c) => <option key={c.slug}>{c.name}</option>)}</select>
      </div>

      {/* desktop table */}
      <div className="tw only-d">
        <table>
          <thead><tr><th>Product</th><th>Price</th><th>MRP</th><th>Min</th><th>Max</th><th>Stock</th><th /></tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id}>
                <td><div className="pcell"><img src={p.images[0]} alt="" /><div><b>{p.name}</b><small>{p.cat} › {p.sub}{p.best ? " · ★ Best seller" : ""}</small></div></div></td>
                {["price", "mrp", "min", "max", "stock"].map((k) => (
                  <td key={k}><input type="number" value={p[k]} onChange={(e) => inline(p.id, k, +e.target.value)} /></td>
                ))}
                <td className="nw"><button className="lnk" onClick={() => edit(p)}>Edit</button> <button className="lnk danger" onClick={() => remove(p)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* mobile cards */}
      <div className="pm-list only-m">
        {list.map((p) => (
          <div className="box pm" key={p.id}>
            <img src={p.images[0]} alt="" />
            <div>
              <b>{p.name}</b>
              <small>{p.cat} › {p.sub}</small>
              <span>{inr(p.price)} <s>{inr(p.mrp)}</s> · <em className={p.stock <= 10 ? "warnx" : ""}>{p.stock} in stock</em></span>
              <div className="acts"><button className="btn sm ghost" onClick={() => edit(p)}>Edit</button><button className="lnk danger" onClick={() => remove(p)}>Delete</button></div>
            </div>
          </div>
        ))}
      </div>
      {!list.length && <p className="empty">No products found.</p>}
    </>
  );
}
