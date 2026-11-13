import { NextRequest } from "next/server";
import { SYSTEM_PROMPT, getPublicContext } from "@/lib/knowledge";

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

  // 1. If API_INTERNAL_URL is configured, try proxying to the backend
  if (process.env.API_INTERNAL_URL) {
    let base = process.env.API_INTERNAL_URL.trim();
    if (!base.startsWith("http://") && !base.startsWith("https://")) {
      base = `https://${base}`;
    }
    try {
      const upstream = await fetch(`${base}/v1/chat`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": ip.slice(0, 64),
        },
        body: JSON.stringify({ message: body.message, history }),
        signal: AbortSignal.timeout(12000),
      });

      if (upstream.ok && upstream.body) {
        return new Response(upstream.body, {
          status: upstream.status,
          headers: {
            "content-type": upstream.headers.get("content-type") || "text/event-stream",
            "cache-control": "no-cache, no-transform",
            "x-accel-buffering": "no",
            "x-content-type-options": "nosniff",
          },
        });
      }
    } catch {
      // Backend unavailable; continue to direct Gemini fallback
    }
  }

  // 2. Direct Gemini fallback if GEMINI_API_KEY is available
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (apiKey) {
    const model = process.env.GEMINI_MODEL?.trim() || "gemini-flash-lite-latest";
    const { contextText, sources } = getPublicContext();

    const contents = [
      ...history.map((h) => ({
        role: h.role === "assistant" ? "model" : "user",
        parts: [{ text: h.content }],
      })),
      {
        role: "user",
        parts: [
          {
            text: `public_context:\n${contextText}\n\nquestion:\n${body.message.trim()}`,
          },
        ],
      },
    ];

    try {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            contents,
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
            generationConfig: { temperature: 0.2, maxOutputTokens: 420 },
          }),
          signal: AbortSignal.timeout(20000),
        }
      );

      if (!geminiRes.ok || !geminiRes.body) {
        return Response.json(
          { detail: "Gemini did not answer. Please try again shortly." },
          { status: 503 }
        );
      }

      const encoder = new TextEncoder();
      const reader = geminiRes.body.getReader();
      const decoder = new TextDecoder();

      const stream = new ReadableStream({
        async start(controller) {
          // Emit initial sources
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: "sources", sources })}\n\n`)
          );

          let buffer = "";
          try {
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              buffer += decoder.decode(value, { stream: true });

              const lines = buffer.split("\n");
              buffer = lines.pop() || "";

              for (const line of lines) {
                if (!line.startsWith("data:")) continue;
                const raw = line.slice(5).trim();
                if (!raw || raw === "[DONE]") continue;

                try {
                  const data = JSON.parse(raw);
                  for (const candidate of data?.candidates || []) {
                    for (const part of candidate?.content?.parts || []) {
                      if (part.text && !part.thought) {
                        controller.enqueue(
                          encoder.encode(
                            `data: ${JSON.stringify({ type: "token", text: part.text })}\n\n`
                          )
                        );
                      }
                    }
                  }
                } catch {
                  // Ignore JSON parse errors in stream chunks
                }
              }
            }

            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "done" })}\n\n`));
            controller.close();
          } catch (err: any) {
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ type: "error", detail: err?.message || "Stream interrupted" })}\n\n`
              )
            );
            controller.close();
          }
        },
      });

      return new Response(stream, {
        headers: {
          "content-type": "text/event-stream; charset=utf-8",
          "cache-control": "no-cache, no-transform",
          "x-accel-buffering": "no",
          "x-content-type-options": "nosniff",
        },
      });
    } catch {
      return Response.json(
        { detail: "The model provider is temporarily unreachable." },
        { status: 503 }
      );
    }
  }

  // 3. Fallback message if neither backend nor Gemini API key is configured
  return Response.json(
    {
      detail:
        "The public record assistant is currently offline. You can reach Mohd Aman directly at mohdaman892@gmail.com.",
    },
    { status: 503 }
  );
}
