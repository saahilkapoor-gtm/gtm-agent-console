"use client";

import { useEffect, useMemo, useState } from "react";
import { AccountsTable } from "@/components/AccountsTable";
import { AgentPanel } from "@/components/AgentPanel";
import { BriefPanel } from "@/components/BriefPanel";
import { PipelineBoard } from "@/components/PipelineBoard";
import { ResultTabs } from "@/components/ResultTabs";
import { Sidebar, type View } from "@/components/Sidebar";
import { useCampaign } from "@/hooks/useCampaign";
import { PLAYBOOKS } from "@/lib/playbooks";

export default function Page() {
  const c = useCampaign();
  const { state } = c;
  const [view, setView] = useState<View>("campaign");
  const [tab, setTab] = useState(0);
  const mine = useMemo(() => state.accounts.filter((a) => a.pb === state.playbook), [state.accounts, state.playbook]);
  const done = [0, 1, 2, 3, 4].filter((i) => state.status[i] === "done").length;

  // Follow the agent: when a step starts running, show its tab.
  useEffect(() => {
    const running = [0, 1, 2, 3, 4].find((i) => state.status[i] === "running");
    if (running !== undefined) setTab(running);
  }, [state.status]);

  function download() {
    const blob = new Blob([c.exportMarkdown()], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gtm-agent-run-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="app">
      <Sidebar view={view} onView={setView} />
      <div className="main">
        <header className="topbar">
          <div>
            <h1>{view === "campaign" ? "Campaign" : "Pipeline"}</h1>
            <p>
              {view === "campaign"
                ? `${PLAYBOOKS[state.playbook].name} playbook. Tell it what you sell, and it ranks accounts and drafts the emails.`
                : `${state.accounts.length} accounts across all industries. Move them as you hear back.`}
            </p>
          </div>
          {view === "campaign" && done > 0 && (
            <button type="button" className="btn" onClick={download}>
              Save results (.md)
            </button>
          )}
        </header>

        <main className="content">
          {view === "campaign" ? (
            <>
              <div className="grid2">
                <BriefPanel
                  playbook={state.playbook}
                  product={state.product}
                  icp={state.icp}
                  disabled={state.running}
                  onPick={c.choosePlaybook}
                  onText={c.setText}
                />
                <AgentPanel state={state} onRun={c.runAll} onStop={c.stop} />
              </div>
              <AccountsTable
                accounts={mine}
                industry={PLAYBOOKS[state.playbook].name}
                locked={state.running}
                onStatus={c.setStatus}
                onRemove={c.removeAccount}
                onAdd={c.addAccount}
              />
              <ResultTabs state={state} active={tab} onActive={setTab} inputFor={c.inputFor} onRun={c.runStep} />
              <details className="later">
                <summary>What this does not do yet</summary>
                <p>
                  It cannot look companies up, so it only uses what you type above. Anything it cannot know comes back as a yellow VERIFY flag. It does not connect
                  to a CRM, Clay or Gmail yet, and it never sends anything. Your accounts and results stay in this browser.
                </p>
              </details>
            </>
          ) : (
            <PipelineBoard accounts={state.accounts} onStatus={c.setStatus} />
          )}
        </main>
      </div>
    </div>
  );
}
