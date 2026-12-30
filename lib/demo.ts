import { PLAYBOOKS } from "./playbooks";
import type { RunInput } from "./types";

/**
 * Demo mode: used when the server has no ANTHROPIC_API_KEY. Output is filled in
 * from templates and the visitor's own inputs. No AI model is called.
 */

const NOTE = "Demo mode: sample output from templates and your inputs. No AI model was called.";

/** A repeatable placeholder score: more detail in the notes ranks higher. */
function score(notes: string): number {
  const signals = notes.match(/hir|migrat|switch|launch|acqui|new |planned|follow-up|by hand|spreadsheet/gi)?.length ?? 0;
  return Math.min(95, 45 + signals * 12 + Math.min(14, Math.floor(notes.length / 12)));
}

export function demoOutput(input: RunInput): string {
  const p = PLAYBOOKS[input.playbook];
  const product = input.product.trim() || "your product";
  const icp = input.icp.trim() || "your buyer";
  const accounts = input.accounts.length ? input.accounts : [{ name: "Example account", contact: "", notes: "" }];

  switch (input.step) {
    case 0:
      return [
        NOTE,
        "## Company profile",
        `- ${icp}`,
        "## People to contact",
        `- ${p.titles}`,
        "## Events that make them ready to buy",
        `- ${p.triggers}`,
        "## Disqualifiers",
        "- [VERIFY: whether they already use a competing tool]",
      ].join("\n");
    case 1:
      return [
        NOTE,
        "## Filters",
        `- Match this buyer: ${icp}`,
        `- Titles: ${p.titles}`,
        `- Signals: ${p.triggers}`,
        "## Weekly routine",
        "- Monday: pull new accounts that match the filters",
        "- Tuesday to Thursday: research and send first touches",
        "- Friday: review replies and update statuses",
      ].join("\n");
    case 2:
      return [
        NOTE,
        "## Ranked accounts",
        ...[...accounts]
          .sort((a, b) => score(b.notes) - score(a.notes))
          .map((a) => `- ${a.name}: ${score(a.notes)}. ${a.notes || "No notes yet."}`),
        "",
        ...accounts.map((a) => `SCORE|${a.name}|${score(a.notes)}|Demo score based on the signals in your notes`),
      ].join("\n");
    case 3:
      return [
        NOTE,
        ...accounts.flatMap((a) => [
          `## ${a.name}`,
          `Subject: a question for your ${a.contact || "team"}`,
          "",
          `Hi {{first_name}}, I saw this about ${a.name}: ${a.notes || "[VERIFY: a recent change at the company]"}`,
          `What we offer: ${product.replace(/\.$/, "")}. Worth 15 minutes to see if it fits?`,
          "",
        ]),
        "## Five-touch sequence",
        "- Day 1: email above",
        "- Day 3: short follow-up with one specific question",
        "- Day 6: LinkedIn note",
        "- Day 10: call",
        "- Day 14: close the loop",
      ].join("\n");
    default:
      return [
        NOTE,
        "## Check before sending",
        "- Replace {{first_name}} in every email",
        "- [VERIFY: each account note against a current source]",
        "- Remove any claim the product description does not support",
        `- Guardrail for ${p.name}: ${p.guardrail}`,
      ].join("\n");
  }
}
