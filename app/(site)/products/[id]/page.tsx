import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check, MessageCircle, Truck, ShieldCheck } from 'lucide-react';
import AddToCart from '@/components/AddToCart';
import ProductCard from '@/components/ProductCard';
import ProductImage from '@/components/ProductImage';
import { getProduct, getProducts } from '@/lib/db';
import { aed, getCategory, hasDiscount } from '@/lib/products';
import { whatsappLink } from '@/lib/site';

export const revalidate = 60;

export async function generateStaticParams() {
  return (await getProducts()).map((product) => ({ id: product.id }));
}

export default async function ProductDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  const category = getCategory(product.categorySlug);
  const related = (await getProducts()).filter((p) => p.id !== product.id).slice(0, 3);

  return (
    <>
      <section className="pd">
        <div className="wrap pd-inner">
          <div className="pd-image">
            <ProductImage src={product.image} alt={product.name} priority sizes="(max-width: 900px) 100vw, 50vw" />
          </div>
          <div className="pd-copy">
            <p className="crumb">
              <Link href="/products">Products</Link> / <Link href={`/category/${product.categorySlug}`}>{category?.name}</Link>
            </p>
            <h1>{product.name}</h1>
            <div className="pd-price">
              <strong>{aed(product.price)}</strong>
              {hasDiscount(product) && <><del>{aed(product.oldPrice!)}</del><span>Save {aed(product.oldPrice! - product.price)}</span></>}
            </div>
            <p className="lead dark">{product.description}</p>
            <ul className="pd-features">
              {product.features.map((feature) => (
                <li key={feature}><Check size={17} aria-hidden="true" />{feature}</li>
              ))}
            </ul>
            <div className="pd-actions">
              <AddToCart product={product} className="pbtn pbtn-gold" />
              <a
                className="pbtn pbtn-line"
                href={whatsappLink(`Hello, I want to ask about the ${product.name}.`)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={16} aria-hidden="true" /> Ask on WhatsApp
              </a>
            </div>
            <div className="pd-assurance">
              <span><ShieldCheck size={16} aria-hidden="true" /> Warranty included</span>
              <span><Truck size={16} aria-hidden="true" /> Delivery options available</span>
            </div>
          </div>
        </div>
      </section>

      <section className="sec sec-tint">
        <div className="wrap">
          <div className="sec-head"><h2>You may also like</h2></div>
          <div className="product-grid three">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>
    </>
  );
}
