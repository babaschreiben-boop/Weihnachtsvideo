-- ============================================================
--  Einmalig in Supabase ausführen:
--  Supabase → dein Projekt → links "SQL Editor" → "New query"
--  → diesen ganzen Text hineinkopieren → "Run" klicken.
-- ============================================================

-- Tabelle für die Bestellungen
create table if not exists public.bestellungen (
  id           uuid primary key,
  erstellt_am  timestamptz not null default now(),
  status       text not null default 'neu',   -- neu | in_arbeit | fertig | fehler
  vorname      text not null,
  email        text not null,
  angaben      jsonb not null,
  skript       jsonb not null,
  fotos        text[] not null default '{}',
  render_id    text,
  video_url    text,
  fehler       text,
  loeschen_am  timestamptz not null default now() + interval '30 days'
);

create index if not exists bestellungen_render_id on public.bestellungen (render_id);
create index if not exists bestellungen_loeschen_am on public.bestellungen (loeschen_am);

-- Zugriff nur über den geheimen Server-Schlüssel (keine öffentlichen Zugriffe)
alter table public.bestellungen enable row level security;
revoke all on table public.bestellungen from anon, authenticated;
grant usage on schema public to service_role;
grant select, insert, update, delete on table public.bestellungen to service_role;

-- Privater Speicher für die Fotos (max. 5 MB pro Foto, nur JPG/PNG)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', false, 5242880, array['image/jpeg', 'image/png'])
on conflict (id) do nothing;

-- ============================================================
--  ERGÄNZUNG FÜR SCHRITT 3 (Stimme, Musik, Weihnachtsmann-Clips)
-- ============================================================

-- Privater Speicher für die gesprochenen Texte (enthalten den Namen des Kindes)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('audio', 'audio', false, 10485760, array['audio/mpeg'])
on conflict (id) do nothing;

-- Öffentlicher Speicher für deine eigenen Vorlagen: Musik, Weihnachtsmann-Clips, Grafiken.
-- Hier NIEMALS Fotos oder Daten von Kunden ablegen – alles darin ist öffentlich abrufbar!
insert into storage.buckets (id, name, public)
values ('vorlagen', 'vorlagen', true)
on conflict (id) do nothing;

-- ============================================================
--  ERGÄNZUNG FÜR SCHRITT 4 (Video speichern, E-Mail)
-- ============================================================

alter table public.bestellungen add column if not exists video_pfad text;
alter table public.bestellungen add column if not exists email_gesendet_am timestamptz;

-- Privater Speicher für die fertigen Videos (max. 50 MB pro Video)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('videos', 'videos', false, 52428800, array['video/mp4'])
on conflict (id) do nothing;

notify pgrst, 'reload schema';

-- ============================================================
--  ERGÄNZUNG FÜR SCHRITT 5 (Bezahlung mit Stripe)
-- ============================================================

alter table public.bestellungen add column if not exists stripe_sitzung_id text;
alter table public.bestellungen add column if not exists preis_cent integer;
alter table public.bestellungen add column if not exists bezahlt_cent integer;
alter table public.bestellungen add column if not exists bezahlt_am timestamptz;
alter table public.bestellungen add column if not exists geschwister_von uuid;

notify pgrst, 'reload schema';
