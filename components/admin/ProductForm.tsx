'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { saveProduct } from '@/app/admin/actions';
import { accessLabels, categories } from '@/lib/products';
import type { AccessMethod, Product } from '@/lib/products';

type Props = { product?: Product & { published: boolean } };

export default function ProductForm({ product }: Props) {
  const [state, action, pending] = useActionState(saveProduct, undefined);
  const [preview, setPreview] = useState<string | null>(null);
  const shown = preview ?? product?.image ?? '';

  return (
    <form action={action} className="adm-form adm-product-form">
      {product && <input type="hidden" name="id" value={product.id} />}

      <section className="adm-card">
        <h2>Details</h2>
        <label>Product name *<input name="name" required defaultValue={product?.name} placeholder="SecureLux S2 Fingerprint Lock" /></label>
        <label>
          Category *
          <select name="categorySlug" required defaultValue={product?.categorySlug ?? ''}>
            <option value="" disabled>Choose a category</option>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </label>
        <div className="adm-two">
          <label>Price (AED) *<input name="price" type="number" min="0" step="1" required defaultValue={product?.price} /></label>
          <label>Old price (optional)<input name="oldPrice" type="number" min="0" step="1" defaultValue={product?.oldPrice ?? ''} /></label>
        </div>
        <label>Badge (optional)<input name="tag" defaultValue={product?.tag} placeholder="New, Best seller, 20% off…" maxLength={24} /></label>
        <label>Description<textarea name="description" rows={4} defaultValue={product?.description} /></label>
        <label>Features <small>one per line</small><textarea name="features" rows={5} defaultValue={product?.features.join('\n')} placeholder={'Fingerprint unlock\nPIN code access'} /></label>
      </section>

      <section className="adm-card">
        <h2>Photo</h2>
        <div className="adm-photo">
          <div className="adm-photo-box">
            {shown ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={shown} alt="Product preview" /> : <span>No photo yet</span>}
          </div>
          <div className="adm-photo-fields">
            <label>
              Upload photo <small>JPG, PNG, WebP · max 5 MB</small>
              <input
                name="imageFile"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  setPreview(f ? URL.createObjectURL(f) : null);
                }}
              />
            </label>
            <label>Or paste an image link<input name="imageUrl" type="url" defaultValue={product?.image} placeholder="https://…" /></label>
            <p className="adm-hint">A new upload replaces the link above.</p>
          </div>
        </div>
      </section>

      <section className="adm-card">
        <h2>How it opens</h2>
        <div className="adm-checks">
          {(Object.keys(accessLabels) as AccessMethod[]).map((k) => (
            <label key={k} className="adm-check"><input type="checkbox" name={`access_${k}`} defaultChecked={product?.access[k]} /> {accessLabels[k]}</label>
          ))}
        </div>
      </section>

      <section className="adm-card">
        <label className="adm-check"><input type="checkbox" name="published" defaultChecked={product?.published ?? true} /> Show this product on the website</label>
      </section>

      {state?.error && <p className="adm-error" role="alert">{state.error}</p>}
      <div className="adm-submit">
        <Link href="/admin" className="adm-ghost">Cancel</Link>
        <button type="submit" className="adm-btn" disabled={pending}>{pending ? 'Saving…' : product ? 'Save changes' : 'Add product'}</button>
      </div>
    </form>
  );
}
