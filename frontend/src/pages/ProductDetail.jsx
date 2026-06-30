import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchProduct } from "@/lib/api";
import { Product3DViewer } from "@/components/ThreeScenes";
import { useCart } from "@/context/CartContext";
import { toast } from "sonner";
import { Star } from "lucide-react";

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [color, setColor] = useState(null);
  const { addItem } = useCart();

  useEffect(() => {
    fetchProduct(id).then((p) => { setProduct(p); setColor(p.colors?.[0] || null); });
  }, [id]);

  if (!product) {
    return <div className="max-w-[1440px] mx-auto px-6 py-20 text-[var(--text-muted)]">Loading…</div>;
  }

  return (
    <div className="max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16 py-12 md:py-20" data-testid="product-page">
      <Link to="/shop" className="label-eyebrow link-underline" data-testid="back-link">← Back to boutique</Link>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-16 mt-8">
        <div className="md:col-span-7" style={{ background: "var(--surface)" }}>
          <Product3DViewer modelType={product.model_type} color={color} />
        </div>

        <div className="md:col-span-5 md:pt-8">
          {product.badge && <div className="label-eyebrow mb-3">{product.badge}</div>}
          <h1 className="font-serif text-4xl md:text-5xl tracking-tight leading-none" style={{ color: "var(--primary)" }}>
            {product.name}
          </h1>
          <p className="mt-3 text-[var(--text-muted)] italic">{product.tagline}</p>

          <div className="flex items-center gap-3 mt-5">
            <div className="flex items-center gap-1">
              {[1,2,3,4,5].map((s) => <Star key={s} size={14} fill="#C86A4C" stroke="none" />)}
            </div>
            <span className="text-sm text-[var(--text-muted)]">{product.rating} · 187 reviews</span>
          </div>

          <div className="font-serif text-4xl mt-8" data-testid="product-price">${product.price}</div>

          <p className="mt-8 text-[var(--text-main)] leading-relaxed font-light">{product.description}</p>

          <div className="mt-10">
            <div className="label-eyebrow mb-3">Finish</div>
            <div className="flex items-center gap-3">
              {product.colors.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`h-10 w-10 rounded-full border-2 transition ${color === c ? "border-[var(--primary)]" : "border-transparent"}`}
                  style={{ background: c }}
                  data-testid={`color-${c}`}
                  aria-label={`Color ${c}`}
                />
              ))}
            </div>
          </div>

          <div className="mt-10">
            <div className="label-eyebrow mb-3">Materials</div>
            <ul className="text-sm space-y-1 text-[var(--text-muted)]">
              {product.materials.map((m) => <li key={m}>— {m}</li>)}
            </ul>
          </div>

          <button
            onClick={() => { addItem(product, { color }); toast.success(`${product.name} added to basket`); }}
            className="mt-10 w-full btn-primary py-4 text-sm tracking-wider uppercase"
            data-testid="add-to-cart-btn"
          >
            Add to basket — ${product.price}
          </button>
          <p className="text-xs text-[var(--text-muted)] mt-4 text-center">Carbon-neutral shipping · 60-day returns</p>
        </div>
      </div>
    </div>
  );
}
