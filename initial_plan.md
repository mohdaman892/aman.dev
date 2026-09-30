Ahhh — okay, **that changes the naming completely**.

You're not building a résumé site. You're building an **AI engineer identity + live engineering profile**. The site itself should almost be a demonstration of your AI/engineering ability.

I'd think about it as:

> **“This website is itself an AI product.”**

### Naming

For that positioning, I'd move away from `aman.dev` and toward names that communicate **AI + engineering + builder** immediately.

My strongest options:

* **aman.ai** — brutally simple, if you can get it
* **aman.build** — probably my favorite overall
* **aman.engineer** — very clear positioning
* **amanlabs.ai** — AI-builder identity
* **aman.systems** — AI infrastructure / backend angle
* **amanintelligence.ai** — more ambitious, perhaps too corporate
* **amanx.ai** — futuristic but less descriptive
* **buildwithaman.ai** — personal + AI
* **amanagents.ai** — great if you lean heavily into agents
* **amanstack.ai** — engineering-oriented
* **amanlabs.dev** — broad enough to survive future career evolution

But there's another approach I like even more:

### Make the brand a concept, not just your name

Something like:

**Aman // AI Engineer**

Domain:
`aman.build`

Hero:

> **I build intelligent systems.**
> AI Engineer · Backend Engineer · Systems Builder

Then the website itself demonstrates it.

---

# And yes — your actual idea is VERY good

I'd build the portfolio as a small AI platform rather than a static portfolio.

Something like:

```text
                    AMAN.BUILD
                         │
       ┌─────────────────┼─────────────────┐
       │                 │                 │
    Projects          GitHub            About
       │                 │                 │
       └─────────────────┼─────────────────┘
                         │
                    AI ASSISTANT
                         │
                  "Ask Aman anything"
                         │
             ┌───────────┴───────────┐
             │                       │
        Personal KB              GitHub Data
             │                       │
             └───────────┬───────────┘
                         │
                       RAG
                         │
                    Free LLM API
```

And the really cool part:

## The portfolio continuously updates itself

Instead of manually writing:

> "I have worked with Python, FastAPI, AWS..."

GitHub becomes the source of truth.

Your site could automatically pull:

* repositories
* languages
* commits
* PRs
* issues
* stars
* contribution graph
* releases
* recent activity
* pinned projects
* README content
* GitHub profile
* OSS contributions

Then your portfolio can say things like:

> **Currently building**
>
> `ai-observability`
>
> Python · FastAPI · PostgreSQL · Redis · LLMs
>
> Updated **2 hours ago**

That's substantially more convincing than a résumé.

---

# The AI bot is where I'd make it interesting

Don't build a complicated RAG architecture.

You genuinely don't need it.

I'd make:

```text
User
 │
 ▼
Chat UI
 │
 ▼
FastAPI
 │
 ├── retrieve relevant documents
 │
 ├── retrieve GitHub information
 │
 └── construct context
 │
 ▼
Free LLM
 │
 ▼
Streaming response
```

Your knowledge base could contain:

```text
/about.md
/experience.md
/projects.md
/skills.md
/education.md
/github.md
/writing.md
```

Plus dynamically fetched GitHub information.

For example:

> **Visitor:** What has Aman built recently?

Bot retrieves:

```text
projects.md
+
GitHub repositories
+
recent commits
```

and answers naturally.

---

# The killer feature

I'd actually make the bot **cite the source**.

For example:

> Aman has recently been working on AI observability and developer infrastructure, particularly around FastAPI, LLM applications and distributed systems.
>
> **Sources**
> `ai-observability` · GitHub
> `Aman's Projects` · Portfolio

Now it feels like a legitimate RAG application rather than a chatbot bolted onto a portfolio.

---

# Tech stack I'd use for you

Given your existing preferences, this is almost tailor-made:

### Frontend

**Next.js + React + Tailwind**

with:

* Framer Motion
* shadcn/ui
* maybe Three.js/WebGL **very sparingly**
* Lenis for smooth scrolling
* modern typography
* dark-first design

### Backend

**FastAPI**

```text
FastAPI
 ├── /chat
 ├── /github
 ├── /projects
 └── /health
```

### Database

**PostgreSQL**

You don't need anything exotic.

### Vector search

Start with:

**pgvector**

So:

```text
Postgres
├── projects
├── github_repos
├── contributions
├── documents
└── embeddings
```

One database. Cheap. Simple.

### GitHub

GitHub API → scheduled sync.

Something like:

```text
GitHub
   ↓
GitHub API
   ↓
Sync Worker
   ↓
PostgreSQL
   ↓
Portfolio
```

And when a repo changes:

```text
GitHub webhook
      ↓
FastAPI
      ↓
update repo
      ↓
re-embed README/docs if required
```

