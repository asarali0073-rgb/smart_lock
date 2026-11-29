import Link from 'next/link';
import { notFound } from 'next/navigation';
import ProductForm from '@/components/admin/ProductForm';
import { getAdminProduct } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getAdminProduct(id);
  if (!product) notFound();

  return (
    <>
      <div className="adm-head">
        <div><p className="adm-crumb"><Link href="/admin">Products</Link> / Edit</p><h1>{product.name}</h1></div>
      </div>
      <ProductForm product={product} />
    </>
  );
}
