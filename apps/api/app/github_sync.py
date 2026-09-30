import base64
import logging
from datetime import datetime, timezone

import httpx
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.config import settings
from app.redact import NAME_RE, accept_repo, github_repo_url, redact, safe_http_url

log = logging.getLogger("aman.sync")

EVENT_SUMMARY = {
    "PushEvent": "Pushed commits",
    "CreateEvent": "Created a branch or tag",
    "DeleteEvent": "Deleted a branch or tag",
    "PullRequestEvent": "Updated a pull request",
    "IssuesEvent": "Updated an issue",
    "IssueCommentEvent": "Commented on an issue",
    "WatchEvent": "Starred a repository",
    "ForkEvent": "Forked a repository",
    "ReleaseEvent": "Published a release",
    "PublicEvent": "Made a repository public",
    "CommitCommentEvent": "Commented on a commit",
}


class GitHubSync:
    def __init__(self, username: str, token: str = ""):
        self.username = username
        headers = {
            "Accept": "application/vnd.github+json",
            "User-Agent": "aman-dev-public-sync",
            "X-GitHub-Api-Version": "2022-11-28",
        }
        if token:
            headers["Authorization"] = f"Bearer {token}"
        self.client = httpx.Client(
            base_url="https://api.github.com",
            headers=headers,
            timeout=20,
            follow_redirects=False,
        )

    def close(self) -> None:
        self.client.close()

    def _get(self, path: str, params: dict | None = None) -> httpx.Response:
        response = self.client.get(path, params=params)
        response.raise_for_status()
        return response

    def fetch(self) -> dict:
        user = self._get(f"/users/{self.username}").json()
        if (user.get("login") or "").lower() != self.username.lower():
            raise RuntimeError("GitHub user payload did not match the configured login")

        repos_payload = self._get(
            f"/users/{self.username}/repos",
            params={"per_page": 100, "type": "owner", "sort": "updated"},
        ).json()
        if not isinstance(repos_payload, list):
            raise RuntimeError("Unexpected repository list")

        kept = []
        skipped_private = 0
        for repo in repos_payload:
            if repo.get("private") is True:
                skipped_private += 1
                continue
            if not accept_repo(repo, self.username):
                continue
            readme = self._readme(repo["name"])
            kept.append(self._repo_row(repo, readme))

        events = self._events()
        return {
            "profile": self._profile_row(user),
            "repos": kept,
            "events": events,
            "skipped_private": skipped_private,
        }

    def _profile_row(self, user: dict) -> dict:
        login = user["login"]
        if not NAME_RE.match(login):
            raise RuntimeError("unsafe login")
        return {
            "login": login,
            "name": (user.get("name") or login)[:120],
            "company": (user.get("company") or "")[:120] or None,
            "bio": redact(user.get("bio") or "", 300) or None,
            "location": (user.get("location") or "")[:120] or None,
            "avatar_url": safe_http_url(user.get("avatar_url")),
            "html_url": f"https://github.com/{login}",
            "public_repos": int(user.get("public_repos") or 0),
            "followers": int(user.get("followers") or 0),
            "following": int(user.get("following") or 0),
            "hireable": bool(user.get("hireable")),
            "github_created_at": user.get("created_at"),
        }

    def _repo_row(self, repo: dict, readme: str | None) -> dict:
        name = repo["name"]
        excerpt = None
        if readme:
            plain = _readme_plain(readme)
            excerpt = redact(plain, 700)
        return {
            "id": int(repo["id"]),
            "name": name,
            "description": redact(repo.get("description") or "", 300) or None,
            "language": (repo.get("language") or "")[:40] or None,
            "stars": int(repo.get("stargazers_count") or 0),
            "forks": int(repo.get("forks_count") or 0),
            "is_fork": bool(repo.get("fork")),
            "homepage": safe_http_url(repo.get("homepage")),
            "html_url": github_repo_url(self.username, name),
            "pushed_at": repo.get("pushed_at"),
            "updated_at": repo.get("updated_at"),
            "readme_excerpt": excerpt,
            "readme_body": redact(readme, 6000) if readme else None,
        }

    def _readme(self, name: str) -> str | None:
        response = self.client.get(
            f"/repos/{self.username}/{name}/readme",
            headers={"Accept": "application/vnd.github+json"},
        )
        if response.status_code == 404:
            return None
        if response.status_code != 200:
            log.info("readme skipped status=%s repo=%s", response.status_code, name)
            return None
        payload = response.json()
        if payload.get("encoding") != "base64" or not payload.get("content"):
            return None
        try:
            raw = base64.b64decode(payload["content"], validate=False)
        except ValueError:
            return None
        return raw.decode("utf-8", errors="replace")

    def _events(self) -> list[dict]:
        response = self.client.get(
            f"/users/{self.username}/events/public",
            params={"per_page": 30},
        )
        if response.status_code != 200:
            log.info("public events skipped status=%s", response.status_code)
            return None
        events = []
        for event in response.json():
            if not isinstance(event, dict):
                continue
            event_id = str(event.get("id") or "")
            event_type = str(event.get("type") or "")
            repo_name = str((event.get("repo") or {}).get("name") or "")
            created = event.get("created_at")
            if not event_id.isdigit() or not created or "/" not in repo_name:
                continue
            summary = EVENT_SUMMARY.get(event_type, "Public activity")
            payload = event.get("payload") or {}
            if event_type == "PushEvent":
                size = payload.get("size")
                if isinstance(size, int) and 0 < size < 100:
                    summary = f"Pushed {size} commit" + ("s" if size != 1 else "")
            events.append(
                {
                    "id": event_id,
                    "event_type": event_type[:40],
                    "repo_name": repo_name[:140],
                    "summary": summary,
                    "created_at": created,
                }
            )
        return events


