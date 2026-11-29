import Link from 'next/link';
import { notFound } from 'next/navigation';
import ShopBrowser from '@/components/ShopBrowser';
import { getProducts } from '@/lib/db';
import { categories, getCategory } from '@/lib/products';

export const revalidate = 60;

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();
  const products = await getProducts();

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="crumb"><Link href="/products">All products</Link> / {category.name}</p>
          <h1>{category.name}</h1>
          <p className="lead">{category.blurb}</p>
        </div>
      </section>
      <section className="sec tight">
        <div className="wrap">
          <ShopBrowser products={products} initialCategory={category.slug} />
        </div>
      </section>
    </>
  );
}
