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
  };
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

export const FALLBACK_REPOS: Repo[] = [
  {
    name: "engineering-continuity-graph",
    description: "Local MCP memory for engineering sessions",
    language: "Python",
    stars: 0,
    forks: 0,
    is_fork: false,
    homepage: null,
    html_url: "https://github.com/mohdaman892/engineering-continuity-graph",
    pushed_at: "2026-09-30T09:19:35Z",
    updated_at: "2026-09-30T09:19:39Z",
    readme_excerpt: null,
  },
  {
    name: "proxy-dashboard",
    description: "Web dashboard and proxy management interface",
    language: "JavaScript",
    stars: 0,
    forks: 0,
    is_fork: false,
    homepage: null,
    html_url: "https://github.com/mohdaman892/proxy-dashboard",
    pushed_at: "2026-08-02T20:58:18Z",
    updated_at: "2026-08-02T20:58:28Z",
    readme_excerpt: null,
  },
  {
    name: "fuel-route-optimizer",
    description:
      "A Django REST API that calculates the most cost-effective refueling stops along a route within the USA. It optimizes fuel costs based on station prices, vehicle range, and routing data while returning the route map, recommended fuel stops, and estimated trip fuel cost.",
    language: "Python",
    stars: 0,
    forks: 0,
    is_fork: false,
    homepage: null,
    html_url: "https://github.com/mohdaman892/fuel-route-optimizer",
    pushed_at: "2026-07-29T18:00:19Z",
    updated_at: "2026-07-29T18:00:58Z",
    readme_excerpt: null,
  },
  {
    name: "handshake-ai-task",
    description: "AI evaluation and agentic task orchestration platform",
    language: "Python",
    stars: 0,
    forks: 0,
    is_fork: false,
    homepage: null,
    html_url: "https://github.com/mohdaman892/handshake-ai-task",
    pushed_at: "2026-07-20T18:53:00Z",
    updated_at: "2026-07-20T18:53:58Z",
    readme_excerpt: null,
  },
  {
    name: "instagram-image-service-layer",
    description: "High-throughput asynchronous image processing service layer",
    language: "Python",
    stars: 0,
    forks: 0,
    is_fork: false,
    homepage: null,
    html_url: "https://github.com/mohdaman892/instagram-image-service-layer",
    pushed_at: "2026-05-07T18:15:26Z",
    updated_at: "2026-05-07T18:17:24Z",
    readme_excerpt: null,
  },
  {
    name: "Live-Note-Sharing",
    description: "Simple local application to allow users to practice live coding or live note sharing",
    language: "JavaScript",
    stars: 0,
    forks: 0,
    is_fork: false,
    homepage: null,
    html_url: "https://github.com/mohdaman892/Live-Note-Sharing",
    pushed_at: "2026-03-25T06:05:26Z",
    updated_at: "2026-03-25T06:05:29Z",
    readme_excerpt: null,
  },
  {
    name: "AI-Powered-Notes-App",
    description: "Intelligent note-taking application powered by LLM summaries",
    language: "Python",
    stars: 0,
    forks: 1,
    is_fork: false,
    homepage: null,
    html_url: "https://github.com/mohdaman892/AI-Powered-Notes-App",
    pushed_at: "2026-01-12T10:56:57Z",
    updated_at: "2026-01-12T10:57:01Z",
    readme_excerpt: null,
  },
  {
    name: "Pydantic-AI-learning",
    description: "Repository for documenting the learning and patterns of Pydantic AI",
    language: "Python",
    stars: 0,
    forks: 0,
    is_fork: false,
    homepage: null,
    html_url: "https://github.com/mohdaman892/Pydantic-AI-learning",
    pushed_at: "2025-07-20T15:05:54Z",
    updated_at: "2025-07-20T15:05:54Z",
    readme_excerpt: null,
  },
  {
    name: "File-System",
    description: "A simple file system based on python cli",
    language: "Python",
    stars: 0,
    forks: 0,
    is_fork: false,
    homepage: null,
    html_url: "https://github.com/mohdaman892/File-System",
    pushed_at: "2025-05-02T05:38:24Z",
    updated_at: "2025-05-02T05:38:27Z",
    readme_excerpt: null,
  },
  {
    name: "social_media_web_app",
    description: "Social media web application built with modern web technologies",
    language: "JavaScript",
    stars: 0,
    forks: 0,
    is_fork: false,
    homepage: null,
    html_url: "https://github.com/mohdaman892/social_media_web_app",
    pushed_at: "2024-08-16T21:44:24Z",
    updated_at: "2024-08-16T21:44:27Z",
    readme_excerpt: null,
  },
  {
    name: "Machine-Learning-Practice",
    description: "Repository for uploading code during my attempt in learning ML algorithms",
    language: "Python",
    stars: 0,
    forks: 0,
    is_fork: false,
    homepage: null,
    html_url: "https://github.com/mohdaman892/Machine-Learning-Practice",
    pushed_at: "2024-06-30T13:45:15Z",
    updated_at: "2024-06-30T13:45:19Z",
    readme_excerpt: null,
  },
  {
    name: "Data-Structures",
    description: "Core data structures and algorithms implementations in C++",
    language: "C++",
    stars: 0,
    forks: 0,
    is_fork: false,
    homepage: null,
    html_url: "https://github.com/mohdaman892/Data-Structures",
    pushed_at: "2021-06-16T07:43:25Z",
    updated_at: "2021-06-16T07:43:28Z",
    readme_excerpt: null,
  },
  {
    name: "Snake_C",
    description: "An interactive and simple classic snake game coded with love in C language.",
    language: "C",
    stars: 0,
    forks: 0,
    is_fork: false,
    homepage: null,
    html_url: "https://github.com/mohdaman892/Snake_C",
    pushed_at: "2020-10-28T10:07:50Z",
    updated_at: "2020-10-28T10:07:52Z",
    readme_excerpt: null,
  },
  {
    name: "Meal-Ordering-RDSO",
    description: "A food ordering app for RDSO",
    language: "Java",
    stars: 0,
    forks: 0,
    is_fork: false,
    homepage: null,
    html_url: "https://github.com/mohdaman892/Meal-Ordering-RDSO",
    pushed_at: "2019-06-28T13:59:52Z",
    updated_at: "2019-06-28T13:59:53Z",
    readme_excerpt: null,
  },
];

