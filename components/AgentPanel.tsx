"use client";

import { STEPS } from "@/lib/playbooks";
import type { CampaignState } from "@/lib/types";
import { IconCheck } from "./Icons";

interface Props {
  state: CampaignState;
  onRun: () => void;
  onStop: () => void;
}

export function AgentPanel({ state, onRun, onStop }: Props) {
  const done = [0, 1, 2, 3, 4].filter((i) => state.status[i] === "done").length;
  const failure = [0, 1, 2, 3, 4].map((i) => (state.status[i] === "error" ? state.errors[i] : "")).find(Boolean);
  const note = failure
    ? failure
    : state.running
      ? "Working. Results appear in the panel below as each step finishes."
      : done === 5
        ? "Done. Read the emails and the check in step 5 before you send anything."
        : "Takes a minute or two. Nothing is sent or saved anywhere.";

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2>Agent</h2>
          <p>Five steps run in order. Each one builds on the last.</p>
        </div>
        <span className="count">{done} of 5</span>
      </div>
      <ol className="vsteps">
        {STEPS.map((s, i) => {
          const st = state.status[i];
          return (
            <li key={s.short} className={`vstep ${st}`}>
              <span className="dot" aria-hidden="true">
                {st === "done" ? <IconCheck /> : st === "running" ? <span className="spin" /> : i + 1}
              </span>
              <div>
                <strong>{s.title}</strong>
                <span>{s.summary}</span>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="actions">
        <button type="button" className="btn primary big grow" disabled={state.running} onClick={onRun}>
          {done === 5 ? "Run again" : "Build my campaign"}
        </button>
        {state.running && (
          <button type="button" className="btn danger big" onClick={onStop}>
            Stop
          </button>
        )}
      </div>
      <p className={failure ? "err" : "note"} role="status">
        {note}
      </p>
    </section>
  );
}