---

# Free AI

You can absolutely do this without spending money.

I'd architect the LLM layer behind an interface:

```python
class LLMProvider:
    async def generate(self, messages):
        ...
```

Then:

```text
LLMProvider
   │
   ├── Gemini
   ├── Groq
   ├── OpenRouter
   └── Ollama
```

You can use whichever free tier is currently available.

And **Ollama as a fallback** is especially nice because you've already experimented with local models.

So your portfolio could theoretically run:

```text
                 AI Provider
                     │
          ┌──────────┴──────────┐
          │                     │
       Cloud                  Local
          │                     │
    Free API tier             Ollama
```

Zero mandatory LLM spend.

---

# But the UI is where I'd go absolutely nuts

Not "developer portfolio with some gradients."

More like:

### Opening screen

Black / near-black background.

Huge typography:

> **AMAN**
> **AI ENGINEER**

Then underneath:

> I build intelligent systems, developer infrastructure, and software that scales.

And tiny live indicators:

```text
● AVAILABLE
5 YEARS ENGINEERING
PYTHON · AI · SYSTEMS
```

Then perhaps a subtle animated neural/system visualization behind it.

---

## Then the site becomes interactive

Instead of:

> About Me

you have:

### `01 / SYSTEM`

A visual representation of your engineering stack.

```text
                    AI
                     │
         ┌───────────┼───────────┐
         │           │           │
       Agents       RAG        LLMOps
         │           │           │
         └───────────┼───────────┘
                     │
                 Backend
                     │
         ┌───────────┼───────────┐
       Python      FastAPI     Postgres
```

Hovering a technology could reveal actual projects you've used it in.

That's **much more convincing** than a 40-item skills list.

---

# Then GitHub becomes a living section

Something like:

### `02 / ACTIVITY`

```text
GITHUB

● 312 commits this year
● 14 repositories
● 8 active projects
● 3 open-source contributions

        ┌──────────────────────────┐
        │ ░ ░ █ ░ █ █ ░ ░ █ ░ █   │
        │ ░ █ █ ░ █ ░ █ █ █ ░ ░   │
        │ █ █ ░ █ █ █ ░ █ ░ █ █   │
        └──────────────────────────┘
```

And clicking a project opens a beautiful project case study.

---

# Then your AI agent

This should probably be the **signature interaction**.

Bottom-right:

```text
┌──────────────────────────────┐
│  ✦ Ask Aman                  │
│                              │
│  Ask me about my experience, │
│  projects or engineering...  │
│                              │
│  > What AI projects has      │
│    Aman built?               │
└──────────────────────────────┘
```

But don't make it look like ChatGPT.

Make it feel like **an interface to your engineering brain**.

For example:

> **Visitor:** Does Aman have experience with distributed systems?

Then:

> **AMAN AI**
>
> Yes. His backend work includes...
>
> **Relevant work**
>
> `Project X` · FastAPI + Redis + Kafka
> `Project Y` · ECS + Envoy + AWS
>
> [View project →]

That's 🔥.

---

# One important architectural decision

**Don't make the website dependent on GitHub being available at page load.**

Use:

```text
GitHub API
     ↓
Background sync
     ↓
Postgres
     ↓
Next.js
```

rather than:

```text
Browser
 ↓
GitHub API
 ↓
Website
```

That gives you:

* faster website
* API resilience
* caching
* rate-limit protection
* historical data
* ability to augment GitHub data
* much cleaner architecture

And ironically, **the architecture itself becomes something you can showcase.**

---

# The portfolio could basically be your first AI engineering project

I'd structure the repo:

```text
aman-ai-portfolio/
│
├── apps/
│   ├── web/                 # Next.js
│   └── api/                 # FastAPI
│
├── packages/
│   ├── ui/
│   └── config/
│
├── services/
│   ├── github-sync/
│   └── embeddings/
│
├── data/
│   └── knowledge/
│
├── infra/
│   ├── docker/
│   └── terraform/
│
└── README.md
```

And the README itself could have an architecture diagram.

Then when an interviewer asks:

> "Have you actually built an AI application?"

You can literally send them the portfolio.

---

## And here's the positioning I'd use

Don't call yourself:

> **Software Engineer interested in AI**

That's weak positioning.

Use:

> **AI Engineer building intelligent systems, AI agents and scalable backend infrastructure.**

Your website then **proves the claim** rather than merely saying it.

### My pick for the brand:

# **AMAN.BUILD**

**Aman — AI Engineer**

> **Building intelligent systems at the intersection of AI, backend engineering and infrastructure.**

And the website itself becomes:

**GitHub-powered · RAG-enabled · continuously updated · open-source**

That's a portfolio I'd actually be excited to build.