def _readme_plain(readme: str) -> str:
    lines = []
    for line in readme.splitlines():
        stripped = line.strip()
        if stripped.startswith("![") or stripped.startswith("<"):
            continue
        lines.append(line)
    return "\n".join(lines).strip()


def apply_snapshot(session: Session, snapshot: dict, knowledge_dir) -> None:
    now = datetime.now(timezone.utc)
    profile = snapshot["profile"]
    session.execute(
        text(
            """
            INSERT INTO profile (
              login, name, company, bio, location, avatar_url, html_url,
              public_repos, followers, following, hireable, github_created_at, fetched_at
            ) VALUES (
              :login, :name, :company, :bio, :location, :avatar_url, :html_url,
              :public_repos, :followers, :following, :hireable, :github_created_at, :fetched_at
            )
            ON CONFLICT (login) DO UPDATE SET
              name = EXCLUDED.name,
              company = EXCLUDED.company,
              bio = EXCLUDED.bio,
              location = EXCLUDED.location,
              avatar_url = EXCLUDED.avatar_url,
              html_url = EXCLUDED.html_url,
              public_repos = EXCLUDED.public_repos,
              followers = EXCLUDED.followers,
              following = EXCLUDED.following,
              hireable = EXCLUDED.hireable,
              github_created_at = EXCLUDED.github_created_at,
              fetched_at = EXCLUDED.fetched_at
            """
        ),
        {**profile, "fetched_at": now},
    )

    session.execute(text("DELETE FROM repos"))

    for repo in snapshot["repos"]:
        session.execute(
            text(
                """
                INSERT INTO repos (
                  id, name, description, language, stars, forks, is_fork, homepage,
                  html_url, pushed_at, updated_at, readme_excerpt, fetched_at
                ) VALUES (
                  :id, :name, :description, :language, :stars, :forks, :is_fork, :homepage,
                  :html_url, :pushed_at, :updated_at, :readme_excerpt, :fetched_at
                )
                ON CONFLICT (id) DO UPDATE SET
                  name = EXCLUDED.name,
                  description = EXCLUDED.description,
                  language = EXCLUDED.language,
                  stars = EXCLUDED.stars,
                  forks = EXCLUDED.forks,
                  is_fork = EXCLUDED.is_fork,
                  homepage = EXCLUDED.homepage,
                  html_url = EXCLUDED.html_url,
                  pushed_at = EXCLUDED.pushed_at,
                  updated_at = EXCLUDED.updated_at,
                  readme_excerpt = EXCLUDED.readme_excerpt,
                  fetched_at = EXCLUDED.fetched_at
                """
            ),
            {**{k: v for k, v in repo.items() if k != "readme_body"}, "fetched_at": now},
        )

    if snapshot["events"] is not None:
        session.execute(text("DELETE FROM activity"))
        for event in snapshot["events"]:
            session.execute(
                text(
                    """
                    INSERT INTO activity (id, event_type, repo_name, summary, created_at)
                    VALUES (:id, :event_type, :repo_name, :summary, :created_at)
                    """
                ),
                event,
            )

    session.execute(text("DELETE FROM documents"))
    for doc in _documents(snapshot, knowledge_dir):
        session.execute(
            text(
                """
                INSERT INTO documents (slug, title, body, source_type, source_ref, visibility)
                VALUES (:slug, :title, :body, :source_type, :source_ref, 'public')
                """
            ),
            doc,
        )

    session.execute(
        text(
            """
            UPDATE sync_state SET
              last_synced_at = :now,
              last_status = 'ok',
              last_error = NULL,
              repo_count = :repo_count,
              skipped_private = :skipped_private
            WHERE id = 1
            """
        ),
        {
            "now": now,
            "repo_count": len(snapshot["repos"]),
            "skipped_private": snapshot["skipped_private"],
        },
    )


