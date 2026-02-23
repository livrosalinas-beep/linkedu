-- ============================================================
-- EduLinks — Supabase Schema
-- Run this in the Supabase SQL Editor to set up your database
-- ============================================================

-- ===== TABLES =====

CREATE TABLE IF NOT EXISTS public.links (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  url           TEXT NOT NULL,
  title         TEXT NOT NULL,
  excerpt       TEXT,
  image_url     TEXT,
  domain        TEXT,
  subject       TEXT,
  level         TEXT,
  material_type TEXT,
  tags          TEXT[] DEFAULT '{}',
  likes_count   INTEGER DEFAULT 0,
  rating_sum    INTEGER DEFAULT 0,
  rating_count  INTEGER DEFAULT 0,
  created_at    TIMESTAMPTZ DEFAULT now(),
  updated_at    TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.subscribers (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT,
  email         TEXT UNIQUE NOT NULL,
  confirmed     BOOLEAN DEFAULT false,
  confirm_token TEXT,
  created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.likes (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  link_id          UUID NOT NULL REFERENCES public.links(id) ON DELETE CASCADE,
  user_fingerprint TEXT NOT NULL,
  created_at       TIMESTAMPTZ DEFAULT now(),
  UNIQUE(link_id, user_fingerprint)
);

CREATE TABLE IF NOT EXISTS public.ratings (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  link_id          UUID NOT NULL REFERENCES public.links(id) ON DELETE CASCADE,
  stars            INTEGER NOT NULL CHECK (stars >= 1 AND stars <= 5),
  user_fingerprint TEXT NOT NULL,
  created_at       TIMESTAMPTZ DEFAULT now(),
  UNIQUE(link_id, user_fingerprint)
);

-- ===== INDEXES =====

CREATE INDEX IF NOT EXISTS idx_links_created_at    ON public.links (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_links_likes_count   ON public.links (likes_count DESC);
CREATE INDEX IF NOT EXISTS idx_links_subject       ON public.links (subject);
CREATE INDEX IF NOT EXISTS idx_links_level         ON public.links (level);
CREATE INDEX IF NOT EXISTS idx_links_material_type ON public.links (material_type);
CREATE INDEX IF NOT EXISTS idx_likes_link_id       ON public.likes (link_id);
CREATE INDEX IF NOT EXISTS idx_ratings_link_id     ON public.ratings (link_id);
CREATE INDEX IF NOT EXISTS idx_subscribers_email   ON public.subscribers (email);

-- ===== AUTO-UPDATE updated_at =====

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_links_updated_at ON public.links;
CREATE TRIGGER set_links_updated_at
  BEFORE UPDATE ON public.links
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ===== ROW LEVEL SECURITY =====

ALTER TABLE public.links       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.likes       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ratings     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscribers ENABLE ROW LEVEL SECURITY;

-- links: public read, authenticated write
CREATE POLICY "links_select_public"  ON public.links FOR SELECT USING (true);
CREATE POLICY "links_insert_auth"    ON public.links FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "links_update_auth"    ON public.links FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "links_delete_auth"    ON public.links FOR DELETE USING (auth.role() = 'authenticated');

-- likes: public read + insert (fingerprint-based, no login), authenticated delete
CREATE POLICY "likes_select_public"  ON public.likes FOR SELECT USING (true);
CREATE POLICY "likes_insert_public"  ON public.likes FOR INSERT WITH CHECK (true);
CREATE POLICY "likes_delete_public"  ON public.likes FOR DELETE USING (true);

-- ratings: public read + insert/update (fingerprint-based)
CREATE POLICY "ratings_select_public" ON public.ratings FOR SELECT USING (true);
CREATE POLICY "ratings_insert_public" ON public.ratings FOR INSERT WITH CHECK (true);
CREATE POLICY "ratings_update_public" ON public.ratings FOR UPDATE USING (true);

-- subscribers: service role only (managed via API routes with service key)
CREATE POLICY "subscribers_service_role" ON public.subscribers
  USING (auth.role() = 'service_role');
