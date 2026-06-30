import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import { createOrder } from "@/lib/api";
import { toast } from "sonner";

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    full_name: "", email: "", address: "", city: "", zip_code: "", country: "United States",
    card_number: "", card_expiry: "", card_cvc: "",
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleShipping = (e) => {
    e.preventDefault();
    if (!form.full_name || !form.email || !form.address || !form.city || !form.zip_code) {
      toast.error("Please fill all shipping fields"); return;
    }
    setStep(2);
  };

  const handlePay = async (e) => {
    e.preventDefault();
    if (!form.card_number || !form.card_expiry || !form.card_cvc) {
      toast.error("Please complete payment details"); return;
    }
    setLoading(true);
    try {
      const order = await createOrder({
        items: items.map((i) => ({
          product_id: i.product_id, name: i.name, price: i.price,
          quantity: i.quantity, color: i.color,
        })),
        full_name: form.full_name, email: form.email,
        address: form.address, city: form.city,
        zip_code: form.zip_code, country: form.country,
        total,
      });
      clearCart();
      navigate(`/order/${order.id}`);
    } catch (err) {
      toast.error("Order failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0 && step !== 3) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-32 text-center">
        <h1 className="font-serif text-4xl mb-4">Your basket is empty</h1>
        <Link to="/shop" className="btn-primary inline-block px-6 py-3 text-sm tracking-wider uppercase mt-6">Browse the boutique</Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1240px] mx-auto px-6 md:px-12 lg:px-16 py-16" data-testid="checkout-page">
      <div className="label-eyebrow mb-3">Step {step} of 2</div>
      <h1 className="font-serif text-5xl tracking-tight" style={{ color: "var(--primary)" }}>Checkout</h1>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mt-12">
        <div className="md:col-span-7">
          {step === 1 && (
            <form onSubmit={handleShipping} className="space-y-6" data-testid="shipping-form">
              <h2 className="font-serif text-2xl">Shipping</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div><label className="label-eyebrow">Full name</label><input className="flat" name="full_name" value={form.full_name} onChange={onChange} data-testid="input-name" /></div>
                <div><label className="label-eyebrow">Email</label><input className="flat" name="email" value={form.email} onChange={onChange} type="email" data-testid="input-email" /></div>
              </div>
              <div><label className="label-eyebrow">Address</label><input className="flat" name="address" value={form.address} onChange={onChange} data-testid="input-address" /></div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                <div><label className="label-eyebrow">City</label><input className="flat" name="city" value={form.city} onChange={onChange} data-testid="input-city" /></div>
                <div><label className="label-eyebrow">ZIP</label><input className="flat" name="zip_code" value={form.zip_code} onChange={onChange} data-testid="input-zip" /></div>
                <div><label className="label-eyebrow">Country</label><input className="flat" name="country" value={form.country} onChange={onChange} data-testid="input-country" /></div>
              </div>
              <button type="submit" className="btn-primary px-8 py-4 text-sm tracking-wider uppercase mt-4" data-testid="shipping-next-btn">Continue to payment</button>
            </form>
          )}
          {step === 2 && (
            <form onSubmit={handlePay} className="space-y-6" data-testid="payment-form">
              <h2 className="font-serif text-2xl">Payment</h2>
              <p className="text-xs text-[var(--text-muted)]">Demo mode — no real charge will be made.</p>
              <div><label className="label-eyebrow">Card number</label><input className="flat" name="card_number" placeholder="4242 4242 4242 4242" value={form.card_number} onChange={onChange} data-testid="input-card" /></div>
              <div className="grid grid-cols-2 gap-6">
                <div><label className="label-eyebrow">Expiry</label><input className="flat" name="card_expiry" placeholder="MM/YY" value={form.card_expiry} onChange={onChange} data-testid="input-expiry" /></div>
                <div><label className="label-eyebrow">CVC</label><input className="flat" name="card_cvc" placeholder="123" value={form.card_cvc} onChange={onChange} data-testid="input-cvc" /></div>
              </div>
              <div className="flex items-center gap-4 mt-4">
                <button type="button" onClick={() => setStep(1)} className="text-sm link-underline" data-testid="payment-back-btn">← Back</button>
                <button type="submit" disabled={loading} className="btn-primary px-8 py-4 text-sm tracking-wider uppercase disabled:opacity-50" data-testid="place-order-btn">
                  {loading ? "Placing order…" : `Place order — $${total.toFixed(2)}`}
                </button>
              </div>
            </form>
          )}
        </div>

        <aside className="md:col-span-5 md:pl-8 md:border-l md:border-[var(--border)]">
          <h2 className="font-serif text-2xl mb-6">Order</h2>
          <ul className="space-y-4">
            {items.map((i, idx) => (
              <li key={idx} className="flex gap-4" data-testid={`summary-item-${idx}`}>
                <div className="w-16 h-20 overflow-hidden" style={{ background: "var(--surface)" }}>
                  <img src={i.image} alt={i.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1">
                  <div className="font-serif">{i.name}</div>
                  <div className="text-xs text-[var(--text-muted)]">Qty {i.quantity}</div>
                </div>
                <div className="font-serif">${(i.price * i.quantity).toFixed(2)}</div>
              </li>
            ))}
          </ul>
          <div className="border-t border-[var(--border)] mt-6 pt-6 space-y-2 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>${total.toFixed(2)}</span></div>
            <div className="flex justify-between text-[var(--text-muted)]"><span>Shipping</span><span>Carbon-neutral · Free</span></div>
            <div className="flex justify-between font-serif text-2xl mt-4 pt-4 border-t border-[var(--border)]">
              <span>Total</span><span data-testid="checkout-total">${total.toFixed(2)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
