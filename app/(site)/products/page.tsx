import Link from 'next/link';
import ShopBrowser from '@/components/ShopBrowser';
import ProductImage from '@/components/ProductImage';
import { getProducts } from '@/lib/db';
import { categories, productsIn } from '@/lib/products';

export const revalidate = 60;

export const metadata = { title: 'Smart Door Locks in Dubai: Shop All | SecureLux' };

export default async function Products() {
  const products = await getProducts();
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="crumb">The collection</p>
          <h1>Every smart lock, one trusted shop</h1>
          <p className="lead">Fingerprint, keypad and Wi-Fi locks with warranty. Pick a category or use the filters to narrow the range.</p>
        </div>
      </section>

      <section className="sec tight">
        <div className="wrap">
          <div className="category-grid">
            {categories.map((c) => {
              const items = productsIn(products, c.slug);
              return (
                <Link key={c.slug} href={`/category/${c.slug}`} className="category-tile">
                  <span className="category-img"><ProductImage src={items[0]?.image ?? ''} alt="" sizes="120px" /></span>
                  <span className="category-text">
                    <b>{c.name}</b>
                    <small>{c.blurb}</small>
                    <em>{items.length} {items.length === 1 ? 'product' : 'products'}</em>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="sec tight no-top">
        <div className="wrap">
          <h2 className="shop-title">All products</h2>
          <ShopBrowser products={products} />
        </div>
      </section>
    </>
  );
}
