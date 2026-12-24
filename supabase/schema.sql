-- DBZ Universe — Supabase Database Schema
-- Run this SQL in your Supabase SQL Editor to initialize tables.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Characters Table (auto-filled from https://dragonball-api.com + canonical expansion)
CREATE TABLE IF NOT EXISTS public.characters (
  id INTEGER PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  ki TEXT NOT NULL DEFAULT 'Unknown',
  max_ki TEXT NOT NULL DEFAULT 'Unknown',
  power_score BIGINT NOT NULL DEFAULT 0,
  race TEXT NOT NULL DEFAULT 'Unknown',
  gender TEXT NOT NULL DEFAULT 'Unknown',
  affiliation TEXT NOT NULL DEFAULT 'Independent',
  origin_planet TEXT NOT NULL DEFAULT 'Unknown',
  description TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL DEFAULT '',
  abilities JSONB NOT NULL DEFAULT '[]'::jsonb,
  advantages JSONB NOT NULL DEFAULT '[]'::jsonb,
  drawbacks JSONB NOT NULL DEFAULT '[]'::jsonb,
  power_stats JSONB NOT NULL DEFAULT '{}'::jsonb,
  source TEXT NOT NULL DEFAULT 'dragonball-api',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Forms / Transformations Table
CREATE TABLE IF NOT EXISTS public.forms (
  id TEXT PRIMARY KEY,
  character_id INTEGER NOT NULL REFERENCES public.characters(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  ki TEXT NOT NULL DEFAULT 'Unknown',
  power_score BIGINT NOT NULL DEFAULT 0,
  multiplier TEXT NOT NULL DEFAULT '1x',
  image TEXT NOT NULL DEFAULT '',
  aura_primary TEXT NOT NULL DEFAULT '#ff6b00',
  aura_secondary TEXT NOT NULL DEFAULT '#00a8ff',
  aura_style TEXT NOT NULL DEFAULT 'saiyan',
  blast_name TEXT NOT NULL DEFAULT 'Ki Energy Blast',
  description TEXT NOT NULL DEFAULT '',
  abilities JSONB NOT NULL DEFAULT '[]'::jsonb,
  advantages JSONB NOT NULL DEFAULT '[]'::jsonb,
  drawbacks JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_base BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Live Chat History ("Ask Character" board)
CREATE TABLE IF NOT EXISTS public.chat_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT NOT NULL DEFAULT 'default',
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  message TEXT NOT NULL,
  character_id INTEGER REFERENCES public.characters(id) ON DELETE SET NULL,
  character_name TEXT,
  form_name TEXT,
  model_used TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast queries
CREATE INDEX IF NOT EXISTS idx_characters_power_score ON public.characters (power_score DESC);
CREATE INDEX IF NOT EXISTS idx_characters_name ON public.characters (name);
CREATE INDEX IF NOT EXISTS idx_forms_character_id ON public.forms (character_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_chat_history_session ON public.chat_history (session_id, created_at DESC);

-- Enable Row Level Security
ALTER TABLE public.characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_history ENABLE ROW LEVEL SECURITY;

-- Public read access for characters and forms
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'characters' AND policyname = 'Public read characters'
  ) THEN
    CREATE POLICY "Public read characters" ON public.characters FOR SELECT USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'forms' AND policyname = 'Public read forms'
  ) THEN
    CREATE POLICY "Public read forms" ON public.forms FOR SELECT USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'chat_history' AND policyname = 'Public read chat_history'
  ) THEN
    CREATE POLICY "Public read chat_history" ON public.chat_history FOR SELECT USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'chat_history' AND policyname = 'Public insert chat_history'
  ) THEN
    CREATE POLICY "Public insert chat_history" ON public.chat_history FOR INSERT WITH CHECK (true);
  END IF;
END $$;
