'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X, MessageCircle } from 'lucide-react';
import { useCart } from '@/components/CartContext';
import { aed } from '@/lib/products';
import { site, whatsappLink } from '@/lib/site';

export default function CartDrawer() {
  const { items, itemCount, subtotal, isOpen, closeCart, removeFromCart, setQty } = useCart();
  const reduceMotion = useReducedMotion();

  // Close on Escape and lock background scroll while the drawer is open.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [isOpen, closeCart]);

  function checkoutMessage() {
    const lines = items.map((row) => `• ${row.qty} × ${row.name} — ${aed(row.price * row.qty)}`);
    return [
      `Hello ${site.name}, I would like to order:`,
      ...lines,
      '',
      `Subtotal: ${aed(subtotal)}`,
      'Please confirm availability and delivery.',
    ].join('\n');
  }

  const panelTransition = reduceMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 320, damping: 36 };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="cart-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <div className="cart-scrim" onClick={closeCart} aria-hidden="true" />
          <motion.aside
            className="cart-panel"
            initial={reduceMotion ? { opacity: 0 } : { x: '100%' }}
            animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { x: '100%' }}
            transition={panelTransition}
          >
            <header className="cart-head">
              <h2>
                <ShoppingBag size={18} aria-hidden="true" /> Your cart
                <span>{itemCount}</span>
              </h2>
              <button type="button" className="icon-btn" onClick={closeCart} aria-label="Close cart">
                <X size={20} />
              </button>
            </header>

            {items.length === 0 ? (
              <div className="cart-empty">
                <ShoppingBag size={34} aria-hidden="true" />
                <h3>Your cart is empty</h3>
                <p>Add a smart lock to start your order.</p>
                <Link href="/products" className="pbtn pbtn-gold" onClick={closeCart}>
                  Browse smart locks
                </Link>
              </div>
            ) : (
              <>
                <ul className="cart-items">
                  <AnimatePresence initial={false}>
                    {items.map((row) => (
                      <motion.li
                        key={row.id}
                        className="cart-row"
                        layout={!reduceMotion}
                        initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                      >
                        <div className="cart-thumb">
                          {row.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={row.image} alt="" loading="lazy" />
                          ) : (
                            <ShoppingBag size={20} aria-hidden="true" />
                          )}
                        </div>
                        <div className="cart-info">
                          <Link href={`/products/${row.id}`} className="cart-name" onClick={closeCart}>
                            {row.name}
                          </Link>
                          <span className="cart-unit">{aed(row.price)}</span>
                          <div className="cart-controls">
                            <div className="qty">
                              <button type="button" onClick={() => setQty(row.id, row.qty - 1)} aria-label={`Decrease ${row.name}`}>
                                <Minus size={14} />
                              </button>
                              <span aria-live="polite">{row.qty}</span>
                              <button type="button" onClick={() => setQty(row.id, row.qty + 1)} aria-label={`Increase ${row.name}`}>
                                <Plus size={14} />
                              </button>
                            </div>
                            <button type="button" className="cart-remove" onClick={() => removeFromCart(row.id)} aria-label={`Remove ${row.name}`}>
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                        <strong className="cart-line-total">{aed(row.price * row.qty)}</strong>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>

                <footer className="cart-foot">
                  <div className="cart-subtotal">
                    <span>Subtotal</span>
                    <strong>{aed(subtotal)}</strong>
                  </div>
                  <p className="cart-note">Delivery and any fees are confirmed on WhatsApp.</p>
                  <a
                    className="pbtn pbtn-gold cart-checkout"
                    href={whatsappLink(checkoutMessage())}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle size={16} aria-hidden="true" /> Checkout on WhatsApp
                  </a>
                  <button type="button" className="pbtn pbtn-line" onClick={closeCart}>
                    Continue shopping
                  </button>
                </footer>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
