import { AskDock } from "@/components/ask-dock";
import { Clock, Walker } from "@/components/windows";
import { career } from "@/lib/career";
import { formatDate, loadSnapshot, safeGithubHref, type Repo } from "@/lib/profile";

export const dynamic = "force-dynamic";

export default async function Page() {
  const snapshot = await loadSnapshot();
  if (!snapshot?.profile) {
    return (
      <main className="empty">
        <div>
          <p className="kicker">aman.dev</p>
          <h1>Public record loading.</h1>
        </div>
      </main>
    );
  }

  const { profile, repos } = snapshot;
  const projects = repos.filter((repo) => repo.name !== profile.login && !repo.is_fork);
  const shown = projects.slice(0, 6);

  return (
    <>
      <header className="top">
        <a className="mark" href="#top">
          aman.dev
        </a>
        <nav>
          <a href="#field">Field</a>
          <a href="#record">Record</a>
          <a href="#skills">Skills</a>
          <a href="#work">Work</a>
          <a href="#ask">Ask</a>
          <a href="/mohd-aman-resume.pdf" download>
            Resume
          </a>
        </nav>
      </header>

      <main id="top">
        <section className="statement">
          <p className="kicker">
            Mohd Aman · {career.location}
            {profile.hireable ? " · open to work" : ""}
          </p>
          <h1>I build intelligent systems.</h1>
          <p className="sub">
            {career.now.title} at {career.now.org}. Python, FastAPI, and the public work on GitHub.
          </p>
          <div className="actions">
            <a className="go" href="#ask">
              Ask the record
            </a>
            <a className="go" href="/mohd-aman-resume.pdf" download>
              Resume
            </a>
          </div>
        </section>

        <section className="field" id="field">
          <div className="stage">
            <article className="win now">
              <header>
                <span>Now 1.1</span>
                <span>01</span>
              </header>
              <div className="body">
                <h2>{career.now.org}</h2>
                <p>{career.now.title}</p>
                <p>
                  {career.now.place} · {career.now.when}
                </p>
              </div>
            </article>

            <article className="win time">
              <header>
                <span>Clock</span>
                <span>IST</span>
              </header>
              <div className="body">
                <Clock />
              </div>
            </article>

            <article className="win repos">
              <header>
                <span>Public repos</span>
                <span>{projects.length}</span>
              </header>
              <div className="body">
                <h2>{shown[0]?.name ?? "GitHub"}</h2>
                <div className="tags">
                  {[...new Set(shown.map((repo) => repo.language).filter(Boolean))]
                    .slice(0, 4)
                    .map((language) => (
                      <span key={language}>{language}</span>
                    ))}
                </div>
              </div>
            </article>

            <article className="win signal">
              <header>
                <span>Signal</span>
                <span>live</span>
              </header>
              <div className="body">
                <p>A small trace. Not a contribution graph.</p>
                <Walker />
              </div>
            </article>

            <article className="win ask" id="ask">
              <header>
                <span>Ask Aman</span>
                <span>{snapshot.assistant === "gemini" ? "gemini" : "ollama"}</span>
              </header>
              <AskDock provider={snapshot.assistant === "gemini" ? "gemini" : "ollama"} />
            </article>
          </div>
        </section>

        <section className="sheet" id="record">
          <h2>Record</h2>
          {career.roles.map((role) => (
            <details className="role" key={`${role.org}-${role.when}`}>
              <summary className="row">
                <span className="when">{role.when}</span>
                <strong>
                  {role.title}
                  <br />
                  <span>{role.org}</span>
                </strong>
                <span>{role.place}</span>
              </summary>
              {role.points.length > 0 && (
                <ul>
                  {role.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              )}
            </details>
          ))}
          <p className="sub" style={{ marginTop: "1.4rem" }}>
            <a href={`mailto:${career.email}`}>{career.email}</a>
            {" · "}
            <a href={`tel:${career.phone}`}>{career.phone}</a>
            {" · "}
            <a href={career.linkedin}>LinkedIn</a>
          </p>
        </section>

        <section className="sheet" id="skills" style={{ paddingTop: 0 }}>
          <h2>Skills</h2>
          {career.skills.map((group) => (
            <div className="skill" key={group.label}>
              <span>{group.label}</span>
              <p>{group.items.join(" · ")}</p>
            </div>
          ))}
          <a className="download" href="/mohd-aman-resume.pdf" download>
            Download resume
          </a>
        </section>

        <section className="sheet" id="work" style={{ paddingTop: 0 }}>
          <h2>Work</h2>
          {shown.map((repo) => (
            <RepoRow key={repo.name} repo={repo} />
          ))}
          <p className="foot">
            <a href={profile.html_url}>{profile.public_repos} public repositories on GitHub</a>
          </p>
        </section>
      </main>
    </>
  );
}

function RepoRow({ repo }: { repo: Repo }) {
  const href = safeGithubHref(repo.html_url);
  const inner = (
    <>
      <span>{repo.language || "—"}</span>
      <strong>{repo.name}</strong>
      <span>{formatDate(repo.pushed_at)}</span>
    </>
  );
  return href ? (
    <a className="row" href={href}>
      {inner}
    </a>
  ) : (
    <div className="row">{inner}</div>
  );
}
