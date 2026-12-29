import { PLAYBOOKS } from "./playbooks";
import type { RunInput } from "./types";

/** Removes the machine-readable score lines so people never see them. */
export function stripScores(text: string): string {
  return String(text || "")
    .split("\n")
    .filter((l) => !/^\s*SCORE\|/.test(l))
    .join("\n");
}

function rules(input: RunInput): string {
  const p = PLAYBOOKS[input.playbook];
  return (
    `You are a GTM prospecting agent assisting a sales rep. Industry: ${p.name}.\nRules:\n` +
    "- Use only facts stated in this prompt. Never invent company news, funding, headcount, revenue, people, email addresses or metrics.\n" +
    "- Where a useful fact is missing, write [VERIFY: what to check and where].\n" +
    "- Everything you write is a draft for the rep to review. Nothing is sent automatically.\n" +
    `- ${p.guardrail}\n- Format: short ## sections and bullets, no filler. Write for a busy sales rep.`
  );
}

function context(input: RunInput): string {
  return `PRODUCT\n${input.product.trim() || "(not provided)"}\n\nWHO BUYS IT\n${input.icp.trim() || "(not provided)"}`;
}

function prior(input: RunInput, step: number): string {
  const t = input.prior[String(step)];
  return t ? stripScores(t).slice(0, 3500) : "(not run yet; work from the product and buyer above)";
}

function accountList(input: RunInput): string {
  if (!input.accounts.length) return "(no accounts supplied)";
  return input.accounts
    .slice(0, 6)
    .map((a, n) => `${n + 1}. ${a.name} | contact role: ${a.contact || "unknown"} | notes: ${a.notes || "none"}`)
    .join("\n");
}

export function buildPrompt(input: RunInput): string {
  const p = PLAYBOOKS[input.playbook];
  const head = `${rules(input)}\n\n${context(input)}\n\n`;

  switch (input.step) {
    case 0:
      return (
        head +
        "TASK: Define who to target.\n" +
        "## Company profile (industry, size, region, tools and process signals)\n" +
        `## People to contact (economic buyer, champion, likely blocker; use these titles where they fit: ${p.titles})\n` +
        `## Events that make them ready to buy (draw on: ${p.triggers})\n` +
        "## Skip these companies (3 to 5 disqualifiers)\n## One-sentence ICP"
      );
    case 1:
      return (
        head +
        `TARGET PROFILE FROM STEP 1\n${prior(input, 0)}\n\n` +
        "TASK: Build a prospecting plan.\n## Filters to set in Clay, Apollo or Sales Navigator\n## Signals to check on each company\n" +
        "## Five searches to run\n## Weekly routine for one rep, with target counts\n## Strong account vs weak account\n" +
        "Do not name specific companies."
      );
    case 2:
      return (
        head +
        `TARGET PROFILE FROM STEP 1\n${prior(input, 0)}\n\nACCOUNTS SUPPLIED BY THE REP\n${accountList(input)}\n\n` +
        "TASK: Rank each account against the target profile.\n" +
        "For each account give: fit (High, Medium or Low), two reasons grounded in its notes, one risk, any [VERIFY] items, and a next action.\n" +
        "End with a section titled Score lines containing one line per account in exactly this format, with a 0 to 100 score and a reason of at most 12 words:\n" +
        "SCORE|<account name exactly as given>|<score>|<reason>"
      );
    case 3:
      return (
        head +
        `RANKING FROM STEP 3\n${prior(input, 2)}\n\nACCOUNTS\n${accountList(input)}\n\nTONE: ${p.tone}\n\n` +
        "TASK: Write outreach.\n" +
        "## First email for each account listed (subject line plus body, 90 words max, using only the supplied notes). Put the account name in each heading.\n" +
        "## Five-touch follow-up sequence with merge fields {{first_name}} and {{company}}\n" +
        "Touches: Day 1 email, Day 3 LinkedIn note (300 characters max), Day 6 email, Day 10 email with a different angle, Day 15 break-up email. Add one line of purpose to each touch."
      );
    default:
      return (
        head +
        `OUTREACH FROM STEP 4\n${prior(input, 3)}\n\n` +
        "TASK: Review the outreach as a skeptical sales manager.\n" +
        "## Scorecard (1 to 10 each: relevance to the buyer, claims supported by the notes, one clear ask, length, follows the rules above, mix of channels)\n" +
        "## Five biggest gaps, each with a fix\n## Facts to confirm before sending\n## Rewrite of the weakest touch"
      );
  }
}
