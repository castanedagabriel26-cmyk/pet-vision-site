import { X, Trash2, Plus, Minus } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useNavigate } from "react-router-dom";

export default function CartDrawer() {
  const { items, total, isOpen, setIsOpen, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/30 z-40 transition-opacity ${isOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={() => setIsOpen(false)}
      />
      <aside
        className={`fixed top-0 right-0 h-full w-full sm:w-[440px] bg-[var(--bg)] z-50 shadow-2xl transition-transform duration-500 flex flex-col ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
        data-testid="cart-drawer"
      >
        <div className="flex items-center justify-between p-6 border-b border-[var(--border)]">
          <h2 className="font-serif text-2xl">Your basket</h2>
          <button onClick={() => setIsOpen(false)} data-testid="cart-close-btn" className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-[var(--surface)]">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <p className="font-serif text-2xl mb-2">Empty for now</p>
              <p className="text-sm text-[var(--text-muted)]">Browse the boutique to begin.</p>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {items.map((item, idx) => (
                <li key={idx} className="py-5 flex gap-4" data-testid={`cart-item-${item.product_id}`}>
                  <div className="w-20 h-24 flex-shrink-0 overflow-hidden" style={{ background: "var(--surface)" }}>
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between gap-2">
                      <h4 className="font-serif text-lg leading-tight">{item.name}</h4>
                      <span className="font-serif">${item.price}</span>
                    </div>
                    {item.color && (
                      <div className="flex items-center gap-2 mt-1 text-xs text-[var(--text-muted)]">
                        <span className="h-3 w-3 rounded-full border border-[var(--border)]" style={{ background: item.color }} />
                        <span>{item.color}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-[var(--border)]">
                        <button onClick={() => updateQuantity(idx, item.quantity - 1)} className="h-8 w-8 flex items-center justify-center" data-testid={`cart-decrease-${idx}`}><Minus size={12} /></button>
                        <span className="px-3 text-sm" data-testid={`cart-qty-${idx}`}>{item.quantity}</span>
                        <button onClick={() => updateQuantity(idx, item.quantity + 1)} className="h-8 w-8 flex items-center justify-center" data-testid={`cart-increase-${idx}`}><Plus size={12} /></button>
                      </div>
                      <button onClick={() => removeItem(idx)} className="text-[var(--text-muted)] hover:text-[var(--accent)] transition" data-testid={`cart-remove-${idx}`}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="p-6 border-t border-[var(--border)] space-y-4">
          <div className="flex items-center justify-between">
            <span className="label-eyebrow">Subtotal</span>
            <span className="font-serif text-2xl" data-testid="cart-subtotal">${total.toFixed(2)}</span>
          </div>
          <button
            disabled={items.length === 0}
            onClick={() => { setIsOpen(false); navigate("/checkout"); }}
            className="w-full btn-primary py-4 text-sm tracking-wider uppercase disabled:opacity-40 disabled:cursor-not-allowed"
            data-testid="cart-checkout-btn"
          >
            Proceed to checkout
          </button>
        </div>
      </aside>
    </>
  );
}
