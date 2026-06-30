import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="mt-32 border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16 py-20 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5">
          <h3 className="font-serif text-4xl md:text-5xl leading-none tracking-tight" style={{ color: "var(--primary)" }}>
            Made with quiet<br />devotion.
          </h3>
          <p className="mt-6 text-sm text-[var(--text-muted)] max-w-md">
            HappyTail Co. curates heirloom-grade objects for the animals we share our lives with. Sustainable materials, hand-finished, and slow-made.
          </p>
        </div>

        <div className="md:col-span-3">
          <div className="label-eyebrow mb-4">Shop</div>
          <ul className="space-y-3 text-sm">
            <li><Link to="/shop?category=toys" className="link-underline">Play</Link></li>
            <li><Link to="/shop?category=beds" className="link-underline">Rest</Link></li>
            <li><Link to="/shop?category=accessories" className="link-underline">Accessories</Link></li>
            <li><Link to="/shop?category=grooming" className="link-underline">Grooming</Link></li>
            <li><Link to="/shop?category=luxury" className="link-underline">Luxury</Link></li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <div className="label-eyebrow mb-4">Newsletter</div>
          <p className="text-sm text-[var(--text-muted)] mb-4">Quarterly letters on craft, care, and new arrivals.</p>
          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex items-end gap-3"
            data-testid="footer-newsletter"
          >
            <input className="flat" placeholder="you@elsewhere.com" data-testid="footer-newsletter-input" />
            <button className="btn-primary px-5 py-3 text-sm" data-testid="footer-newsletter-submit">Subscribe</button>
          </form>
        </div>
      </div>
      <div className="border-t border-[var(--border)] py-6 text-center text-xs text-[var(--text-muted)]">
        © {new Date().getFullYear()} HappyTail Co. Boutique. All rights reserved.
      </div>
    </footer>
  );
}
