import Anthropic from "@anthropic-ai/sdk";
import { demoOutput } from "@/lib/demo";
import { buildPrompt } from "@/lib/prompts";
import { PLAYBOOK_KEYS } from "@/lib/playbooks";
import type { PlaybookKey, RunInput } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WINDOW_MS = 10 * 60 * 1000;
const hits = new Map<string, number[]>();

function limited(ip: string): boolean {
  const max = Number(process.env.RATE_LIMIT_PER_10_MIN) || 20;
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= max) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return false;
}

function fail(status: number, code: string, error: string) {
  return Response.json({ code, error }, { status });
}

function str(v: unknown, max: number): string | null {
  return typeof v === "string" && v.length <= max ? v : null;
}

/** Checks the body field by field so the server never forwards arbitrary text or oversized input. */
function parse(body: unknown): RunInput | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const step = b.step;
  if (typeof step !== "number" || !Number.isInteger(step) || step < 0 || step > 4) return null;
  if (typeof b.playbook !== "string" || !PLAYBOOK_KEYS.includes(b.playbook as PlaybookKey)) return null;
  const product = str(b.product, 2000);
  const icp = str(b.icp, 2000);
  if (product === null || icp === null) return null;

  if (!Array.isArray(b.accounts) || b.accounts.length > 6) return null;
  const accounts: RunInput["accounts"] = [];
  for (const a of b.accounts) {
    if (!a || typeof a !== "object") return null;
    const r = a as Record<string, unknown>;
    const name = str(r.name, 120);
    const contact = str(r.contact, 120);
    const notes = str(r.notes, 800);
    if (name === null || contact === null || notes === null) return null;
    accounts.push({ name, contact, notes });
  }

  const prior: Record<string, string> = {};
  if (b.prior && typeof b.prior === "object") {
    for (const [k, v] of Object.entries(b.prior as Record<string, unknown>)) {
      const text = str(v, 20000);
      if (text === null || !/^[0-4]$/.test(k)) return null;
      prior[k] = text;
    }
  }
  return { step, playbook: b.playbook as PlaybookKey, product, icp, accounts, prior };
}

export async function POST(req: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  const ip = (req.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
  if (limited(ip)) return fail(429, "rate_limited", "Too many requests. Wait a few minutes and try again.");

  let input: RunInput | null = null;
  try {
    input = parse(await req.json());
  } catch {
    input = null;
  }
  if (!input) return fail(400, "bad_request", "The request was not valid.");

  // No key: serve a labelled, templated sample so the app still works end to end.
  if (!apiKey) {
    return new Response(demoOutput(input), {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Demo-Mode": "1" },
    });
  }

  const client = new Anthropic({ apiKey });
  const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5";
  const stream = client.messages.stream({
    model,
    max_tokens: 2500,
    messages: [{ role: "user", content: buildPrompt(input) }],
  });
  req.signal.addEventListener("abort", () => stream.abort());

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const ev of stream) {
          if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(ev.delta.text));
          }
        }
        controller.close();
      } catch (e) {
        controller.error(e);
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
