"use client";

import { IconBoard, IconCampaign } from "./Icons";
import { Logo } from "./Logo";

export type View = "campaign" | "pipeline";

export function Sidebar({ view, onView }: { view: View; onView: (v: View) => void }) {
  return (
    <aside className="side">
      <div className="brand">
        <Logo />
        <div>
          <strong>GTM Agent</strong>
          <span>Console</span>
        </div>
      </div>
      <nav aria-label="Main">
        <button type="button" className={`navbtn${view === "campaign" ? " on" : ""}`} aria-current={view === "campaign" ? "page" : undefined} onClick={() => onView("campaign")}>
          <IconCampaign /> Campaign
        </button>
        <button type="button" className={`navbtn${view === "pipeline" ? " on" : ""}`} aria-current={view === "pipeline" ? "page" : undefined} onClick={() => onView("pipeline")}>
          <IconBoard /> Pipeline
        </button>
      </nav>
      <div className="side-note">
        <strong>Sample workspace</strong>
        <p>Accounts are fictional. Everything is a draft, and nothing is sent.</p>
      </div>
    </aside>
  );
}
