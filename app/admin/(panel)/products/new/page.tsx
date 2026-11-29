import Link from 'next/link';
import ProductForm from '@/components/admin/ProductForm';

export default function NewProduct() {
  return (
    <>
      <div className="adm-head">
        <div><p className="adm-crumb"><Link href="/admin">Products</Link> / New</p><h1>Add product</h1></div>
      </div>
      <ProductForm />
    </>
  );
}
