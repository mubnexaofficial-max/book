import { Link } from "react-router-dom";
import { useStore } from "@/store/StoreProvider";
import { inr } from "@/utils/format";
import { DELIVERY_FEE, FREE_DELIVERY } from "@/config/env";
import EmptyState from "@/components/ui/EmptyState";

export default function Cart() {
  const { lines, setQty, removeFromCart, subtotal } = useStore();
  const ship = subtotal && subtotal < FREE_DELIVERY ? DELIVERY_FEE : 0;
  const left = Math.max(0, FREE_DELIVERY - subtotal);

  if (!lines.length)
    return (
      <main className="wrap">
        <EmptyState icon="🛒" title="Your cart is empty" text="Add some books or stationery to get started." action={{ to: "/shop", label: "Start shopping" }} />
      </main>
    );

  return (
    <main className="wrap">
      <div className="page-title"><h1>My Cart</h1><p>{lines.length} item{lines.length > 1 ? "s" : ""}</p></div>
      <div className="two-col">
        <div>
          {subtotal > 0 && (
            <div className="ship-bar">
              {left > 0 ? <>Add <b>{inr(left)}</b> more for <b>free delivery</b></> : <>🎉 You've unlocked <b>free delivery</b></>}
              <i><u style={{ width: Math.min(100, (subtotal / FREE_DELIVERY) * 100) + "%" }} /></i>
            </div>
          )}
          {lines.map((l) => (
            <div className="line" key={l.id}>
              <Link to={`/product/${l.id}`}><img src={l.images[0]} alt="" /></Link>
              <div className="line-info">
                <Link to={`/product/${l.id}`}><b>{l.name}</b></Link>
                <small>{l.author || l.meta || l.sub}</small>
                <div className="line-bottom">
                  <div className="qty sm">
                    <button onClick={() => setQty(l.id, l.qty - 1)} aria-label="Decrease">−</button>
                    <span>{l.qty}</span>
                    <button onClick={() => setQty(l.id, l.qty + 1)} aria-label="Increase">+</button>
                  </div>
                  <button className="lnk" onClick={() => removeFromCart(l.id)}>Remove</button>
                </div>
                <small className="mm">Min {l.min} · Max {l.max}</small>
              </div>
              <b className="line-total">{inr(l.price * l.qty)}</b>
            </div>
          ))}
        </div>
        <aside className="box sum">
          <h3>Order summary</h3>
          <p><span>Subtotal</span><b>{inr(subtotal)}</b></p>
          <p><span>Delivery</span><b>{ship ? inr(ship) : "Free"}</b></p>
          <p className="tot"><span>Total</span><b>{inr(subtotal + ship)}</b></p>
          <Link className="btn big" to="/checkout">Proceed to checkout</Link>
        </aside>
      </div>
    </main>
  );
}
