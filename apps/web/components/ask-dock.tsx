"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { safeGithubHref } from "@/lib/profile";

type Source = { title: string; source_type: string; source_ref: string };
type Turn = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "Where does Aman work now?",
  "What did he build at Accenture?",
  "What is engineering-continuity-graph?",
];

export function AskDock({ provider }: { provider: "ollama" | "gemini" }) {
  const [value, setValue] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState<Source[]>([]);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [open, setOpen] = useState(false);
  const history = useRef<Turn[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "/" && document.activeElement?.tagName !== "INPUT") {
        event.preventDefault();
        inputRef.current?.focus();
      }
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function ask(question: string) {
    const message = question.trim();
    if (!message || pending) return;
    setPending(true);
    setOpen(true);
    setError("");
    setAnswer("");
    setSources([]);
    setValue("");
    let assembled = "";
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          message,
          history: history.current.slice(-4),
        }),
      });
      if (!response.ok || !response.body) {
        const payload = (await response.json().catch(() => null)) as { detail?: string } | null;
        setError(payload?.detail || "The public record could not answer.");
        return;
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      const consume = (chunk: string) => {
        const frames = chunk.split("\n\n");
        const rest = frames.pop() || "";
        for (const frame of frames) {
          const line = frame.split("\n").find((item) => item.startsWith("data: "));
          if (!line) continue;
          const data = JSON.parse(line.slice(6)) as {
            type: string;
            text?: string;
            detail?: string;
            sources?: Source[];
          };
          if (data.type === "sources" && data.sources) setSources(data.sources);
          if (data.type === "token" && data.text) {
            assembled += data.text;
            setAnswer(assembled);
          }
          if (data.type === "error") setError(data.detail || "The model did not answer.");
        }
        return rest;
      };
      while (true) {
        const { done, value: chunk } = await reader.read();
        if (done) break;
        buffer += decoder.decode(chunk, { stream: true });
        buffer = consume(buffer);
      }
      if (buffer.trim()) consume(`${buffer}\n\n`);
      if (assembled) {
        history.current = [
          ...history.current,
          { role: "user" as const, content: message },
          { role: "assistant" as const, content: assembled },
        ].slice(-6);
      }
    } catch {
      setError("The model is not answering.");
    } finally {
      setPending(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void ask(value);
  }

  return (
    <div className="body">
      <p>
        {provider === "gemini"
          ? "Public record only. Five questions a day from this address."
          : "Public record only. On this machine. Five questions a day from this address."}
      </p>
      {(open || pending) && (
        <p className="answer" role="status" aria-live="polite">
          {answer || (pending ? "Reading…" : "No answer came back.")}
          {error ? <span className="err"> {error}</span> : null}
        </p>
      )}
      {sources.length > 0 && (
        <div className="sources">
          {sources.map((source) => {
            const href = safeGithubHref(source.source_ref);
            return href ? (
              <a key={source.source_ref} href={href} target="_blank" rel="noreferrer">
                {source.title}
              </a>
            ) : (
              <span key={source.source_ref}>{source.title}</span>
            );
          })}
        </div>
      )}
      <form onSubmit={onSubmit}>
        <label className="sr-only" htmlFor="ask">
          Ask the public record
        </label>
        <input
          id="ask"
          ref={inputRef}
          value={value}
          placeholder="Ask anything public"
          maxLength={1500}
          onChange={(event) => setValue(event.target.value)}
          autoComplete="off"
        />
        <button type="submit" disabled={pending || value.trim().length === 0}>
          {pending ? "…" : "Ask"}
        </button>
      </form>
      <div className="suggest">
        {SUGGESTIONS.map((item) => (
          <button
            key={item}
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => void ask(item)}
            disabled={pending}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}
