-- Jeevani Pharma and Clinic: complete database. Run once in the Supabase SQL Editor.
-- Safe to run again: it will not duplicate your data.
create extension if not exists pgcrypto;

create or replace function public.set_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

-- ============ Admin access ============
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon;
drop policy if exists "admins read own row" on public.admin_users;
create policy "admins read own row" on public.admin_users for select to authenticated using (user_id = auth.uid());

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- ============ Site settings (one row, editable by the owner) ============
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  clinic_name text, tagline text, announcement text,
  phone text, phone2 text, whatsapp text, email text, address text, areas_served text,
  map_embed_url text, hours text, hero_title text, hero_subtitle text, about_text text,
  updated_at timestamptz not null default now()
);
insert into public.site_settings (id, clinic_name, tagline, announcement, phone, phone2, whatsapp, email, address, areas_served, map_embed_url, hours, hero_title, hero_subtitle, about_text)
values (1, 'Jeevani Pharma and Clinic', 'Healthcare at Your Doorstep.', '', '+919304155706', '+918804957908', '919304155706', 'jeevanipharma@gmail.com',
  'Digha Ashiyana Road, Rajeev Nagar, Patna - 24', 'Rajeev Nagar, Digha, Ashiyana and nearby areas of Patna', '', '',
  'Medicines, Doctors and Home Healthcare in Rajeev Nagar, Patna',
  'Check medicine prices and availability online, consult our doctors, and book nursing and lab services at the clinic or at your home.',
  'Jeevani Pharma and Clinic is a pharmacy and clinic on Digha Ashiyana Road, Rajeev Nagar, Patna. We help families with medicines, doctor consultations, and nursing and care services, at the clinic and at home.

Use this website to check medicine prices and availability, see our services, and send a booking request. Our team confirms every request by phone or WhatsApp.')
on conflict (id) do nothing;
drop trigger if exists site_settings_updated on public.site_settings;
create trigger site_settings_updated before update on public.site_settings for each row execute function public.set_updated_at();
alter table public.site_settings enable row level security;
revoke insert, update, delete on public.site_settings from anon;
drop policy if exists "public read settings" on public.site_settings;
create policy "public read settings" on public.site_settings for select to anon, authenticated using (true);
drop policy if exists "admin write settings" on public.site_settings;
create policy "admin write settings" on public.site_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ============ Medicines ============
create table if not exists public.medicines (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 150),
  generic_name text, category text, manufacturer text, strength text, form text,
  mrp numeric(10,2) check (mrp is null or mrp >= 0),
  price numeric(10,2) not null check (price >= 0),
  stock_qty integer not null default 0 check (stock_qty >= 0),
  low_stock_threshold integer not null default 10 check (low_stock_threshold >= 0),
  requires_prescription boolean not null default false,
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint price_not_above_mrp check (mrp is null or price <= mrp)
);
create index if not exists medicines_name_idx on public.medicines (lower(name));
create index if not exists medicines_active_cat_idx on public.medicines (is_active, category);
drop trigger if exists medicines_updated_at on public.medicines;
create trigger medicines_updated_at before update on public.medicines for each row execute function public.set_updated_at();
alter table public.medicines enable row level security;
revoke all on public.medicines from anon;
drop policy if exists "admins manage medicines" on public.medicines;
create policy "admins manage medicines" on public.medicines for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- What the public sees: active items only, never the exact stock numbers
create or replace view public.medicines_public as
select id, name, generic_name, category, manufacturer, strength, form, mrp, price, requires_prescription, image_url,
       case when stock_qty <= 0 then 'out' when stock_qty <= low_stock_threshold then 'low' else 'in' end as stock_status
from public.medicines where is_active;
grant select on public.medicines_public to anon, authenticated;

-- ============ Services ============
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  category text not null default 'Home Nursing' check (category in ('Home Nursing','Doctor','Lab Tests','Hospital Support')),
  description text,
  mrp numeric(10,2) check (mrp is null or mrp >= 0),
  price numeric(10,2) check (price is null or price >= 0),
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint service_price_not_above_mrp check (mrp is null or (price is not null and price <= mrp))
);
drop trigger if exists services_updated on public.services;
create trigger services_updated before update on public.services for each row execute function public.set_updated_at();
alter table public.services enable row level security;
revoke insert, update, delete on public.services from anon;
drop policy if exists "public read services" on public.services;
create policy "public read services" on public.services for select to anon, authenticated using (is_active);
drop policy if exists "admin manage services" on public.services;
create policy "admin manage services" on public.services for all to authenticated using (public.is_admin()) with check (public.is_admin());

