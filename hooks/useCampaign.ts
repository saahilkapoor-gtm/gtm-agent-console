"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PLAYBOOKS, seedAccounts, STEPS } from "@/lib/playbooks";
import { stripScores } from "@/lib/prompts";
import type { Account, CampaignState, PlaybookKey, RunInput, Status } from "@/lib/types";

const KEY = "gtm-agent-console-v3";

function blank(): CampaignState {
  const status: CampaignState["status"] = {};
  for (let i = 0; i < 5; i++) status[i] = "idle";
  return {
    playbook: "insurance",
    product: PLAYBOOKS.insurance.product,
    icp: PLAYBOOKS.insurance.icp,
    accounts: seedAccounts(),
    outputs: {},
    status,
    errors: {},
    notes: {},
    running: false,
  };
}

function norm(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/** Reads the SCORE|name|score|reason lines from step 3 and writes them onto the matching accounts. */
function applyScores(text: string, accounts: Account[], playbook: PlaybookKey): Account[] {
  const next = accounts.map((a) => ({ ...a }));
  const mine = next.filter((a) => a.pb === playbook);
  const re = /^\s*SCORE\|([^|]+)\|\s*(\d{1,3})\s*(?:\|(.*))?$/gm;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const n = norm(m[1]);
    const score = Math.min(100, parseInt(m[2], 10));
    const hit = mine.find((a) => {
      const an = norm(a.name);
      return an === n || an.startsWith(n) || n.startsWith(an);
    });
    if (hit) {
      hit.score = score;
      hit.why = (m[3] || "").trim();
    }
  }
  return next;
}

function errorCopy(code: string): string {
  if (code === "no_key") return "The server has no Anthropic API key yet. Add ANTHROPIC_API_KEY and restart.";
  if (code === "rate_limited") return "Too many requests. Wait a few minutes, then run it again.";
  if (code === "bad_request") return "The request was rejected. Shorten the product or buyer text and try again.";
  return "This step was interrupted. Run it again.";
}

