# Jeevani Pharma and Clinic: website

React + Vite, Tailwind CSS, Supabase. Built for phones first; works on tablets, laptops and desktops.

## What is on the site
Public: Home, Medicines (price + stock status), Services (prices and discounts), Book an Appointment, About, Health Tips, FAQ, Contact (with Google Map).
Admin (`/admin`): Bookings, Medicines, Services, FAQs, Health tips, Settings (phones, address, hours, page text, password).
The owner edits everything from the admin area. No developer needed.

## 1. Run locally
```bash
npm install
cp .env.example .env     # fill in the two Supabase values
npm run dev
```

## 2. Supabase setup (one time)
1. Create a free project at supabase.com.
2. SQL Editor: paste and run `supabase/schema.sql`.
3. Authentication > Users > Add user: the owner's email and a strong password (tick auto-confirm).
4. SQL Editor, using the owner's email:
   `insert into public.admin_users (user_id) select id from auth.users where email = 'OWNER_EMAIL';`
5. Authentication settings: turn OFF "Allow new users to sign up" (the site has no customer accounts, so nobody else needs one).
6. Project Settings > API: copy the Project URL and the **anon** key into `.env`. Never use the service-role key.
7. Optional: run `supabase/sample_medicines.sql` to preview the Medicines page, then delete those rows in the admin.

## 3. Deploy on Vercel
1. Push this folder to a GitHub repository.
2. Vercel > Add New Project > import the repository (Framework: Vite).
3. Environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_SITE_URL` (your live address, e.g. https://www.yourdomain.in).
4. Deploy. Then add the custom domain in Vercel and update `VITE_SITE_URL` to it.

## 4. After going live (for Google)
1. Google Search Console: add the site and submit `https://YOUR-DOMAIN/sitemap.xml`.
2. Google Business Profile: put the website address on the clinic's listing, keep the phone and address identical to the website.
3. Replace the hero illustration with a real photo: save it as `public/images/hero.jpg`.
4. Ask happy customers for Google reviews.

## Notes
- The build writes `sitemap.xml` (including health-tip articles) and `robots.txt` automatically.
- `/admin` pages are hidden from search engines.
- Booking requests are private: only the admin can read them.
