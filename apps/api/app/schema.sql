CREATE TABLE IF NOT EXISTS profile (
  login TEXT PRIMARY KEY,
  name TEXT,
  company TEXT,
  bio TEXT,
  location TEXT,
  avatar_url TEXT,
  html_url TEXT NOT NULL,
  public_repos INT NOT NULL DEFAULT 0,
  followers INT NOT NULL DEFAULT 0,
  following INT NOT NULL DEFAULT 0,
  hireable BOOLEAN NOT NULL DEFAULT FALSE,
  github_created_at TIMESTAMPTZ,
  fetched_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS repos (
  id BIGINT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  language TEXT,
  stars INT NOT NULL DEFAULT 0,
  forks INT NOT NULL DEFAULT 0,
  is_fork BOOLEAN NOT NULL,
  homepage TEXT,
  html_url TEXT NOT NULL,
  pushed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  readme_excerpt TEXT,
  fetched_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS activity (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  repo_name TEXT NOT NULL,
  summary TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL
);

-- Public corpus only. A private integration must not be inserted here.
CREATE TABLE IF NOT EXISTS documents (
  id BIGSERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  source_type TEXT NOT NULL,
  source_ref TEXT NOT NULL,
  visibility TEXT NOT NULL DEFAULT 'public' CHECK (visibility = 'public'),
  search_vector tsvector GENERATED ALWAYS AS (
    to_tsvector('english', coalesce(title, '') || ' ' || coalesce(body, ''))
  ) STORED
);

CREATE INDEX IF NOT EXISTS documents_search_idx ON documents USING GIN (search_vector);

CREATE TABLE IF NOT EXISTS sync_state (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  last_synced_at TIMESTAMPTZ,
  last_status TEXT,
  last_error TEXT,
  repo_count INT NOT NULL DEFAULT 0,
  skipped_private INT NOT NULL DEFAULT 0
);

INSERT INTO sync_state (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- Hashed address and calendar day only. Raw addresses and questions are not stored.
CREATE TABLE IF NOT EXISTS chat_quota (
  ip_hash TEXT NOT NULL,
  day DATE NOT NULL,
  hits INT NOT NULL DEFAULT 0,
  PRIMARY KEY (ip_hash, day)
);
