export const LOGIN = "mohdaman892";

export type Repo = {
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  forks: number;
  is_fork: boolean;
  homepage: string | null;
  html_url: string;
  pushed_at: string | null;
  updated_at: string | null;
  readme_excerpt: string | null;
};

export type Snapshot = {
  profile: {
    login: string;
    name: string | null;
    company: string | null;
    bio: string | null;
    location: string | null;
    avatar_url: string | null;
    html_url: string;
    public_repos: number;
    followers: number;
    following: number;
    hireable: boolean;
    github_created_at: string | null;
  } | null;
  repos: Repo[];
  events: {
    event_type: string;
    repo_name: string;
    summary: string;
    created_at: string;
  }[];
  languages: { name: string; count: number }[];
  sync: {
    last_synced_at: string | null;
    last_status: string | null;
    repo_count: number;
  } | null;
  assistant?: string;
};

export function safeEventHref(repoName: string): string | null {
  const match = /^([A-Za-z0-9._-]+)\/([A-Za-z0-9._-]+)$/.exec(repoName);
  if (!match) return null;
  return `https://github.com/${match[1]}/${match[2]}`;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function safeGithubHref(ref: string): string | null {
  const profile = `https://github.com/${LOGIN}`;
  if (ref === profile) return profile;
  const prefix = `${profile}/`;
  if (!ref.startsWith(prefix)) return null;
  const name = ref.slice(prefix.length);
  if (!/^[A-Za-z0-9._-]+$/.test(name)) return null;
  return prefix + name;
}

export async function loadSnapshot(): Promise<Snapshot | null> {
  const base = process.env.API_INTERNAL_URL || "http://127.0.0.1:8000";
  try {
    const response = await fetch(`${base}/v1/snapshot`, { cache: "no-store" });
    if (!response.ok) return null;
    return (await response.json()) as Snapshot;
  } catch {
    return null;
  }
}
