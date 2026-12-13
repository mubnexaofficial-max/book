import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { SEED } from "@/config/seed";
import { ADMIN_DEMO, DELIVERY_PIN_PREFIX, SELL_FEE } from "@/config/env";
import { api, hasApi, setToken } from "@/services/api";
import { usePersist } from "@/hooks/usePersist";

const Ctx = createContext(null);
export const useStore = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside <StoreProvider>");
  return v;
};

export function StoreProvider({ children }) {
  // ---- persisted state (demo mode keeps everything in localStorage) ----
  const [products, setP] = usePersist("bt_products_v4", hasApi ? [] : SEED);
  const [cart, setCart] = usePersist("bt_cart", []);
  const [users, setUsers] = usePersist("bt_users", []);
  const [user, setU] = usePersist("bt_user", null);
  const [orders, setO] = usePersist("bt_orders", []);
  const [reviews, setR] = usePersist("bt_reviews", []);
  const [isAdmin, setA] = usePersist("bt_admin", false);
  const [wish, setWish] = usePersist("bt_wish", []);
  const [listings, setL] = usePersist("bt_listings", []); // "Sell your book" requests
  const [notifs, setN] = usePersist("bt_notifs", []); // in-app notifications (user + admin)
  const [sellOpen, setSellOpen] = useState(false);

  // ---- toast ----
  const [toast, setToast] = useState("");
  const timer = useRef();
  const say = useCallback((m) => {
    setToast(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 2600);
  }, []);
  const fail = () => say("Could not sync with server");

  // ---- load from backend when VITE_API_URL is set (and re-poll every 30 s so notifications/status stay fresh) ----
  const refresh = useCallback(() => {
    if (!hasApi) return;
    api.get("/products").then(setP).catch(fail);
    if (isAdmin) {
      api.get("/admin/reviews").then(setR).catch(() => {});
      api.get("/admin/orders").then(setO).catch(() => {});
      api.get("/admin/listings").then(setL).catch(() => {});
      api.get("/notifications").then(setN).catch(() => {});
    } else {
      api.get("/reviews").then(setR).catch(() => {});
      if (user) {
        api.get("/orders/mine").then(setO).catch(() => {});
        api.get("/listings/mine").then(setL).catch(() => {});
        api.get("/notifications").then(setN).catch(() => {});
        api.get("/wishlist").then(setWish).catch(() => {});
      } else { setO([]); setL([]); setN([]); }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isAdmin]);
  useEffect(() => {
    refresh();
    if (!hasApi) return;
    const t = setInterval(refresh, 30000);
    return () => clearInterval(t);
  }, [refresh]);
  // token expired / revoked -> sign out locally
  useEffect(() => {
    const out = () => { setU(null); setA(false); };
    window.addEventListener("bt:unauth", out);
    return () => window.removeEventListener("bt:unauth", out);
  }, []); // eslint-disable-line

  // ---- wishlist ----
  const toggleWish = (id) => {
    const has = wish.includes(id);
    setWish((w) => (has ? w.filter((x) => x !== id) : [...w, id]));
    hasApi && user && api.post(`/wishlist/${id}/toggle`).catch(fail);
    say(has ? "Removed from wishlist" : "Saved to wishlist ♥");
  };

  // ---- admin writes (bulk PUT; swap for granular endpoints when ready) ----
  const setProducts = (n) => { setP(n); hasApi && api.put("/admin/products", n).then(setP).catch((e) => say(e.message || "Could not sync with server")); };
  const setOrders = setO; // order changes go through setOrderStatus / verifyPayment (granular endpoints)
  const setReviews = setR;
  const toggleReview = (id) => {
    const r = reviews.find((x) => x.id === id);
    if (!r) return;
    const show = r.show === false;
    setR((c) => c.map((x) => (x.id === id ? { ...x, show } : x)));
    hasApi && api.put(`/admin/reviews/${id}`, { show }).catch(fail);
  };
  const removeReview = (id) => { setR((c) => c.filter((x) => x.id !== id)); hasApi && api.del(`/admin/reviews/${id}`).catch(fail); };

  // ---- customer review (add or edit your own review for a product) ----
  const submitReview = (review) => {
    const existing = reviews.find((r) => r.pid === review.pid && r.uid === review.uid);
    const next = existing
      ? { ...existing, ...review, id: existing.id, date: new Date().toISOString(), edited: true }
      : { ...review, id: Date.now(), date: new Date().toISOString(), show: true };
    setR(existing ? reviews.map((r) => (r.id === existing.id ? next : r)) : [next, ...reviews]);
    hasApi && api.post("/reviews", next)
      .then((r) => setR((c) => [r, ...c.filter((x) => x.id !== next.id && !(x.pid === r.pid && x.uid === r.uid))]))
      .catch((e) => { say(e.message); api.get("/reviews").then(setR).catch(() => {}); });
    say(existing ? "Review updated" : "Thanks! Your review is live ⭐");
    return next;
  };
  const deleteOwnReview = (id) => {
    setR(reviews.filter((r) => r.id !== id));
    hasApi && api.del(`/reviews/${id}`).catch(() => {});
    say("Review deleted");
  };

  // ---- auth ----
  const setUser = (u) => { if (!u && hasApi) api.post("/auth/logout").catch(() => {}); setU(u); if (!u) setToken(null); };
  const setAdmin = (v) => { if (!v && hasApi) api.post("/auth/logout").catch(() => {}); setA(v); if (!v) setToken(null); };

  const register = async (u) => {
    if (hasApi) {
      try { const r = await api.post("/auth/register", u); setToken(r.token); setU(r.user); return ""; }
      catch (e) { return e.message; }
    }
    if (users.some((x) => x.phone === u.phone || x.email === u.email)) return "Phone or email already registered";
    const nu = { ...u, id: Date.now() };
    setUsers([...users, nu]); setU(nu);
    return "";
  };
  const login = async (identifier, pass) => {
    if (hasApi) {
      try { const r = await api.post("/auth/login", { identifier, password: pass }); setToken(r.token); setU(r.user); return ""; }
      catch (e) { return e.message; }
    }
    const u = users.find((x) => (x.phone === identifier || x.email === identifier) && x.pass === pass);
    if (!u) return "Wrong phone/email or password";
    setU(u);
    return "";
  };
  const adminLogin = async (username, password) => {
    if (hasApi) {
      try { const r = await api.post("/auth/admin/login", { username, password }); setToken(r.token); setA(true); return ""; }
      catch (e) { return e.message; }
    }
    if (username === ADMIN_DEMO.user && password === ADMIN_DEMO.pass) { setA(true); return ""; }
    return "Wrong admin credentials";
  };
  const updateUser = async (patch) => {
    const nu = { ...user, ...patch };
    setU(nu);
    if (!hasApi) setUsers(users.map((x) => (x.id === nu.id ? nu : x)));
    else api.put("/auth/me", patch).catch(fail);
    say("Profile saved");
  };

  // ---- notifications (to = "admin" or a user id) ----
  const notify = (to, n) =>
    hasApi ? undefined : setN((l) => [{ id: Date.now() + Math.random(), to: String(to), date: new Date().toISOString(), read: false, ...n }, ...l].slice(0, 300));
  const myNotifs = useMemo(() => notifs.filter((n) => user && n.to === String(user.id)), [notifs, user]);
  const adminNotifs = useMemo(() => notifs.filter((n) => n.to === "admin"), [notifs]);
  const markRead = (id) => { hasApi && api.post(`/notifications/${id}/read`).catch(() => {}); setN((l) => l.map((n) => (n.id === id ? { ...n, read: true } : n))); };
  const markAllRead = (scope) => {
    hasApi && api.post("/notifications/read-all").catch(() => {});
    setN((l) => l.map((n) => (n.to === (scope === "admin" ? "admin" : String(user?.id)) ? { ...n, read: true } : n)));
  };
  const clearNotifs = (scope) => {
    hasApi && api.del("/notifications").catch(() => {});
    setN((l) => l.filter((n) => n.to !== (scope === "admin" ? "admin" : String(user?.id))));
  };

  // pop a toast when a new notification arrives (also fires from the other tab in demo mode)
  const topN = (isAdmin ? adminNotifs : myNotifs)[0];
  const seenN = useRef(undefined);
  useEffect(() => {
    if (!topN) { seenN.current = null; return; }
    if (seenN.current === undefined || seenN.current === null) { seenN.current = topN.id; return; }
    if (topN.id !== seenN.current) { seenN.current = topN.id; say(`${topN.icon || "🔔"} ${topN.title}`); }
  }, [topN?.id]); // eslint-disable-line

  // ---- sell your book ----
  const openSell = () => setSellOpen(true);
  const closeSell = () => setSellOpen(false);
  const stamp = (l, s, note) => ({ ...l, status: s, history: [...(l.history || []), { s, at: new Date().toISOString(), note }] });

  const submitListing = async (data) => {
    if (hasApi) {
      try { const l = await api.post("/listings", data); setL((c) => [l, ...c]); return l; }
      catch (e) { say(e.message); return null; }
    }
    const now = new Date().toISOString();
    const l = {
      id: "SL" + Date.now().toString().slice(-6),
      uid: user.id,
      seller: { name: user.name, email: user.email, phone: user.phone },
      ...data,
      status: "Pending",
      created: now,
      history: [{ s: "Submitted", at: now, note: "Listing submitted for review" }],
      payment: SELL_FEE > 0 ? { status: "Awaiting", amount: SELL_FEE } : null,
    };
    setL((c) => [l, ...c]);
    notify("admin", { icon: "📖", title: "New sell request", text: `${user.name} wants to sell “${l.title}” for ${"₹" + l.price}.`, link: "/admin/listings" });
    notify(user.id, { icon: "✅", title: "Listing submitted", text: `We received “${l.title}”. Our team will review it shortly – we'll notify you here.`, link: "/account?tab=listings" });
    return l;
  };

  // admin: approve (publishes the book in the store) or reject a sell request
  const reviewListing = (id, decision, { price, note } = {}) => {
    if (hasApi) {
      api.post(`/admin/listings/${id}/review`, { decision, price, note })
        .then((l) => { setL((c) => c.map((x) => (x.id === id ? l : x))); if (decision === "approve") api.get("/products").then(setP).catch(() => {}); })
        .catch((e) => say(e.message));
      return;
    }
    const l = listings.find((x) => x.id === id);
    if (!l) return;
    if (decision === "approve") {
      const pid = Date.now();
      const finalPrice = Number(price) || l.price;
      const product = {
        id: pid, name: l.title, cat: l.cat || "Books", sub: l.sub, price: finalPrice, mrp: Math.max(Number(l.mrp) || 0, finalPrice),
        min: 1, max: 1, stock: 1, best: false, author: l.author, lang: l.lang, images: l.photos,
        desc: `${l.desc ? l.desc + " " : ""}Pre-owned · ${l.condition} condition · ${l.edition}${l.publisher ? " · " + l.publisher : ""}.`,
        used: true, edition: l.edition, condition: l.condition, listingId: l.id,
      };
      setProducts([product, ...products]);
      setL((c) => c.map((x) => (x.id === id ? { ...stamp(x, "Live", note || "Approved & published in the store"), productId: pid, approvedPrice: finalPrice } : x)));
      notify(l.uid, { icon: "🎉", title: "Your book is live!", text: `“${l.title}” is approved and now listed at ₹${finalPrice}.`, link: `/product/${pid}` });
    } else {
      setL((c) => c.map((x) => (x.id === id ? stamp(x, "Rejected", note || "Not approved") : x)));
      notify(l.uid, { icon: "⚠️", title: "Listing not approved", text: `“${l.title}” was not approved${note ? ": " + note : "."}`, link: "/account?tab=listings" });
    }
  };
  const removeListing = (id) => { hasApi && api.del(`/admin/listings/${id}`).catch(fail); setL((c) => c.filter((x) => x.id !== id)); };

  // ---- QR / UPI payment verification (no gateway: customer pays on your QR, submits txn id, admin approves) ----
  const txnTaken = (txn, kind, id) =>
    [...orders.filter((o) => !(kind === "order" && o.id === id)).map((o) => o.payment?.txn), ...listings.filter((x) => !(kind === "listing" && x.id === id)).map((x) => x.payment?.txn)]
      .filter(Boolean).some((t) => t.toLowerCase() === txn.toLowerCase());

  const submitPayment = async (kind, id, txnRaw) => {
    if (hasApi) {
      try {
        const r = await api.post(kind === "order" ? `/orders/${id}/payment` : `/listings/${id}/payment`, { txn: String(txnRaw).trim() });
        if (kind === "order") setO((c) => c.map((x) => (x.id === id ? r.order : x)));
        else setL((c) => c.map((x) => (x.id === id ? r : x)));
        return "";
      } catch (e) { return e.message; }
    }
    const txn = String(txnRaw).trim();
    if (txnTaken(txn, kind, id)) return "This transaction ID was already used for another payment.";
    const at = new Date().toISOString();
    if (kind === "order") {
      const o = orders.find((x) => x.id === id);
      setO((c) => c.map((x) => (x.id === id ? { ...x, payment: { ...x.payment, txn, status: "Pending", at, reason: "" } } : x)));
      notify("admin", { icon: "💳", title: "Payment to verify", text: `Order #${id} · ${"₹" + (o?.total ?? "")} · Txn ${txn}`, link: "/admin/orders" });
      notify(user.id, { icon: "🙏", title: "Thank you for your payment!", text: `We received transaction ID ${txn} for order #${id}. It will be confirmed once our team verifies the payment.`, link: "/account?tab=orders" });
    } else {
      const l = listings.find((x) => x.id === id);
      setL((c) => c.map((x) => (x.id === id ? { ...stamp(x, x.status, "Listing fee transaction ID submitted"), payment: { ...x.payment, txn, status: "Pending", at, reason: "" } } : x)));
      notify("admin", { icon: "💳", title: "Listing fee to verify", text: `${l?.title} · Txn ${txn}`, link: "/admin/listings" });
      notify(user.id, { icon: "🙏", title: "Thank you for your payment!", text: `We received transaction ID ${txn} for “${l?.title}”. It will be approved after verification.`, link: "/account?tab=listings" });
    }
    return "";
  };

  const verifyPayment = (kind, id, ok, reason = "") => {
    if (hasApi) {
      api.post(kind === "order" ? `/admin/orders/${id}/payment/verify` : `/admin/listings/${id}/payment/verify`, { ok, reason })
        .then((r) => (kind === "order" ? setO : setL)((c) => c.map((x) => (x.id === id ? r : x))))
        .catch((e) => say(e.message));
      return;
    }
    if (kind === "order") {
      const o = orders.find((x) => x.id === id);
      if (!o) return;
      setO((c) => c.map((x) => x.id !== id ? x : ok
        ? { ...x, status: x.status === "New" ? "Confirmed" : x.status, payment: { ...x.payment, status: "Verified", verifiedAt: new Date().toISOString() } }
        : { ...x, payment: { ...x.payment, status: "Rejected", reason } }));
      notify(o.uid, ok
        ? { icon: "✅", title: "Payment approved", text: `Payment received – your order #${id} is confirmed. We'll deliver it soon!`, link: "/account?tab=orders" }
        : { icon: "❌", title: "Payment could not be verified", text: `Order #${id}: ${reason || "we couldn't find this payment."} Please re-submit the correct transaction ID.`, link: "/account?tab=orders" });
    } else {
      const l = listings.find((x) => x.id === id);
      if (!l) return;
      setL((c) => c.map((x) => x.id !== id ? x : { ...stamp(x, x.status, ok ? "Listing fee verified" : "Listing fee rejected: " + (reason || "txn not found")), payment: { ...x.payment, status: ok ? "Verified" : "Rejected", reason } }));
      notify(l.uid, ok
        ? { icon: "✅", title: "Listing fee approved", text: `Payment for “${l.title}” is verified. Your listing is now in review.`, link: "/account?tab=listings" }
        : { icon: "❌", title: "Listing fee not verified", text: `“${l.title}”: ${reason || "payment not found."} Please re-submit the transaction ID.`, link: "/account?tab=listings" });
    }
  };

  const setOrderStatus = (id, status) => {
    if (hasApi) {
      api.put(`/admin/orders/${id}/status`, { status }).then((r) => setO((c) => c.map((x) => (x.id === id ? r : x)))).catch((e) => say(e.message));
      return;
    }
    const o = orders.find((x) => x.id === id);
    setOrders(orders.map((x) => (x.id === id ? { ...x, status } : x)));
    if (o) notify(o.uid, { icon: status === "Delivered" ? "📦" : status === "Cancelled" ? "⚠️" : "🚚", title: `Order ${status.toLowerCase()}`, text: `Your order #${id} is now “${status}”.`, link: "/account?tab=orders" });
  };

  // ---- cart ----
  const clamp = (p, q) => Math.max(p.min, Math.min(p.max, p.stock, q));
  const addCart = (id, qty = 1) => {
    const p = products.find((x) => x.id === id);
    if (!p) return;
    if (p.stock <= 0) return say("Sorry, this item is out of stock");
    setCart((c) => {
      const e = c.find((i) => i.id === id);
      const q = clamp(p, Math.max(p.min, (e ? e.qty : 0) + qty));
      return e ? c.map((i) => (i.id === id ? { ...i, qty: q } : i)) : [...c, { id, qty: q }];
    });
    say(`Added to cart 🛒`);
  };
  const setQty = (id, qty) => {
    const p = products.find((x) => x.id === id);
    if (p) setCart((c) => c.map((i) => (i.id === id ? { ...i, qty: clamp(p, qty) } : i)));
  };
  const removeFromCart = (id) => setCart((c) => c.filter((i) => i.id !== id));

  const lines = useMemo(
    () => cart.map((i) => ({ ...products.find((p) => p.id === i.id), qty: i.qty })).filter((l) => l.name),
    [cart, products],
  );
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const cartCount = lines.reduce((s, l) => s + l.qty, 0);

  // ---- orders ----
  const placeOrder = async (info) => {
    let o = {
      id: "BT" + Date.now().toString().slice(-6),
      uid: user?.id,
      ...info,
      items: lines.map((l) => ({ id: l.id, name: l.name, price: l.price, qty: l.qty })),
      status: "New",
      created: new Date().toISOString(),
      outside: !String(info.pin).startsWith(DELIVERY_PIN_PREFIX),
      payment: info.pay === "QR / UPI" ? { status: "Awaiting", amount: info.total } : null,
    };
    if (hasApi) {
      // the server recalculates prices, delivery fee and stock, and creates the notifications
      try {
        const r = await api.post("/orders", { ...info, items: o.items.map(({ id, qty }) => ({ id, qty })) });
        setO([r.order, ...orders]);
        setCart([]);
        api.get("/products").then(setP).catch(() => {});
        return r.order;
      } catch (e) { say(e.message); return null; }
    }
    setO([o, ...orders]);
    setCart([]);
    notify("admin", { icon: "🛍️", title: "New order", text: `#${o.id} · ${o.name} · ₹${o.total} · ${o.pay}`, link: "/admin/orders" });
    user && notify(user.id, { icon: "🛒", title: "Order placed", text: o.payment ? `Order #${o.id} placed. Complete the QR payment and submit your transaction ID.` : `Order #${o.id} placed. We'll confirm it on WhatsApp shortly.`, link: "/account?tab=orders" });
    return o;
  };

  const hasPurchased = (pid) =>
    !!user && orders.some((o) => o.uid === user.id && o.status !== "Cancelled" && o.items.some((i) => i.id === pid));

  const value = {
    // catalogue
    products, setProducts,
    // cart
    cart, lines, subtotal, cartCount, addCart, setQty, removeFromCart,
    // wishlist
    wish, toggleWish,
    // auth
    user, users, setUser, updateUser, register, login,
    isAdmin, setAdmin, adminLogin,
    // orders
    orders, setOrders, placeOrder, hasPurchased, setOrderStatus,
    // sell your book
    listings, sellOpen, openSell, closeSell, submitListing, reviewListing, removeListing,
    // payments (QR / UPI + txn id)
    submitPayment, verifyPayment,
    // notifications
    notifs, myNotifs, adminNotifs, markRead, markAllRead, clearNotifs,
    // reviews
    reviews, setReviews, toggleReview, removeReview, submitReview, deleteOwnReview,
    // ui
    say, toast,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
