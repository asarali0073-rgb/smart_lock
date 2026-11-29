import Link from 'next/link';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { deleteProduct } from '@/app/admin/actions';
import ProductImage from '@/components/ProductImage';
import { getAdminProducts, isDbConfigured } from '@/lib/db';
import { aed, getCategory } from '@/lib/products';

export const dynamic = 'force-dynamic';

export default async function AdminHome() {
  const configured = isDbConfigured();
  const items = configured ? await getAdminProducts() : [];

  return (
    <>
      <div className="adm-head">
        <div>
          <h1>Products</h1>
          <p>{configured ? `${items.length} in your catalogue` : 'Database not connected yet'}</p>
        </div>
        {configured && <Link href="/admin/products/new" className="adm-btn"><Plus size={16} aria-hidden="true" /> Add product</Link>}
      </div>

      {!configured && (
        <div className="adm-note">
          <b>Connect the database to start adding products.</b>
          <p>Create a Supabase project, run <code>supabase-schema.sql</code> in its SQL Editor, then copy <code>.env.example</code> to <code>.env.local</code> and fill in the keys. Restart <code>npm run dev</code>.</p>
        </div>
      )}

      {configured && items.length === 0 && (
        <div className="adm-empty">No products yet. Add your first lock.</div>
      )}

      <ul className="adm-list">
        {items.map((p) => (
          <li key={p.id} className="adm-row">
            <span className="adm-thumb"><ProductImage src={p.image} alt="" sizes="72px" /></span>
            <span className="adm-info">
              <b>{p.name}</b>
              <small>{getCategory(p.categorySlug)?.name ?? p.categorySlug}</small>
            </span>
            <span className="adm-price">{aed(p.price)}</span>
            <span className={p.published ? 'adm-chip on' : 'adm-chip'}>{p.published ? 'Live' : 'Hidden'}</span>
            <span className="adm-actions">
              <Link href={`/admin/products/${p.id}`} className="adm-ghost" aria-label={`Edit ${p.name}`}><Pencil size={15} aria-hidden="true" /> Edit</Link>
              <form action={deleteProduct}>
                <input type="hidden" name="id" value={p.id} />
                <button type="submit" className="adm-ghost danger" aria-label={`Delete ${p.name}`}><Trash2 size={15} aria-hidden="true" /></button>
              </form>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
