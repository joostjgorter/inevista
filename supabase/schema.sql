-- ============================================================
-- OSTRAVA — Database Schema
-- Run this in the Supabase SQL Editor to set up the database.
-- ============================================================

-- ── Profiles ────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.profiles (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name        TEXT NOT NULL,
  username            TEXT NOT NULL UNIQUE,
  bio                 TEXT,
  insulin_method      TEXT CHECK (insulin_method IN ('MDI', 'Pump')),
  cgm                 BOOLEAN,
  years_with_t1d      INTEGER CHECK (years_with_t1d >= 0 AND years_with_t1d <= 100),
  country             TEXT,
  avatar_url          TEXT,
  account_visibility  TEXT NOT NULL DEFAULT 'public' CHECK (account_visibility IN ('public', 'private')),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by authenticated users"
  ON public.profiles FOR SELECT
  USING (account_visibility = 'public' AND auth.uid() IS NOT NULL);

CREATE POLICY "Own profile is always viewable"
  ON public.profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Own profile is editable"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Profile can be created by owner"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ── Moments ─────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.moments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  description     TEXT,
  category        TEXT NOT NULL CHECK (category IN (
                    'Meal','Exercise','Hypo','Hyper','Night',
                    'Stress','Travel','Experiment','Win','Question'
                  )),
  tags            TEXT[] NOT NULL DEFAULT '{}',
  privacy_level   TEXT NOT NULL DEFAULT 'Friends'
                  CHECK (privacy_level IN ('Private', 'Friends', 'Community')),
  occurred_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  carbs           NUMERIC(6,1),
  insulin_units   NUMERIC(5,2),
  glucose_before  NUMERIC(4,1),
  glucose_after   NUMERIC(4,1),
  duration_minutes INTEGER,
  notes           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX moments_user_id_idx ON public.moments(user_id);
CREATE INDEX moments_category_idx ON public.moments(category);
CREATE INDEX moments_privacy_idx ON public.moments(privacy_level);
CREATE INDEX moments_occurred_at_idx ON public.moments(occurred_at DESC);
CREATE INDEX moments_tags_idx ON public.moments USING GIN(tags);

ALTER TABLE public.moments ENABLE ROW LEVEL SECURITY;

-- Community moments visible to all authenticated users
CREATE POLICY "Community moments viewable by authenticated users"
  ON public.moments FOR SELECT
  USING (privacy_level = 'Community' AND auth.uid() IS NOT NULL);

-- Owner can always view their own moments
CREATE POLICY "Own moments are always viewable"
  ON public.moments FOR SELECT
  USING (auth.uid() = user_id);

-- Friends moments visible to followers
CREATE POLICY "Friends moments viewable by followers"
  ON public.moments FOR SELECT
  USING (
    privacy_level = 'Friends'
    AND auth.uid() IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM public.follows
      WHERE follower_user_id = auth.uid()
        AND following_user_id = user_id
    )
  );

CREATE POLICY "Moments insertable by authenticated users"
  ON public.moments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Moments updatable by owner"
  ON public.moments FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Moments deletable by owner"
  ON public.moments FOR DELETE
  USING (auth.uid() = user_id);

-- ── Comments ─────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.comments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  moment_id   UUID NOT NULL REFERENCES public.moments(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  body        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX comments_moment_id_idx ON public.comments(moment_id);

ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

-- Comments visible if the parent moment is accessible
CREATE POLICY "Comments viewable if moment is accessible"
  ON public.comments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.moments m
      WHERE m.id = moment_id
        AND (
          m.user_id = auth.uid()
          OR m.privacy_level = 'Community'
          OR (
            m.privacy_level = 'Friends'
            AND EXISTS (
              SELECT 1 FROM public.follows
              WHERE follower_user_id = auth.uid()
                AND following_user_id = m.user_id
            )
          )
        )
    )
  );

CREATE POLICY "Comments insertable by authenticated users"
  ON public.comments FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL
    AND auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.moments m
      WHERE m.id = moment_id
        AND (
          m.user_id = auth.uid()
          OR m.privacy_level = 'Community'
          OR (
            m.privacy_level = 'Friends'
            AND EXISTS (
              SELECT 1 FROM public.follows
              WHERE follower_user_id = auth.uid()
                AND following_user_id = m.user_id
            )
          )
        )
    )
  );

CREATE POLICY "Comments deletable by owner"
  ON public.comments FOR DELETE
  USING (auth.uid() = user_id);

-- ── Reactions ────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.reactions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  moment_id   UUID NOT NULL REFERENCES public.moments(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type        TEXT NOT NULL CHECK (type IN ('Support', 'Useful', 'Relatable')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(moment_id, user_id)
);

CREATE INDEX reactions_moment_id_idx ON public.reactions(moment_id);

ALTER TABLE public.reactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Reactions viewable if moment is accessible"
  ON public.reactions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.moments m
      WHERE m.id = moment_id
        AND (
          m.user_id = auth.uid()
          OR m.privacy_level = 'Community'
          OR (
            m.privacy_level = 'Friends'
            AND EXISTS (
              SELECT 1 FROM public.follows
              WHERE follower_user_id = auth.uid()
                AND following_user_id = m.user_id
            )
          )
        )
    )
  );

CREATE POLICY "Reactions insertable by authenticated users"
  ON public.reactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Reactions updatable by owner"
  ON public.reactions FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Reactions deletable by owner"
  ON public.reactions FOR DELETE
  USING (auth.uid() = user_id);

-- ── Follows ──────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.follows (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  following_user_id   UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(follower_user_id, following_user_id),
  CHECK (follower_user_id <> following_user_id)
);

CREATE INDEX follows_follower_idx ON public.follows(follower_user_id);
CREATE INDEX follows_following_idx ON public.follows(following_user_id);

ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Follows viewable by authenticated users"
  ON public.follows FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Follows insertable by follower"
  ON public.follows FOR INSERT
  WITH CHECK (auth.uid() = follower_user_id);

CREATE POLICY "Follows deletable by follower"
  ON public.follows FOR DELETE
  USING (auth.uid() = follower_user_id);

-- ── Saved Moments ────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.saved_moments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  moment_id   UUID NOT NULL REFERENCES public.moments(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, moment_id)
);

ALTER TABLE public.saved_moments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Saved moments viewable by owner"
  ON public.saved_moments FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Saved moments insertable by owner"
  ON public.saved_moments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Saved moments deletable by owner"
  ON public.saved_moments FOR DELETE
  USING (auth.uid() = user_id);

-- ── Triggers ─────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_moments_updated_at
  BEFORE UPDATE ON public.moments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ── Helper: auto-create profile on signup (optional) ─────────
-- Uncomment if you want to auto-create a minimal profile row on auth.users INSERT
-- CREATE OR REPLACE FUNCTION public.handle_new_user()
-- RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
-- BEGIN
--   INSERT INTO public.profiles(user_id, display_name, username)
--   VALUES (NEW.id, split_part(NEW.email, '@', 1), split_part(NEW.email, '@', 1));
--   RETURN NEW;
-- END;
-- $$;
-- CREATE TRIGGER on_auth_user_created
--   AFTER INSERT ON auth.users
--   FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
