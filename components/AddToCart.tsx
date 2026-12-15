'use client';

import { useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { useCart } from '@/components/CartContext';
import type { Product } from '@/lib/products';

export default function AddToCart({
  product,
  className = 'pbtn pbtn-gold',
  label = 'Add to cart',
}: {
  product: Pick<Product, 'id' | 'name' | 'price' | 'image'>;
  className?: string;
  label?: string;
}) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  function handleClick() {
    addToCart({ id: product.id, name: product.name, price: product.price, image: product.image });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }

  return (
    <button type="button" className={className} onClick={handleClick} aria-live="polite">
      {added ? <Check size={16} aria-hidden="true" /> : <ShoppingBag size={16} aria-hidden="true" />}
      {added ? 'Added' : label}
    </button>
  );
}
