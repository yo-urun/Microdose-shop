import { X, ShoppingBag, Plus, Minus, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

type Card = {
  id: number;
  shortTitle: string;
  price: number;
  unit: string;
};

type ThemeColors = {
  bg: string;
  bgCard: string;
  bgCardHover: string;
  bgMechanism: string;
  border: string;
  headline: string;
  cardText: string;
  mechanismLabel: string;
  mechanismText: string;
  accent: string;
  symptomText: string;
  toggleBg: string;
  toggleBorder: string;
  toggleIcon: string;
  overlayBg: string;
};

type CartItem = Card & { qty: number };

type Props = {
  open: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  allProducts: Card[];
  onAdd: (product: Card) => void;
  onIncrement: (id: number) => void;
  onDecrement: (id: number) => void;
  onRemove: (id: number) => void;
  onCheckout: () => void;
  t: ThemeColors;
};

export function CartDrawer({
  open,
  onClose,
  cartItems,
  allProducts,
  onAdd,
  onIncrement,
  onDecrement,
  onRemove,
  onCheckout,
  t,
}: Props) {
  const cartIds = new Set(cartItems.map((i) => i.id));
  const suggestions = allProducts.filter((p) => !cartIds.has(p.id));
  const total = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Overlay */}
          <motion.div
            key="cart-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-40"
            style={{ background: t.overlayBg, backdropFilter: "blur(4px)" }}
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            key="cart-drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="fixed right-0 top-0 bottom-0 z-50 flex flex-col w-full max-w-sm shadow-2xl"
            style={{ background: t.bg, borderLeft: `1px solid ${t.border}` }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-6 py-5"
              style={{ borderBottom: `1px solid ${t.border}` }}
            >
              <div className="flex items-center gap-3">
                <ShoppingBag size={16} style={{ color: t.accent }} />
                <span
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontWeight: 400,
                    fontSize: "1.25rem",
                    color: t.headline,
                  }}
                >
                  Корзина
                </span>
                {cartItems.length > 0 && (
                  <span
                    className="flex items-center justify-center w-5 h-5 rounded-full text-[10px]"
                    style={{
                      background: t.accent,
                      color: "#fff",
                      fontFamily: "'Inter', sans-serif",
                      fontWeight: 500,
                    }}
                  >
                    {cartItems.reduce((s, i) => s + i.qty, 0)}
                  </span>
                )}
              </div>
              <button
                onClick={onClose}
                className="cursor-pointer transition-opacity hover:opacity-60"
                style={{ color: t.mechanismLabel }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto">
              {/* Cart items */}
              {cartItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 px-6 gap-3">
                  <ShoppingBag size={32} style={{ color: t.border }} />
                  <p
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontWeight: 300,
                      fontSize: "0.875rem",
                      color: t.mechanismLabel,
                    }}
                  >
                    Корзина пуста
                  </p>
                </div>
              ) : (
                <div className="px-6 py-5 flex flex-col gap-3">
                  <AnimatePresence initial={false}>
                    {cartItems.map((item) => (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22 }}
                        className="flex items-center gap-4 py-4"
                        style={{ borderBottom: `1px solid ${t.border}` }}
                      >
                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <p
                            className="truncate"
                            style={{
                              fontFamily: "'Cormorant Garamond', serif",
                              fontWeight: 400,
                              fontSize: "1rem",
                              color: t.headline,
                              lineHeight: 1.3,
                            }}
                          >
                            {item.shortTitle}
                          </p>
                          <p
                            className="mt-1"
                            style={{
                              fontFamily: "'Inter', sans-serif",
                              fontWeight: 300,
                              fontSize: "0.75rem",
                              color: t.mechanismLabel,
                            }}
                          >
                            {item.unit}
                          </p>
                        </div>

                        {/* Qty controls */}
                        <div
                          className="flex items-center gap-2 shrink-0"
                          style={{ border: `1px solid ${t.border}`, borderRadius: 2 }}
                        >
                          <button
                            onClick={() => onDecrement(item.id)}
                            className="px-2 py-1 cursor-pointer transition-opacity hover:opacity-60"
                            style={{ color: t.mechanismLabel }}
                          >
                            <Minus size={12} />
                          </button>
                          <span
                            className="w-5 text-center"
                            style={{
                              fontFamily: "'Inter', sans-serif",
                              fontWeight: 400,
                              fontSize: "0.85rem",
                              color: t.headline,
                            }}
                          >
                            {item.qty}
                          </span>
                          <button
                            onClick={() => onIncrement(item.id)}
                            className="px-2 py-1 cursor-pointer transition-opacity hover:opacity-60"
                            style={{ color: t.mechanismLabel }}
                          >
                            <Plus size={12} />
                          </button>
                        </div>

                        {/* Price */}
                        <span
                          className="shrink-0 w-16 text-right"
                          style={{
                            fontFamily: "'Inter', sans-serif",
                            fontWeight: 400,
                            fontSize: "0.875rem",
                            color: t.headline,
                          }}
                        >
                          {(item.price * item.qty).toLocaleString("ru")} ₽
                        </span>

                        {/* Remove */}
                        <button
                          onClick={() => onRemove(item.id)}
                          className="shrink-0 cursor-pointer transition-opacity hover:opacity-60"
                          style={{ color: t.mechanismLabel }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}

              {/* Suggestions */}
              {suggestions.length > 0 && (
                <div className="px-6 pb-6">
                  <p
                    className="mb-4 tracking-[0.2em] uppercase text-[10px]"
                    style={{ fontFamily: "'Inter', sans-serif", color: t.mechanismLabel }}
                  >
                    {cartItems.length > 0 ? "Добавить к заказу" : "Выберите комплекс"}
                  </p>
                  <div className="flex flex-col gap-2">
                    {suggestions.map((product) => (
                      <motion.button
                        key={product.id}
                        layout
                        onClick={() => onAdd(product)}
                        className="flex items-center justify-between w-full px-4 py-3 text-left cursor-pointer group transition-colors duration-200"
                        style={{
                          background: t.bgCard,
                          border: `1px solid ${t.border}`,
                          borderRadius: 2,
                        }}
                        onMouseEnter={(e) => {
                          (e.currentTarget as HTMLElement).style.borderColor = t.accent;
                        }}
                        onMouseLeave={(e) => {
                          (e.currentTarget as HTMLElement).style.borderColor = t.border;
                        }}
                      >
                        <div className="flex-1 min-w-0 text-left">
                          <p
                            style={{
                              fontFamily: "'Cormorant Garamond', serif",
                              fontWeight: 400,
                              fontSize: "0.95rem",
                              color: t.cardText,
                              lineHeight: 1.35,
                            }}
                          >
                            {product.shortTitle}
                          </p>
                          <p
                            className="mt-0.5"
                            style={{
                              fontFamily: "'Inter', sans-serif",
                              fontWeight: 300,
                              fontSize: "0.72rem",
                              color: t.mechanismLabel,
                            }}
                          >
                            {product.price.toLocaleString("ru")} ₽ · {product.unit}
                          </p>
                        </div>
                        <span
                          className="shrink-0 ml-3 flex items-center justify-center w-6 h-6 rounded-full transition-colors duration-200"
                          style={{ background: t.border, color: t.accent }}
                        >
                          <Plus size={12} />
                        </span>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            {cartItems.length > 0 && (
              <div
                className="px-6 py-5 flex flex-col gap-4"
                style={{ borderTop: `1px solid ${t.border}` }}
              >
                <div className="flex items-center justify-between">
                  <span
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontWeight: 300,
                      fontSize: "0.875rem",
                      color: t.mechanismLabel,
                    }}
                  >
                    Итого
                  </span>
                  <span
                    style={{
                      fontFamily: "'Cormorant Garamond', serif",
                      fontWeight: 400,
                      fontSize: "1.35rem",
                      color: t.headline,
                    }}
                  >
                    {total.toLocaleString("ru")} ₽
                  </span>
                </div>
                <button
                  onClick={onCheckout}
                  className="w-full py-3.5 transition-opacity hover:opacity-80 cursor-pointer"
                  style={{
                    background: t.accent,
                    borderRadius: 2,
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 400,
                    fontSize: "0.875rem",
                    letterSpacing: "0.08em",
                    color: "#fff",
                  }}
                >
                  Оформить заказ
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
