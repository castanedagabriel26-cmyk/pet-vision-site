import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, ArrowRight } from "lucide-react";
import { HeroScene } from "@/components/ThreeScenes";
import ProductCard from "@/components/ProductCard";
import Recommender from "@/components/Recommender";
import { fetchProducts } from "@/lib/api";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [recoOpen, setRecoOpen] = useState(false);

  useEffect(() => {
    fetchProducts().then(setProducts).catch(() => {});
  }, []);

  const featured = products.slice(0, 4);

  return (
    <div data-testid="home-page">
      {/* HERO */}
      <section className="relative overflow-hidden" style={{ background: "var(--bg)" }}>
        <div className="absolute inset-0 grain" />
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16 pt-12 md:pt-20 pb-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative">
          <div className="lg:col-span-5 z-10 animate-rise">
            <div className="label-eyebrow mb-6">Est. 2025 — Slow-made for animals</div>
            <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl leading-[0.95] tracking-tighter" style={{ color: "var(--primary)" }}>
              Objects worth<br />wagging for.
            </h1>
            <p className="mt-8 text-base text-[var(--text-muted)] max-w-md font-light leading-relaxed">
              HappyTail Co. curates heirloom-grade pet objects — hand-thrown ceramics, vegetable-tanned leather, and felted wool — for companions who deserve the considered life.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link to="/shop" className="btn-primary px-8 py-4 text-sm tracking-wider uppercase flex items-center gap-2" data-testid="hero-shop-btn">
                Enter the boutique <ArrowRight size={16} />
              </Link>
              <button onClick={() => setRecoOpen(true)} className="px-8 py-4 text-sm tracking-wider uppercase border border-[var(--primary)] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition flex items-center gap-2" data-testid="hero-reco-btn">
                <Sparkles size={14} /> Curate for my pet
              </button>
            </div>
            <div className="mt-12 flex items-center gap-6 text-xs text-[var(--text-muted)]">
              <span>↓ scroll to explore</span>
              <span>·</span>
              <span>4.9 / 5 across 1,200 reviews</span>
            </div>
          </div>

          <div className="lg:col-span-7 relative h-[420px] sm:h-[520px] md:h-[620px]">
            <HeroScene />
          </div>
        </div>
      </section>

      {/* BENTO STORY */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16 py-24 md:py-32">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-7 relative aspect-[4/3] overflow-hidden" style={{ background: "var(--surface)" }}>
            <img
              src="https://images.unsplash.com/photo-1760452824452-f731d397a704?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200"
              alt="Lifestyle"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="md:col-span-5 flex flex-col justify-center">
            <div className="label-eyebrow mb-4">Our philosophy</div>
            <h2 className="font-serif text-4xl md:text-5xl tracking-tight leading-tight" style={{ color: "var(--primary)" }}>
              Fewer things,<br />finer things.
            </h2>
            <p className="mt-6 text-[var(--text-muted)] leading-relaxed">
              We work with small ateliers in Portugal, Japan, and Italy. Every object is built to soften with use — leather that darkens, ceramic that develops a patina, wool that becomes a second skin.
            </p>
            <Link to="/shop" className="mt-8 link-underline text-sm w-fit" data-testid="story-shop-link">Browse the full boutique →</Link>
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16 pb-24">
        <div className="flex items-end justify-between mb-12">
          <div>
            <div className="label-eyebrow mb-3">Featured</div>
            <h2 className="font-serif text-4xl md:text-5xl tracking-tight" style={{ color: "var(--primary)" }}>The current collection</h2>
          </div>
          <Link to="/shop" className="link-underline text-sm hidden md:block" data-testid="featured-all-link">View all →</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
          {featured.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      </section>

      {/* AI CURATION CTA */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16 pb-24">
        <div className="relative overflow-hidden grain" style={{ background: "var(--primary)" }}>
          <div className="px-8 md:px-16 py-20 md:py-28 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-7">
              <div className="label-eyebrow mb-4" style={{ color: "#D4C5A9" }}>Powered by AI</div>
              <h2 className="font-serif text-4xl md:text-6xl tracking-tight leading-[1.05] text-white">
                Tell us about<br />your companion.
              </h2>
              <p className="mt-6 text-white/75 max-w-lg leading-relaxed">
                A 30-second guided ritual — and our concierge will curate three objects matched to your pet's nature.
              </p>
            </div>
            <div className="md:col-span-5 flex justify-start md:justify-end">
              <button onClick={() => setRecoOpen(true)} className="btn-accent px-8 py-4 text-sm tracking-wider uppercase flex items-center gap-2" data-testid="curation-cta-btn">
                Begin curation <Sparkles size={16} />
              </button>
            </div>
          </div>
        </div>
      </section>

      <Recommender open={recoOpen} onClose={() => setRecoOpen(false)} />
    </div>
  );
}