insert into public.services (name, category, description, sort_order)
select * from (values
  ('Doctor Consultation', 'Doctor', 'Consult a doctor for your health concern.', 1),
  ('Nursing Visit', 'Home Nursing', 'A trained nurse visits your home for routine nursing care.', 2),
  ('Injection Service', 'Home Nursing', 'Prescribed injections given by a qualified nurse.', 3),
  ('IV Cannulation', 'Home Nursing', 'Cannula placement by a trained nurse at home.', 4),
  ('Wound Dressing', 'Home Nursing', 'Clean, careful dressing changes without a trip to the clinic.', 5),
  ('Nebulization', 'Home Nursing', 'Nebulization at home as advised by your doctor.', 6),
  ('Home Blood Collection', 'Lab Tests', 'Blood sample collected at your home and sent to the lab.', 7),
  ('Physiotherapy', 'Home Nursing', 'Guided sessions for recovery and mobility.', 8)
) as v(name, category, description, sort_order)
where not exists (select 1 from public.services);

-- ============ FAQs ============
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null, answer text not null,
  sort_order int not null default 0, is_active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
drop trigger if exists faqs_updated on public.faqs;
create trigger faqs_updated before update on public.faqs for each row execute function public.set_updated_at();
alter table public.faqs enable row level security;
revoke insert, update, delete on public.faqs from anon;
drop policy if exists "public read faqs" on public.faqs;
create policy "public read faqs" on public.faqs for select to anon, authenticated using (is_active);
drop policy if exists "admin manage faqs" on public.faqs;
create policy "admin manage faqs" on public.faqs for all to authenticated using (public.is_admin()) with check (public.is_admin());

insert into public.faqs (question, answer, sort_order)
select * from (values
  ('How do I book a home service?', 'Choose a service on the Services page, tap Book This, and send your preferred date, time and address. You get a booking number straight away.', 1),
  ('Is my booking confirmed immediately?', 'No. Every booking is a request. Our team checks availability and confirms it by phone or WhatsApp.', 2),
  ('Can I check if a medicine is available?', 'Yes. The Medicines page shows price and availability. Stock changes during the day, so please confirm by call or WhatsApp.', 3),
  ('Do I need a prescription?', 'Some medicines need a valid prescription from a registered doctor. These are marked on the Medicines page.', 4),
  ('Do you provide emergency care?', 'No. We are not an emergency service. In an emergency, call your local emergency number or go to the nearest hospital.', 5)
) as v(question, answer, sort_order)
where not exists (select 1 from public.faqs);

-- ============ Health tips (blog) ============
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique, title text not null, excerpt text not null, body text not null, category text,
  is_published boolean not null default true,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
drop trigger if exists blog_updated on public.blog_posts;
create trigger blog_updated before update on public.blog_posts for each row execute function public.set_updated_at();
alter table public.blog_posts enable row level security;
revoke insert, update, delete on public.blog_posts from anon;
drop policy if exists "public read posts" on public.blog_posts;
create policy "public read posts" on public.blog_posts for select to anon, authenticated using (is_published);
drop policy if exists "admin manage posts" on public.blog_posts;
create policy "admin manage posts" on public.blog_posts for all to authenticated using (public.is_admin()) with check (public.is_admin());

