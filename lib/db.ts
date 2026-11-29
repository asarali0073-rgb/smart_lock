import { cache } from 'react';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { emptyAccess, seedProducts } from '@/lib/products';
import type { Product } from '@/lib/products';

export const IMAGE_BUCKET = 'product-images';

export function isDbConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

let client: SupabaseClient | null = null;
export function db(): SupabaseClient {
  if (!isDbConfigured()) throw new Error('Database is not configured');
  client ??= createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

type Row = {
  id: string;
  name: string;
  category_slug: string;
  price: number | string;
  old_price: number | string | null;
  tag: string | null;
  image: string | null;
  description: string | null;
  features: string[] | null;
  access: Partial<Record<keyof ReturnType<typeof emptyAccess>, boolean>> | null;
  published: boolean;
};

function fromRow(r: Row): Product {
  return {
    id: r.id,
    name: r.name,
    categorySlug: r.category_slug,
    price: Number(r.price),
    oldPrice: r.old_price === null ? null : Number(r.old_price),
    tag: r.tag ?? '',
    image: r.image ?? '',
    description: r.description ?? '',
    features: r.features ?? [],
    access: { ...emptyAccess(), ...(r.access ?? {}) },
  };
}

// Public storefront: published products only, newest first.
export const getProducts = cache(async (): Promise<Product[]> => {
  if (!isDbConfigured()) return seedProducts;
  const { data, error } = await db().from('products').select('*').eq('published', true).order('created_at', { ascending: false });
  if (error) {
    console.error('getProducts failed:', error.message);
    return [];
  }
  return (data as Row[]).map(fromRow);
});

export const getProduct = cache(async (id: string): Promise<Product | null> => {
  const all = await getProducts();
  return all.find((p) => p.id === id) ?? null;
});

// Admin: everything, including drafts.
export type AdminProduct = Product & { published: boolean };

export async function getAdminProducts(): Promise<AdminProduct[]> {
  if (!isDbConfigured()) return [];
  const { data, error } = await db().from('products').select('*').order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data as Row[]).map((r) => ({ ...fromRow(r), published: r.published }));
}

export async function getAdminProduct(id: string): Promise<AdminProduct | null> {
  if (!isDbConfigured()) return null;
  const { data, error } = await db().from('products').select('*').eq('id', id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? { ...fromRow(data as Row), published: (data as Row).published } : null;
}