export const FALLBACK_PROFILE = {
  login: LOGIN,
  name: "Mohd Aman",
  company: "NatWest Group",
  bio: "Senior Software Engineer · AI Agents, Generative AI, Platform Engineering",
  location: "Bengaluru",
  avatar_url: "https://avatars.githubusercontent.com/u/38840807?v=4",
  html_url: `https://github.com/${LOGIN}`,
  public_repos: 19,
  followers: 4,
  following: 5,
  hireable: true,
  github_created_at: "2018-04-29T18:04:14Z",
};

export const FALLBACK_SNAPSHOT: Snapshot = {
  profile: FALLBACK_PROFILE,
  repos: FALLBACK_REPOS,
  events: [],
  languages: [
    { name: "Python", count: 8 },
    { name: "JavaScript", count: 3 },
    { name: "C++", count: 1 },
    { name: "C", count: 1 },
    { name: "Java", count: 1 },
  ],
  sync: {
    last_synced_at: new Date().toISOString(),
    last_status: "ok",
    repo_count: FALLBACK_REPOS.length,
  },
  assistant: process.env.GEMINI_API_KEY ? "gemini" : "ollama",
};

export async function loadSnapshot(): Promise<Snapshot> {
  // 1. If API_INTERNAL_URL is configured, try internal backend with a 3s timeout
  if (process.env.API_INTERNAL_URL) {
    let base = process.env.API_INTERNAL_URL.trim();
    if (!base.startsWith("http://") && !base.startsWith("https://")) {
      base = `https://${base}`;
    }
    try {
      const response = await fetch(`${base}/v1/snapshot`, {
        cache: "no-store",
        signal: AbortSignal.timeout(3000),
      });
      if (response.ok) {
        const data = (await response.json()) as Snapshot;
        if (data?.profile?.login) {
          return {
            ...data,
            profile: data.profile,
            repos: Array.isArray(data.repos) && data.repos.length > 0 ? data.repos : FALLBACK_REPOS,
            assistant: data.assistant || (process.env.GEMINI_API_KEY ? "gemini" : "ollama"),
          };
        }
      }
    } catch {
      // Fall through to GitHub API
    }
  }

  // 2. Fetch directly from GitHub Public API with 1-hour ISR cache
  try {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "User-Agent": "aman-dev",
    };
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${LOGIN}`, {
        headers,
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(4000),
      }),
      fetch(`https://api.github.com/users/${LOGIN}/repos?per_page=100&type=owner&sort=pushed`, {
        headers,
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(4000),
      }),
    ]);

    if (userRes.ok && reposRes.ok) {
      const u = await userRes.json();
      const rList = await reposRes.json();

      if (Array.isArray(rList) && u?.login) {
        const repos: Repo[] = rList.map((r: any) => ({
          name: r.name,
          description: r.description ?? null,
          language: r.language ?? null,
          stars: Number(r.stargazers_count ?? 0),
          forks: Number(r.forks_count ?? 0),
          is_fork: Boolean(r.fork),
          homepage: r.homepage ?? null,
          html_url: r.html_url,
          pushed_at: r.pushed_at ?? null,
          updated_at: r.updated_at ?? null,
          readme_excerpt: null,
        }));

        const languagesMap: Record<string, number> = {};
        for (const r of repos) {
          if (r.language && !r.is_fork) {
            languagesMap[r.language] = (languagesMap[r.language] || 0) + 1;
          }
        }
        const languages = Object.entries(languagesMap)
          .map(([name, count]) => ({ name, count }))
          .sort((a, b) => b.count - a.count);

        return {
          profile: {
            login: u.login,
            name: u.name || FALLBACK_PROFILE.name,
            company: u.company || FALLBACK_PROFILE.company,
            bio: u.bio || FALLBACK_PROFILE.bio,
            location: u.location || FALLBACK_PROFILE.location,
            avatar_url: u.avatar_url || FALLBACK_PROFILE.avatar_url,
            html_url: u.html_url || `https://github.com/${LOGIN}`,
            public_repos: Number(u.public_repos || repos.length),
            followers: Number(u.followers || 0),
            following: Number(u.following || 0),
            hireable: Boolean(u.hireable ?? true),
            github_created_at: u.created_at ?? null,
          },
          repos: repos.length > 0 ? repos : FALLBACK_REPOS,
          events: [],
          languages,
          sync: {
            last_synced_at: new Date().toISOString(),
            last_status: "github_api",
            repo_count: repos.length,
          },
          assistant: process.env.GEMINI_API_KEY ? "gemini" : "ollama",
        };
      }
    }
  } catch {
    // Fall through to fallback snapshot
  }

  // 3. Fallback: verified static snapshot
  return FALLBACK_SNAPSHOT;
}
