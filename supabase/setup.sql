-- Database for the RTSPROJECTS admin page.
-- Run once: Supabase Dashboard > SQL Editor > paste this whole file > Run.
--
-- Then create the first admin:
--   1. Authentication > Users > Add user (email + password, "Auto Confirm User").
--   2. Run in the SQL Editor, with that email:
--        insert into public.admins (user_id)
--        select id from auth.users where email = 'EMAIL-ADMIN';

begin;

-- Admins ---------------------------------------------------------------------
-- Having an account is not enough: only users listed here can manage data.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

-- Messages from the contact form ---------------------------------------------
create table public.messages (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 200),
  service text not null check (char_length(service) between 1 and 100),
  message text not null check (char_length(message) between 1 and 5000),
  status text not null default 'new' check (status in ('new', 'contacted', 'won', 'lost'))
);
create index messages_created_at_idx on public.messages (created_at desc);

-- Clients and portfolio ------------------------------------------------------
create table public.clients (
  id bigint generated always as identity primary key,
  name text not null unique check (char_length(name) between 1 and 200),
  image text not null,
  dark_logo boolean not null default false,
  inset boolean not null default false,
  work text not null default '',
  description_id text not null default '',
  description_en text not null default '',
  -- [{ "title": "Events", "items": ["..."] }]
  projects jsonb not null default '[]' check (jsonb_typeof(projects) = 'array'),
  sort_order integer not null default 0
);

-- Saves a new display order in one step. Runs with the caller's own rights.
create function public.reorder_clients(ids bigint[])
returns void
language sql
set search_path = ''
as $$
  update public.clients set sort_order = array_position(ids, id) where id = any (ids);
$$;

-- Site settings (always exactly one row) -------------------------------------
create table public.site_settings (
  id smallint primary key default 1 check (id = 1),
  whatsapp_number text not null check (whatsapp_number ~ '^[1-9][0-9]{7,14}$'),
  instagram_url text not null default '' check (instagram_url ~ '^(https://.+)?$'),
  youtube_url text not null default '' check (youtube_url ~ '^(https://.+)?$'),
  tiktok_url text not null default '' check (tiktok_url ~ '^(https://.+)?$'),
  linkedin_url text not null default '' check (linkedin_url ~ '^(https://.+)?$')
);

-- Access ---------------------------------------------------------------------
alter table public.admins enable row level security;
alter table public.messages enable row level security;
alter table public.clients enable row level security;
alter table public.site_settings enable row level security;

revoke all on public.admins, public.messages, public.clients, public.site_settings from anon, authenticated;
revoke execute on function public.is_admin(), public.reorder_clients(bigint[]) from public, anon;
grant execute on function public.is_admin(), public.reorder_clients(bigint[]) to authenticated;

-- Visitors can send a message (never its status) and read what the site shows.
grant insert (name, service, message) on public.messages to anon, authenticated;
grant select on public.clients, public.site_settings to anon, authenticated;

grant select, delete, update (status) on public.messages to authenticated;
grant insert, update, delete on public.clients to authenticated;
grant update on public.site_settings to authenticated;

create policy "Anyone can send a message" on public.messages
  for insert to anon, authenticated with check (true);
create policy "Admins read messages" on public.messages
  for select to authenticated using ((select public.is_admin()));
create policy "Admins update messages" on public.messages
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins delete messages" on public.messages
  for delete to authenticated using ((select public.is_admin()));

create policy "Anyone can see clients" on public.clients
  for select to anon, authenticated using (true);
create policy "Admins add clients" on public.clients
  for insert to authenticated with check ((select public.is_admin()));
create policy "Admins update clients" on public.clients
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins delete clients" on public.clients
  for delete to authenticated using ((select public.is_admin()));

create policy "Anyone can see settings" on public.site_settings
  for select to anon, authenticated using (true);
create policy "Admins update settings" on public.site_settings
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Logo files -----------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('logos', 'logos', true, 2097152, array['image/png', 'image/jpeg', 'image/webp']);

create policy "Admins see logos" on storage.objects
  for select to authenticated using (bucket_id = 'logos' and (select public.is_admin()));
create policy "Admins upload logos" on storage.objects
  for insert to authenticated with check (bucket_id = 'logos' and (select public.is_admin()));
create policy "Admins delete logos" on storage.objects
  for delete to authenticated using (bucket_id = 'logos' and (select public.is_admin()));

-- Current site content -------------------------------------------------------
insert into public.site_settings (whatsapp_number) values ('6285693381217');

insert into public.clients
  (name, image, dark_logo, inset, work, description_id, description_en, projects, sort_order)
