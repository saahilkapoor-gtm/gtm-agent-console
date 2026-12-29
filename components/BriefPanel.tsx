"use client";

import { PLAYBOOKS, PLAYBOOK_KEYS } from "@/lib/playbooks";
import type { PlaybookKey } from "@/lib/types";

interface Props {
  playbook: PlaybookKey;
  product: string;
  icp: string;
  disabled: boolean;
  onPick: (k: PlaybookKey) => void;
  onText: (field: "product" | "icp", value: string) => void;
}

export function BriefPanel({ playbook, product, icp, disabled, onPick, onText }: Props) {
  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2>Brief</h2>
          <p>Pick an industry to load an example, then edit the text to match your real product.</p>
        </div>
      </div>
      <div className="field">
        <span className="lbl">Industry</span>
        <div className="seg">
          {PLAYBOOK_KEYS.map((k) => (
            <button key={k} type="button" aria-pressed={playbook === k} disabled={disabled} onClick={() => onPick(k)}>
              {PLAYBOOKS[k].name}
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        <label className="lbl" htmlFor="f-product">What you sell</label>
        <textarea id="f-product" value={product} maxLength={2000} onChange={(e) => onText("product", e.target.value)} />
      </div>
      <div className="field">
        <label className="lbl" htmlFor="f-icp">Who buys it</label>
        <textarea id="f-icp" value={icp} maxLength={2000} onChange={(e) => onText("icp", e.target.value)} />
      </div>
    </section>
  );
}