export function useCampaign() {
  const [state, setState] = useState<CampaignState>(blank);
  const [hydrated, setHydrated] = useState(false);
  const ref = useRef<CampaignState>(state);
  const abort = useRef<AbortController | null>(null);
  const stopped = useRef(false);

  /** Every change goes through here so async runs always read the latest data. */
  const update = useCallback((fn: (s: CampaignState) => CampaignState) => {
    ref.current = fn(ref.current);
    setState(ref.current);
  }, []);

  useEffect(() => {
    try {
      const o = JSON.parse(localStorage.getItem(KEY) || "null");
      if (o && Array.isArray(o.accounts) && o.playbook in PLAYBOOKS) {
        update((s) => {
          const status = { ...s.status };
          const outputs: Record<number, string> = o.outputs || {};
          for (let i = 0; i < 5; i++) status[i] = outputs[i] ? "done" : "idle";
          return { ...s, playbook: o.playbook, product: String(o.product || ""), icp: String(o.icp || ""), accounts: o.accounts, outputs, status };
        });
      }
    } catch {
      /* private mode or bad data: start from the defaults */
    }
    setHydrated(true);
  }, [update]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const { playbook, product, icp, accounts, outputs } = state;
      localStorage.setItem(KEY, JSON.stringify({ playbook, product, icp, accounts, outputs }));
    } catch {
      /* storage is optional */
    }
  }, [state.playbook, state.product, state.icp, state.accounts, state.outputs, hydrated]); // eslint-disable-line react-hooks/exhaustive-deps

  const inputFor = useCallback((step: number, s: CampaignState): RunInput => {
    const prior: Record<string, string> = {};
    for (const [k, v] of Object.entries(s.outputs)) if (v) prior[k] = v;
    return {
      step,
      playbook: s.playbook,
      product: s.product,
      icp: s.icp,
      accounts: s.accounts.filter((a) => a.pb === s.playbook).slice(0, 6).map(({ name, contact, notes }) => ({ name, contact, notes })),
      prior,
    };
  }, []);

  const runStep = useCallback(
    async (i: number): Promise<boolean> => {
      if (ref.current.running) return false;
      const input = inputFor(i, ref.current);
      update((s) => ({
        ...s,
        running: true,
        status: { ...s.status, [i]: "running" },
        errors: { ...s.errors, [i]: "" },
        notes: { ...s.notes, [i]: "" },
        outputs: { ...s.outputs, [i]: "" },
      }));
      const ctl = new AbortController();
      abort.current = ctl;
      let ok = false;
      let text = "";
      try {
        const res = await fetch("/api/run", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
          signal: ctl.signal,
        });
        if (!res.ok || !res.body) {
          const j = await res.json().catch(() => ({ code: "failed" }));
          throw Object.assign(new Error(j.error || "failed"), { code: j.code || "failed" });
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          text += decoder.decode(value, { stream: true });
          const snapshot = text;
          update((s) => ({ ...s, outputs: { ...s.outputs, [i]: snapshot } }));
        }
        text += decoder.decode();
        if (!text.trim()) throw Object.assign(new Error("empty"), { code: "failed" });
        update((s) => ({
          ...s,
          outputs: { ...s.outputs, [i]: text },
          status: { ...s.status, [i]: "done" },
          accounts: i === 2 ? applyScores(text, s.accounts, s.playbook) : s.accounts,
        }));
        ok = true;
      } catch (e) {
        const err = e as { name?: string; code?: string };
        if (err.name === "AbortError") {
          stopped.current = true;
          update((s) => ({ ...s, status: { ...s.status, [i]: "idle" }, outputs: { ...s.outputs, [i]: text } }));
        } else {
          update((s) => ({
            ...s,
            status: { ...s.status, [i]: "error" },
            errors: { ...s.errors, [i]: errorCopy(err.code || "failed") },
            outputs: { ...s.outputs, [i]: text },
          }));
        }
      }
      abort.current = null;
      update((s) => ({ ...s, running: false }));
      return ok;
    },
    [inputFor, update],
  );

  const runAll = useCallback(async () => {
    stopped.current = false;
    for (let i = 0; i < 5; i++) {
      if (stopped.current) break;
      if (!(await runStep(i))) break;
    }
  }, [runStep]);

  const stop = useCallback(() => {
    stopped.current = true;
    abort.current?.abort();
  }, []);

  const choosePlaybook = useCallback(
    (k: PlaybookKey) => {
      if (ref.current.running) return;
      update((s) => {
        const status: CampaignState["status"] = {};
        for (let i = 0; i < 5; i++) status[i] = "idle";
        return {
          ...s,
          playbook: k,
          product: k === "custom" ? s.product : PLAYBOOKS[k].product,
          icp: k === "custom" ? s.icp : PLAYBOOKS[k].icp,
          outputs: {},
          status,
          errors: {},
          notes: {},
        };
      });
    },
    [update],
  );

  const setText = useCallback((field: "product" | "icp", value: string) => update((s) => ({ ...s, [field]: value })), [update]);

  const addAccount = useCallback(
    (a: { name: string; contact: string; notes: string }) =>
      update((s) => ({
        ...s,
        accounts: [
          ...s.accounts,
          { id: `u${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, pb: s.playbook, ...a, status: "Not contacted", score: null, why: "", sample: false },
        ],
      })),
    [update],
  );

  const removeAccount = useCallback((id: string) => update((s) => ({ ...s, accounts: s.accounts.filter((a) => a.id !== id) })), [update]);

  const setStatus = useCallback(
    (id: string, status: Status) => update((s) => ({ ...s, accounts: s.accounts.map((a) => (a.id === id ? { ...a, status } : a)) })),
    [update],
  );

  const exportMarkdown = useCallback((): string => {
    const s = ref.current;
    const d = new Date().toISOString().slice(0, 10);
    let out = `# GTM Agent run, ${d}\n\nIndustry: ${PLAYBOOKS[s.playbook].name}\n\n## What I sell\n${s.product}\n\n## Who buys it\n${s.icp}\n`;
    for (let i = 0; i < 5; i++) if (s.outputs[i]) out += `\n## ${i + 1}. ${STEPS[i].title}\n${stripScores(s.outputs[i])}\n`;
    out += "\n## Accounts\n| Account | Fit | Status |\n|---|---|---|\n";
    out += s.accounts
      .filter((a) => a.pb === s.playbook)
      .map((a) => `| ${a.name} | ${a.score == null ? "n/a" : a.score} | ${a.status} |`)
      .join("\n");
    return out + "\n";
  }, []);

  return { state, choosePlaybook, setText, addAccount, removeAccount, setStatus, runStep, runAll, stop, exportMarkdown, inputFor };
}
