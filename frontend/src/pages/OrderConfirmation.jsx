import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchOrder } from "@/lib/api";
import { Check } from "lucide-react";

export default function OrderConfirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    fetchOrder(id).then(setOrder).catch(() => {});
  }, [id]);

  return (
    <div className="max-w-2xl mx-auto px-6 py-24 text-center" data-testid="order-confirmation">
      <div className="h-16 w-16 mx-auto rounded-full flex items-center justify-center" style={{ background: "var(--primary)" }}>
        <Check className="text-white" size={28} />
      </div>
      <div className="label-eyebrow mt-8 mb-3">Confirmed</div>
      <h1 className="font-serif text-5xl tracking-tight" style={{ color: "var(--primary)" }}>Thank you.</h1>
      <p className="mt-6 text-[var(--text-muted)] leading-relaxed">
        Your order has been placed. We'll send a tracking note to your inbox once your objects begin their journey.
      </p>
      {order && (
        <div className="mt-10 inline-block text-left bg-[var(--surface)] px-8 py-6">
          <div className="label-eyebrow mb-2">Order reference</div>
          <div className="font-serif text-xl" data-testid="order-id">{order.id.slice(0, 8).toUpperCase()}</div>
          <div className="mt-4 text-sm text-[var(--text-muted)]">Total — ${order.total.toFixed(2)}</div>
        </div>
      )}
      <div className="mt-12">
        <Link to="/shop" className="btn-primary px-8 py-4 text-sm tracking-wider uppercase" data-testid="confirmation-shop-btn">Continue browsing</Link>
      </div>
    </div>
  );
}