def _documents(snapshot: dict, knowledge_dir) -> list[dict]:
    docs = []
    profile = snapshot["profile"]
    bits = [
        profile.get("name"),
        profile.get("bio"),
        profile.get("company"),
        profile.get("location"),
        f"GitHub login {profile['login']}",
        f"Public repositories: {profile['public_repos']}",
    ]
    docs.append(
        {
            "slug": "profile",
            "title": "GitHub profile",
            "body": redact(". ".join(bit for bit in bits if bit), 2000),
            "source_type": "profile",
            "source_ref": profile["html_url"],
        }
    )
    docs.extend(knowledge_documents(knowledge_dir))
    for repo in snapshot["repos"]:
        parts = [repo["name"], repo.get("description") or "", repo.get("language") or ""]
        if repo.get("readme_body"):
            parts.append(repo["readme_body"])
        docs.append(
            {
                "slug": f"repo-{repo['name']}",
                "title": repo["name"],
                "body": redact("\n".join(part for part in parts if part), 6000),
                "source_type": "repo",
                "source_ref": repo["html_url"],
            }
        )
    return docs


def knowledge_documents(knowledge_dir) -> list[dict]:
    docs = []
    if not knowledge_dir.exists():
        return docs
    for path in sorted(knowledge_dir.glob("*.md")):
        text_body = path.read_text(encoding="utf-8")
        title = path.stem.replace("-", " ").title()
        for line in text_body.splitlines():
            if line.startswith("# "):
                title = line[2:].strip()
                break
        docs.append(
            {
                "slug": f"knowledge-{path.stem}",
                "title": title[:140],
                "body": redact(text_body, 6000),
                "source_type": "knowledge",
                "source_ref": path.name,
            }
        )
    return docs


def reindex_knowledge(session: Session) -> int:
    docs = knowledge_documents(settings.knowledge_dir)
    session.execute(text("DELETE FROM documents WHERE source_type = 'knowledge'"))
    for doc in docs:
        session.execute(
            text(
                """
                INSERT INTO documents (slug, title, body, source_type, source_ref, visibility)
                VALUES (:slug, :title, :body, :source_type, :source_ref, 'public')
                """
            ),
            doc,
        )
    session.commit()
    return len(docs)


def sync_public(session: Session) -> dict:
    worker = GitHubSync(settings.github_username, settings.github_token)
    try:
        snapshot = worker.fetch()
    finally:
        worker.close()
    apply_snapshot(session, snapshot, settings.knowledge_dir)
    session.commit()
    log.info(
        "synced public repos=%s skipped_private=%s",
        len(snapshot["repos"]),
        snapshot["skipped_private"],
    )
    return {
        "repos": len(snapshot["repos"]),
        "skipped_private": snapshot["skipped_private"],
    }


def mark_sync_failed(session: Session, message: str) -> None:
    session.execute(
        text(
            """
            UPDATE sync_state SET last_status = 'error', last_error = :message WHERE id = 1
            """
        ),
        {"message": message[:300]},
    )
    session.commit()
