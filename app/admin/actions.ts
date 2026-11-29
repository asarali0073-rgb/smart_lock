'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { ADMIN_COOKIE, SESSION_SECONDS, createSessionToken, safeEqual, verifySessionToken } from '@/lib/auth';
import { IMAGE_BUCKET, db, isDbConfigured } from '@/lib/db';
import { categories } from '@/lib/products';
import type { AccessMethod } from '@/lib/products';

export type FormState = { error?: string } | undefined;

async function requireAdmin() {
  const store = await cookies();
  if (!(await verifySessionToken(store.get(ADMIN_COOKIE)?.value))) redirect('/admin/login');
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get('password') ?? '');
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || !process.env.ADMIN_SESSION_SECRET) {
    return { error: 'ADMIN_PASSWORD and ADMIN_SESSION_SECRET are not set in the environment.' };
  }
  if (!safeEqual(password, expected)) {
    await new Promise((r) => setTimeout(r, 900)); // slow down guessing
    return { error: 'Incorrect password.' };
  }
  const store = await cookies();
  store.set(ADMIN_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_SECONDS,
  });
  redirect('/admin');
}

export async function logout() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
  redirect('/admin/login');
}

const ACCESS_KEYS: AccessMethod[] = ['fingerprint', 'pin', 'rfid', 'app', 'key'];
const IMAGE_TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif' };

function slugify(text: string) {
  return text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 40) || 'product';
}

export async function saveProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  if (!isDbConfigured()) return { error: 'Database is not connected yet. Add the Supabase keys to .env.local first.' };

  const get = (key: string) => String(formData.get(key) ?? '').trim();
  const existingId = get('id');
  const name = get('name');
  const categorySlug = get('categorySlug');
  const price = Number(get('price'));
  const oldPriceRaw = get('oldPrice');
  const oldPrice = oldPriceRaw === '' ? null : Number(oldPriceRaw);

  if (name.length < 3) return { error: 'Please enter a product name.' };
  if (!categories.some((c) => c.slug === categorySlug)) return { error: 'Please choose a category.' };
  if (!Number.isFinite(price) || price < 0) return { error: 'Please enter a valid price.' };
  if (oldPrice !== null && (!Number.isFinite(oldPrice) || oldPrice < 0)) return { error: 'Old price is not a valid number.' };

  const features = get('features').split('\n').map((f) => f.trim()).filter(Boolean).slice(0, 12);
  const access = Object.fromEntries(ACCESS_KEYS.map((k) => [k, formData.get(`access_${k}`) === 'on']));
  const id = existingId || `${slugify(name)}-${Math.random().toString(36).slice(2, 6)}`;

  // Image: new upload wins, otherwise a pasted URL, otherwise keep what was there.
  let image = get('imageUrl');
  const file = formData.get('imageFile');
  if (file instanceof File && file.size > 0) {
    const ext = IMAGE_TYPES[file.type];
    if (!ext) return { error: 'Image must be JPG, PNG, WebP or AVIF.' };
    if (file.size > 5 * 1024 * 1024) return { error: 'Image is larger than 5 MB.' };
    const path = `${id}-${Date.now()}.${ext}`;
    const { error: uploadError } = await db().storage.from(IMAGE_BUCKET).upload(path, Buffer.from(await file.arrayBuffer()), {
      contentType: file.type,
      cacheControl: '31536000',
    });
    if (uploadError) return { error: `Image upload failed: ${uploadError.message}` };
    image = db().storage.from(IMAGE_BUCKET).getPublicUrl(path).data.publicUrl;
  }
  if (image && !/^https:\/\//.test(image)) return { error: 'Image link must start with https://' };

  const { error } = await db().from('products').upsert({
    id,
    name,
    category_slug: categorySlug,
    price,
    old_price: oldPrice,
    tag: get('tag'),
    image,
    description: get('description'),
    features,
    access,
    published: formData.get('published') === 'on',
  });
  if (error) return { error: `Could not save: ${error.message}` };

  revalidatePath('/', 'layout');
  redirect('/admin');
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') ?? '');
  if (!id || !isDbConfigured()) return;
  await db().from('products').delete().eq('id', id);
  revalidatePath('/', 'layout');
  redirect('/admin');
}
