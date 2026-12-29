"use client";

import { useState } from "react";
import { STEPS } from "@/lib/playbooks";
import { buildPrompt, stripScores } from "@/lib/prompts";
import type { CampaignState, RunInput } from "@/lib/types";
import { Logo } from "./Logo";
import { Markdown } from "./Markdown";

interface Props {
  state: CampaignState;
  active: number;
  onActive: (i: number) => void;
  inputFor: (step: number, s: CampaignState) => RunInput;
  onRun: (i: number) => void;
}

export function ResultTabs({ state, active, onActive, inputFor, onRun }: Props) {
  const [copied, setCopied] = useState(false);
  const i = active;
  const step = STEPS[i];
  const text = state.outputs[i] || "";
  const st = state.status[i];
  const canRun = !state.running && (i === 0 || Boolean(state.outputs[i - 1]));

  async function copy() {
    try {
      await navigator.clipboard.writeText(stripScores(text));
      setCopied(true);
      setTimeout(() => setCopied(false), 1700);
    } catch {
      /* clipboard can be blocked; the text stays selectable on the page */
    }
  }

  return (
    <section className="panel flush">
      <div className="tabs" role="tablist" aria-label="Results by step">
        {STEPS.map((s, k) => (
          <button key={s.short} type="button" role="tab" id={`tab-${k}`} aria-selected={k === i} aria-controls="tabpanel" className="tab" onClick={() => onActive(k)}>
            <span className={`tdot ${state.status[k]}`} aria-hidden="true" />
            {k + 1}. {s.short}
          </button>
        ))}
      </div>
      <div className="tabpanel" id="tabpanel" role="tabpanel" aria-labelledby={`tab-${i}`}>
        {text || st === "running" ? (
          <>
            <div className="panel-head">
              <div>
                <h3 className="serif">{step.title}</h3>
                <p>{step.summary}</p>
              </div>
              <div className="actions">
                {text && (
                  <button type="button" className="btn sm" onClick={copy}>
                    {copied ? "Copied" : "Copy"}
                  </button>
                )}
                <button type="button" className="btn sm" disabled={state.running} onClick={() => onRun(i)}>
                  Redo
                </button>
              </div>
            </div>
            <div className="out">{text ? <Markdown source={text} /> : <p className="thinking">Thinking…</p>}</div>
            {state.notes[i] && <p className="note">{state.notes[i]}</p>}
            <details>
              <summary>Show the prompt behind this step</summary>
              <pre className="prompt">{buildPrompt(inputFor(i, state))}</pre>
            </details>
          </>
        ) : (
          <div className="emptystate">
            <Logo />
            <h3 className="serif">{step.title}</h3>
            <p>{step.summary}</p>
            <p className="note">Nothing here yet.</p>
            {canRun && (
              <button type="button" className="btn" onClick={() => onRun(i)}>
                Run this step
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
