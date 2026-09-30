import { NextRequest } from "next/server";

export const runtime = "nodejs";

type HistoryItem = { role: "user" | "assistant"; content: string };

export async function POST(req: NextRequest) {
  let body: { message?: unknown; history?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ detail: "Unreadable question." }, { status: 400 });
  }

  if (typeof body.message !== "string" || body.message.trim().length === 0 || body.message.length > 1500) {
    return Response.json({ detail: "Ask something about the public record." }, { status: 400 });
  }

  const history: HistoryItem[] = [];
  if (Array.isArray(body.history)) {
    for (const item of body.history.slice(-6)) {
      if (!item || typeof item !== "object") continue;
      const candidate = item as { role?: unknown; content?: unknown };
      if (
        (candidate.role === "user" || candidate.role === "assistant") &&
        typeof candidate.content === "string"
      ) {
        history.push({ role: candidate.role, content: candidate.content.slice(0, 1200) });
      }
    }
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const base = process.env.API_INTERNAL_URL || "http://127.0.0.1:8000";
  const upstream = await fetch(`${base}/v1/chat`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": ip.slice(0, 64),
    },
    body: JSON.stringify({ message: body.message, history }),
  });

  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      "content-type": upstream.headers.get("content-type") || "application/json",
      "cache-control": "no-cache, no-transform",
      "x-accel-buffering": "no",
      "x-content-type-options": "nosniff",
    },
  });
}
