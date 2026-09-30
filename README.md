# aman.dev

Public engineering profile for Mohd Aman. The page is a snapshot of public GitHub data. The assistant answers only from that snapshot and from the notes in `data/knowledge`, using Ollama on the same machine.

```text
GitHub public API
        │
        ▼
   sync (local)
        │
        ▼
    Postgres  ──►  Next.js
        │
        ▼
 public documents only
        │
        ▼
 Ollama qwen3.5:4b
```

Private repositories are discarded even if a token could see them. Commit messages are not stored. Chat transcripts are not stored. Documents have a database constraint that allows only `public` visibility.

## Run locally

1. Start Postgres:

```bash
docker compose -f infra/docker-compose.yml up -d
```

2. Install and test the API:

```bash
cd apps/api
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
pytest
python -m app
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

`python -m app` syncs the public profile once. The API also syncs on startup when the database is empty. Sync is accepted only from localhost.

3. Start the site:

```bash
cd apps/web
npm install
npm run dev
```

Open http://127.0.0.1:3000. Ollama should already be running with `qwen3.5:4b`.

Copy `.env.example` to `.env` only if you need to override the local defaults. A GitHub token is optional and must stay server-side.
