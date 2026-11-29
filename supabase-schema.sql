-- SecureLux: run this once in Supabase -> SQL Editor.

create table if not exists public.products (
  id            text primary key,
  name          text not null,
  category_slug text not null,
  price         numeric not null check (price >= 0),
  old_price     numeric,
  tag           text not null default '',
  image         text not null default '',
  description   text not null default '',
  features      text[] not null default '{}',
  access        jsonb not null default '{"fingerprint":false,"pin":false,"rfid":false,"app":false,"key":false}',
  published     boolean not null default true,
  created_at    timestamptz not null default now()
);

-- All reads/writes go through the Next.js server with the service-role key,
-- so the public (anon) key gets no access at all.
alter table public.products enable row level security;

-- Public bucket for product photos uploaded from /admin.
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- Optional starter products (same as the demo). Delete them later from /admin.
insert into public.products (id, name, category_slug, price, old_price, tag, image, description, features, access, created_at) values
('sl-01','SecureLux S1 Fingerprint Lock','fingerprint-locks',799,999,'Best seller','https://media.adeo.com/mkp/99f31afe1840a5d1affbbae98ea5addf/media.jpg?fit=bounds&format=jpg&height=1200&quality=85&width=1200','A refined smart lock with fingerprint recognition, PIN access, RFID cards and app-ready convenience. Designed for contemporary homes and premium apartments.',array['Fingerprint unlock','PIN code access','RFID card access','Mechanical key backup','Auto-lock convenience'],'{"fingerprint":true,"pin":true,"rfid":true,"app":true,"key":true}', now() - interval '4 minutes'),
('sl-02','SecureLux Vision Pro','camera-locks',899,1120,'20% off','https://images-na.ssl-images-amazon.com/images/I/61r2%2B9XEf1L.jpg','A connected entry experience with keypad and fingerprint access, created for customers who want a modern, convenient way to secure their space.',array['Fingerprint access','Touch keypad','Mobile app compatibility','RFID card access','Emergency key backup'],'{"fingerprint":true,"pin":true,"rfid":true,"app":true,"key":true}', now() - interval '3 minutes'),
('sl-03','SecureLux Wi-Fi Elite','wifi-locks',999,1199,'New','https://cdn.shopify.com/s/files/1/0526/4670/7372/files/smart-door-lock-xl-no-mortise-85mm-3347232.jpg?v=1755615684','A sleek keypad smart lock with a biometric handle, made for a clean architectural look and everyday keyless entry.',array['Fingerprint sensor','Digital keypad','Smart connectivity ready','Multiple access methods','Sleek black finish'],'{"fingerprint":true,"pin":true,"rfid":false,"app":true,"key":false}', now() - interval '2 minutes'),
('sl-04','SecureLux Classic Touch','fingerprint-locks',699,849,'Popular','https://image.made-in-china.com/2f0j00cmWhbjVCyLpd/Keypad-Fingerprint-Smart-Door-Lock.webp','Minimal design meets convenient keyless entry. A versatile option for homes, offices and apartments.',array['Touch keypad','Fingerprint access','PIN access','Classic lever handle','Mechanical key backup'],'{"fingerprint":true,"pin":true,"rfid":false,"app":false,"key":true}', now() - interval '1 minute')
on conflict (id) do nothing;