insert into public.blog_posts (slug, title, excerpt, body, category)
select * from (values
  ('stay-healthy-in-the-monsoon', 'Simple ways to stay healthy in the monsoon', 'Small daily habits that lower the risk of seasonal infections.',
'The monsoon brings relief from the heat, but also more stomach infections, colds and mosquito-borne illness.

Drink boiled or filtered water, eat freshly cooked food, and wash your hands before meals. Do not let water collect around your home, since standing water attracts mosquitoes.

If a fever lasts more than two or three days, or you feel very unwell, please see a doctor.', 'Seasonal care'),
  ('when-is-home-nursing-a-good-choice', 'When is home nursing a good choice?', 'Dressings, injections and recovery care can often be done safely at home.',
'Home nursing suits people who need regular, routine care but do not need to stay in a hospital, such as dressing changes, prescribed injections or care after surgery.

A nurse visiting at home saves travel, especially for older family members or anyone with limited mobility.

Always follow the treatment your doctor has prescribed. A nurse carries out that plan and does not replace medical advice.', 'Home nursing'),
  ('how-to-prepare-for-a-home-blood-test', 'How to prepare for a home blood test', 'A few simple steps help your sample collection go smoothly.',
'Check with your doctor or the lab whether the test needs fasting, and follow their instructions.

Keep your prescription or test request ready, and wear a top with sleeves that roll up easily.

Our technician collects the sample at your home and sends it to the lab for processing.', 'Lab tests')
) as v(slug, title, excerpt, body, category)
where not exists (select 1 from public.blog_posts);

-- ============ Bookings (private: only admins can read) ============
create sequence if not exists public.booking_seq;
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_no text not null unique,
  service_id uuid references public.services(id) on delete set null,
  service_name text not null, service_price numeric(10,2),
  customer_name text not null, phone text not null, email text,
  preferred_date date not null, preferred_time text not null,
  address text not null, notes text,
  status text not null default 'pending' check (status in ('pending','confirmed','completed','cancelled','rejected')),
  assigned_to text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists bookings_status_idx on public.bookings (status, created_at desc);
create index if not exists bookings_phone_idx on public.bookings (phone, created_at desc);
drop trigger if exists bookings_updated on public.bookings;
create trigger bookings_updated before update on public.bookings for each row execute function public.set_updated_at();
alter table public.bookings enable row level security;
revoke all on public.bookings from anon;
drop policy if exists "admin manage bookings" on public.bookings;
create policy "admin manage bookings" on public.bookings for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- The only way the public website can create a booking. Validates everything on the server.
create or replace function public.submit_booking(
  p_service uuid, p_name text, p_phone text, p_email text, p_date date, p_time text, p_address text, p_notes text
) returns text
language plpgsql security definer set search_path = public as $$
declare
  v_name text := btrim(coalesce(p_name, ''));
  v_phone text := btrim(coalesce(p_phone, ''));
  v_addr text := btrim(coalesce(p_address, ''));
  v_time text := btrim(coalesce(p_time, ''));
  v_email text := nullif(btrim(coalesce(p_email, '')), '');
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  v_service_name text; v_price numeric; v_no text;
begin
  if char_length(v_name) < 2 or char_length(v_name) > 80 then raise exception 'Please enter your name.'; end if;
  if v_phone !~ '^\+?[0-9][0-9 -]{7,14}$' then raise exception 'Please enter a valid phone number.'; end if;
  if v_email is not null and v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Please enter a valid email address.'; end if;
  if p_date is null or p_date < v_today or p_date > v_today + 180 then raise exception 'Please choose a valid date.'; end if;
  if char_length(v_time) < 3 or char_length(v_time) > 20 then raise exception 'Please choose a time.'; end if;
  if char_length(v_addr) < 10 or char_length(v_addr) > 400 then raise exception 'Please enter your full home address.'; end if;
  if p_notes is not null and char_length(p_notes) > 500 then raise exception 'Notes are too long.'; end if;

  if p_service is null then
    v_service_name := 'Other / not sure';
  else
    select name, price into v_service_name, v_price from public.services where id = p_service and is_active;
    if v_service_name is null then raise exception 'This service is not available right now.'; end if;
  end if;

  if (select count(*) from public.bookings where phone = v_phone and created_at > now() - interval '1 day') >= 5 then
    raise exception 'Too many requests from this number today. Please call us.';
  end if;
  if exists (select 1 from public.bookings where phone = v_phone and preferred_date = p_date and preferred_time = v_time
             and service_name = v_service_name and status in ('pending', 'confirmed')) then
    raise exception 'This request was already sent. We will contact you soon.';
  end if;

  v_no := 'JPC-' || to_char(now() at time zone 'Asia/Kolkata', 'YYMMDD') || '-' || nextval('public.booking_seq');
  insert into public.bookings (booking_no, service_id, service_name, service_price, customer_name, phone, email, preferred_date, preferred_time, address, notes)
  values (v_no, p_service, v_service_name, v_price, v_name, v_phone, v_email, p_date, v_time, v_addr, nullif(btrim(coalesce(p_notes, '')), ''));
  return v_no;
end $$;
revoke all on function public.submit_booking(uuid, text, text, text, date, text, text, text) from public;
grant execute on function public.submit_booking(uuid, text, text, text, date, text, text, text) to anon, authenticated;
