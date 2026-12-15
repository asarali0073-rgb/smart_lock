import Link from 'next/link';
import { Check } from 'lucide-react';
import ProductImage from '@/components/ProductImage';
import { aed, getCategory, hasDiscount } from '@/lib/products';
import type { Product } from '@/lib/products';
import AddToCart from '@/components/AddToCart';

export default function ProductCard({ product }: { product: Product }) {
  const category = getCategory(product.categorySlug);

  return (
    <article className="pcard">
      <Link href={`/products/${product.id}`} className="pcard-media" aria-label={`View ${product.name}`}>
        {product.tag && <span className="pcard-tag">{product.tag}</span>}
        <ProductImage src={product.image} alt={product.name} sizes="(max-width: 700px) 90vw, (max-width: 1100px) 44vw, 25vw" />
      </Link>
      <div className="pcard-body">
        <p className="pcard-cat">{category?.name}</p>
        <h3 className="pcard-name">
          <Link href={`/products/${product.id}`}>{product.name}</Link>
        </h3>
        <ul className="pcard-specs">
          {product.features.slice(0, 3).map((feature) => (
            <li key={feature}><Check size={14} aria-hidden="true" />{feature}</li>
          ))}
        </ul>
        <div className="pcard-price">
          <strong>{aed(product.price)}</strong>
          {hasDiscount(product) && <><del>{aed(product.oldPrice!)}</del><span>Save {aed(product.oldPrice! - product.price)}</span></>}
        </div>
        <div className="pcard-actions">
          <Link href={`/products/${product.id}`} className="pbtn pbtn-line">View details</Link>
          <AddToCart product={product} />
        </div>
      </div>
    </article>
  );
}
