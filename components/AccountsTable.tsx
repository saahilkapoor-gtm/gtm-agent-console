"use client";

import { useState } from "react";
import { STATUSES, type Account, type Status } from "@/lib/types";
import { IconPlus, IconTrash } from "./Icons";

function fitTone(s: number): string {
  return s >= 70 ? "hi" : s >= 40 ? "mid" : "lo";
}

export function statusTone(s: Status): string {
  return s === "Not contacted" ? "none" : s === "Contacted" ? "sent" : s === "Replied" ? "reply" : "won";
}

function Row({ a, locked, onStatus, onRemove }: { a: Account; locked: boolean; onStatus: (id: string, s: Status) => void; onRemove: (id: string) => void }) {
  const [sure, setSure] = useState(false);
  return (
    <tr>
      <td>
        <div className="co">
          <strong>
            {a.name} {a.sample && <span className="pill">sample</span>}
          </strong>
          <span>{a.why || a.notes}</span>
        </div>
      </td>
      <td className="contact">{a.contact || "Not set"}</td>
      <td>
        {a.score == null ? (
          <span className="pill">Not ranked</span>
        ) : (
          <div className="fit" title={a.why}>
            <div className="bar">
              <i className={fitTone(a.score)} style={{ width: `${a.score}%` }} />
            </div>
            <b>{a.score}</b>
          </div>
        )}
      </td>
      <td>
        <select className={`sel ${statusTone(a.status)}`} value={a.status} aria-label={`Status of ${a.name}`} onChange={(e) => onStatus(a.id, e.target.value as Status)}>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </td>
      <td className="end">
        <button
          type="button"
          className={`iconbtn${sure ? " warn" : ""}`}
          disabled={locked}
          aria-label={sure ? `Confirm removing ${a.name}` : `Remove ${a.name}`}
          title={sure ? "Click again to remove" : "Remove"}
          onClick={() => {
            if (!sure) {
              setSure(true);
              setTimeout(() => setSure(false), 3000);
            } else onRemove(a.id);
          }}
        >
          {sure ? "Sure?" : <IconTrash />}
        </button>
      </td>
    </tr>
  );
}

interface Props {
  accounts: Account[];
  industry: string;
  locked: boolean;
  onStatus: (id: string, s: Status) => void;
  onRemove: (id: string) => void;
  onAdd: (a: { name: string; contact: string; notes: string }) => void;
}

export function AccountsTable({ accounts, industry, locked, onStatus, onRemove, onAdd }: Props) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [notes, setNotes] = useState("");
  const full = accounts.length >= 6;

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2>Accounts</h2>
          <p>{industry} companies you want to reach. The agent ranks up to six and writes an email for each.</p>
        </div>
        <button type="button" className="btn sm" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          <IconPlus /> {open ? "Close" : "Add account"}
        </button>
      </div>

      {open && (
        <form
          className="addform"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim() || full) return;
            onAdd({ name: name.trim(), contact: contact.trim(), notes: notes.trim() });
            setName("");
            setContact("");
            setNotes("");
          }}
        >
          <div>
            <label className="lbl" htmlFor="n-name">Company</label>
            <input id="n-name" type="text" required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="lbl" htmlFor="n-contact">Who you would contact</label>
            <input id="n-contact" type="text" maxLength={120} placeholder="Job title" value={contact} onChange={(e) => setContact(e.target.value)} />
          </div>
          <div className="wide">
            <label className="lbl" htmlFor="n-notes">What you know about them</label>
            <textarea id="n-notes" maxLength={800} placeholder="Only facts you have confirmed. The agent will not add any." value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <div className="wide actions">
            <button className="btn primary" type="submit" disabled={full}>Add account</button>
            {full && <span className="note">Six accounts is the limit per industry. Remove one first.</span>}
          </div>
        </form>
      )}

      <div className="tbl-wrap">
        <table>
          <thead>
            <tr>
              <th>Company</th>
              <th>Contact</th>
              <th>Fit score</th>
              <th>Status</th>
              <th className="end"><span className="sr">Remove</span></th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((a) => (
              <Row key={a.id} a={a} locked={locked} onStatus={onStatus} onRemove={onRemove} />
            ))}
          </tbody>
        </table>
        {!accounts.length && <p className="empty">No accounts yet for this industry. Add one to get started.</p>}
      </div>
    </section>
  );
}
