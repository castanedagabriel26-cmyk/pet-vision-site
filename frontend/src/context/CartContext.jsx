import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem("pawthos_cart");
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("pawthos_cart", JSON.stringify(items));
  }, [items]);

  const addItem = (product, options = {}) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product_id === product.id && i.color === (options.color || ""));
      if (existing) {
        return prev.map((i) =>
          i === existing ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          product_id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          color: options.color || product.colors?.[0] || "",
          quantity: 1,
        },
      ];
    });
    setIsOpen(true);
  };

  const updateQuantity = (idx, qty) => {
    setItems((prev) => prev.map((i, k) => (k === idx ? { ...i, quantity: Math.max(1, qty) } : i)));
  };

  const removeItem = (idx) => setItems((prev) => prev.filter((_, k) => k !== idx));
  const clearCart = () => setItems([]);

  const total = useMemo(
    () => items.reduce((s, i) => s + i.price * i.quantity, 0),
    [items]
  );
  const count = useMemo(
    () => items.reduce((s, i) => s + i.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{ items, total, count, addItem, updateQuantity, removeItem, clearCart, isOpen, setIsOpen }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
