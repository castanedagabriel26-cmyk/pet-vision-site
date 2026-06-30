import { Link } from "react-router-dom";

export default function ProductCard({ product, index = 0 }) {
  return (
    <Link
      to={`/product/${product.id}`}
      className="group block animate-rise"
      style={{ animationDelay: `${index * 60}ms` }}
      data-testid={`product-card-${product.id}`}
    >
      <div className="relative overflow-hidden" style={{ background: "var(--surface)" }}>
        <div className="aspect-[4/5] flex items-center justify-center overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </div>
        {product.badge && (
          <span className="absolute top-4 left-4 label-eyebrow bg-[var(--bg)]/90 px-3 py-1 rounded-full">
            {product.badge}
          </span>
        )}
      </div>
      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <h3 className="font-serif text-xl leading-tight">{product.name}</h3>
          <p className="text-sm text-[var(--text-muted)] mt-1">{product.tagline}</p>
        </div>
        <div className="text-right">
          <div className="font-serif text-lg">${product.price}</div>
          <div className="flex items-center gap-1 mt-1 justify-end">
            {(product.colors || []).slice(0, 3).map((c) => (
              <span key={c} className="h-2 w-2 rounded-full border border-[var(--border)]" style={{ background: c }} />
            ))}
          </div>
        </div>
      </div>
    </Link>
  );
}
