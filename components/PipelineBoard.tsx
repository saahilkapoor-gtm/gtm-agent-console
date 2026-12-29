"use client";

import { PLAYBOOKS } from "@/lib/playbooks";
import { STATUSES, type Account, type Status } from "@/lib/types";
import { statusTone } from "./AccountsTable";

interface Props {
  accounts: Account[];
  onStatus: (id: string, s: Status) => void;
}

export function PipelineBoard({ accounts, onStatus }: Props) {
  const ranked = accounts.filter((a) => a.score != null);
  const avg = ranked.length ? Math.round(ranked.reduce((n, a) => n + (a.score || 0), 0) / ranked.length) : null;
  const talking = accounts.filter((a) => a.status === "Replied" || a.status === "Meeting booked").length;

  const kpis: [string, string | number][] = [
    ["Accounts tracked", accounts.length],
    ["Ranked by the agent", ranked.length],
    ["Average fit score", avg == null ? "–" : avg],
    ["In conversation", talking],
  ];

  return (
    <>
      <div className="kpis">
        {kpis.map(([label, value]) => (
          <div className="kpi" key={label}>
            <b>{value}</b>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div className="board">
        {STATUSES.map((s) => {
          const cards = accounts.filter((a) => a.status === s);
          return (
            <section className="col" key={s} aria-label={s}>
              <h3>
                <span className={`sdot ${statusTone(s)}`} aria-hidden="true" />
                {s}
                <span className="count">{cards.length}</span>
              </h3>
              {cards.length ? (
                cards.map((a) => (
                  <article className="kcard" key={a.id}>
                    <div>
                      <strong>{a.name}</strong>
                      <span className="ind">{PLAYBOOKS[a.pb].name}</span>
                    </div>
                    <p>{a.why || a.notes}</p>
                    <div className="kfoot">
                      {a.score == null ? <span className="pill">Not ranked</span> : <span className={`pill ${a.score >= 70 ? "hi" : a.score >= 40 ? "mid" : "lo"}`}>Fit {a.score}</span>}
                      <select className="sel sm" value={a.status} aria-label={`Move ${a.name}`} onChange={(e) => onStatus(a.id, e.target.value as Status)}>
                        {STATUSES.map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                      </select>
                    </div>
                  </article>
                ))
              ) : (
                <p className="empty">No accounts</p>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
