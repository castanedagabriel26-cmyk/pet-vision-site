import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "@/components/ProductCard";
import { fetchProducts } from "@/lib/api";

const CATEGORIES = [
  { v: "all", t: "All" },
  { v: "toys", t: "Play" },
  { v: "beds", t: "Rest" },
  { v: "accessories", t: "Accessories" },
  { v: "grooming", t: "Grooming" },
  { v: "luxury", t: "Luxury" },
];

const PETS = [
  { v: "all", t: "All" }, { v: "dog", t: "Dogs" }, { v: "cat", t: "Cats" },
];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const category = params.get("category") || "all";
  const pet = params.get("pet") || "all";
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchProducts({ category, pet })
      .then(setProducts)
      .finally(() => setLoading(false));
  }, [category, pet]);

  const setParam = (key, val) => {
    const next = new URLSearchParams(params);
    if (val === "all") next.delete(key);
    else next.set(key, val);
    setParams(next);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16 py-16 md:py-24" data-testid="shop-page">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-16">
        <div className="md:col-span-7">
          <div className="label-eyebrow mb-4">The boutique</div>
          <h1 className="font-serif text-5xl md:text-6xl tracking-tighter leading-none" style={{ color: "var(--primary)" }}>
            Objects, considered.
          </h1>
        </div>
        <div className="md:col-span-5 md:flex md:items-end">
          <p className="text-[var(--text-muted)] text-sm leading-relaxed">
            Each piece is made in small batches by independent ateliers. Shipping is carbon-neutral; returns are 60 days.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-8 mb-12">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="label-eyebrow">Category</span>
          {CATEGORIES.map((c) => (
            <button
              key={c.v}
              onClick={() => setParam("category", c.v)}
              className={`text-sm px-4 py-2 transition ${category === c.v ? "btn-primary" : "hover:bg-[var(--surface)]"}`}
              data-testid={`shop-cat-${c.v}`}
            >
              {c.t}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="label-eyebrow">For</span>
          {PETS.map((p) => (
            <button
              key={p.v}
              onClick={() => setParam("pet", p.v)}
              className={`text-sm px-4 py-2 transition ${pet === p.v ? "btn-primary" : "hover:bg-[var(--surface)]"}`}
              data-testid={`shop-pet-${p.v}`}
            >
              {p.t}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-[var(--text-muted)]">Loading…</div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 text-[var(--text-muted)]" data-testid="shop-empty">No products in this category yet.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12">
          {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      )}
    </div>
  );
}
