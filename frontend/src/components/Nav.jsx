import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ShoppingBag, Search, Menu, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import CartDrawer from "@/components/CartDrawer";

const links = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Boutique" },
  { to: "/shop?category=luxury", label: "Luxury" },
  { to: "/shop?category=toys", label: "Play" },
  { to: "/shop?category=beds", label: "Rest" },
];

export default function Nav() {
  const { count, setIsOpen } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="glass fixed top-0 left-0 right-0 z-40">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16 h-[72px] flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2" data-testid="nav-logo">
            <span className="font-serif text-2xl tracking-tight" style={{ color: "var(--primary)" }}>HappyTail Co.</span>
            <span className="label-eyebrow hidden sm:block">Premium Pet Boutique</span>
          </Link>

          <nav className="hidden md:flex items-center gap-10">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `link-underline text-sm tracking-wide ${isActive ? "text-[var(--primary)]" : "text-[var(--text-main)]"}`
                }
                data-testid={`nav-link-${l.label.toLowerCase()}`}
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3 md:gap-5">
            <button
              aria-label="Search"
              className="hidden md:flex h-10 w-10 items-center justify-center rounded-full hover:bg-[var(--surface)] transition"
              data-testid="nav-search-btn"
            >
              <Search size={18} />
            </button>
            <button
              onClick={() => setIsOpen(true)}
              className="relative h-10 px-3 flex items-center gap-2 rounded-full hover:bg-[var(--surface)] transition"
              data-testid="nav-cart-btn"
            >
              <ShoppingBag size={18} />
              <span className="text-sm">Cart</span>
              {count > 0 && (
                <span
                  className="absolute -top-1 -right-1 h-5 w-5 rounded-full text-[10px] flex items-center justify-center btn-accent"
                  data-testid="nav-cart-count"
                >
                  {count}
                </span>
              )}
            </button>
            <button
              className="md:hidden h-10 w-10 flex items-center justify-center"
              onClick={() => setMobileOpen((v) => !v)}
              data-testid="nav-mobile-toggle"
              aria-label="Menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {mobileOpen && (
          <div className="md:hidden border-t border-[var(--border)] bg-[var(--bg)]">
            <div className="px-6 py-6 flex flex-col gap-4">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  onClick={() => setMobileOpen(false)}
                  className="text-base"
                  data-testid={`nav-mobile-${l.label.toLowerCase()}`}
                >
                  {l.label}
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </header>
      <div className="h-[72px]" />
      <CartDrawer />
    </>
  );
}