values
  ('New Live Entertainment', 'img/nle.png', true, false, 'Live Event', 'Visual LED, after movie, dan konten promosi untuk konser dan festival.', 'LED visuals, after movies, and promotional content for concerts and festivals.', '[{"title":"Content Edited","items":["Visual LED: Sameday Editing, Overture, Special Treatment, Credit Title, Sponsor Promotions","Social Media Promotion","Visual Booth / Gate in Venue Event","Youtube Official New Live Entertainment: After Movie, Recap, BTS, Special Content"]},{"title":"Events","items":["36th Anniversary Special Concert of Kahitna","60th Journey of TVRI","Wattr World (Netherlands)","Birukan Langit Indonesia Festival","Noah DekadeXperience","JISPHORIA","Pengabdi Pesta vol.2","YPI Press Conference Ms.Cindy May Mc Guire","25th SNJ First Viewing Circus Concerto","Jakarta Concert Week","Yovie Widianto Billion Songs Concert","New Live Show","50th HUT KNPI","Circus Concerto feat Noah","Circus Concerto feat BCL","Pengabdi Pesta Vol.3","26th AMI AWARDS"]}]', 1),
  ('AHHA', 'img/ahha.png', true, false, 'Digital Content', 'Konten YouTube untuk AH Corp dan Viral Management.', 'YouTube content for AH Corp and Viral Management.', '[{"title":"YouTube Channel","items":["Atta Halilintar","Aurel Hermansyah","AH Podcast","Thoriq Halilintar","Fahmi Nur Muhammad","Katak Bizer","Xposur Media","Axel Matthew"]}]', 2),
  ('Modinity Fashion Parade', 'img/mfp.jpg', false, true, 'Fashion Event', 'Video highlight dan teaser untuk Modinity Fashion Parade.', 'Highlight and teaser videos for Modinity Fashion Parade.', '[]', 3),
  ('Pertamina', 'img/pertamina.jpg', false, true, 'Campaign', 'Video kampanye energi nasional dan dokumentasi program CSR Pertamina.', 'National energy campaign videos and documentation of Pertamina''s CSR program.', '[]', 4),
  ('IMAGINACTION', 'img/imaginAction.jpg', true, false, 'Live Event', 'Same-day editing, visual LED, dan konten promosi untuk acara.', 'Same-day editing, LED visuals, and promotional content for events.', '[{"title":"Content Edited","items":["Visual LED : Sameday Editing, Overture, Special Treatment, Credit Title, Sponsor Promotions","Social Media Promotion","Visual Booth / Gate in Venue Event","Youtube Official New Live Entertainment : After Movie, Recap, BTS, Special Content"]},{"title":"Events","items":["HSS Series 5 Break Time Show","Winter Concert","Telkomsel Media Gathering"]}]', 5),
  ('Castrol', 'img/castrol.png', false, false, 'Commercial', 'Video promosi pelumas otomotif Castrol untuk kampanye digital dan iklan.', 'Promotional videos for Castrol automotive lubricants, for digital campaigns and advertising.', '[]', 6),
  ('Yasulor', 'img/yasulor.jpeg', false, false, 'Product Video', 'Video produk kecantikan untuk Yasulor, bagian dari L’Oréal Group.', 'Beauty product videos for Yasulor, part of the L’Oréal Group.', '[]', 7),
  ('Yamaha', 'img/yamaha.png', true, true, '', 'Visual sinematik untuk Yamaha.', 'Cinematic visuals for Yamaha.', '[{"title":"Content Edited","items":["Visual LED: Sameday Editing, Overture, Special Treatment, Credit Title, Sponsor Promotions","Social Media Promotion","Visual Booth / Gate in Venue Event","Youtube Official New Live Entertainment: After Movie, Recap, BTS, Special Content"]},{"title":"Events","items":["36th Anniversary Special Concert of Kahitna","60th Journey of TVRI","Wattr World (Netherlands)","Birukan Langit Indonesia Festival","Noah DekadeXperience","JISPHORIA","Pengabdi Pesta vol.2","YPI Press Conference Ms.Cindy May Mc Guire","25th SNJ First Viewing Circus Concerto","Jakarta Concert Week","Yovie Widianto Billion Songs Concert","New Live Show","50th HUT KNPI","Circus Concerto feat Noah","Circus Concerto feat BCL","Pengabdi Pesta Vol.3","26th AMI AWARDS"]}]', 8),
  ('BTPN', 'img/btpn.svg.png', false, true, '', 'Video kampanye promosi dan konten digital marketing untuk Bank BTPN.', 'Promotional campaign videos and digital marketing content for Bank BTPN.', '[]', 9),
  ('Lucy In The Sky', 'img/lucy.png', false, false, '', 'Video promosi dan konten media sosial untuk restoran rooftop Lucy In The Sky.', 'Promotional videos and social media content for the rooftop restaurant Lucy In The Sky.', '[]', 10),
  ('Bond', 'img/bond.jpg', true, false, '', 'Konten promosi untuk brand lifestyle dan fashion Bond.', 'Promotional content for the lifestyle and fashion brand Bond.', '[]', 11),
  ('Araya', 'img/araya.png', true, false, '', 'Konten visual dan video promosi untuk produk premium Araya.', 'Visual content and promotional videos for Araya''s premium products.', '[]', 12);

commit;
