import type { Account, PlaybookKey } from "./types";

export interface Playbook {
  name: string;
  product: string;
  icp: string;
  titles: string;
  triggers: string;
  tone: string;
  guardrail: string;
}

export const PLAYBOOKS: Record<PlaybookKey, Playbook> = {
  tech: {
    name: "Tech / SaaS",
    product: "AI call assistant for revenue teams. It writes call notes into the CRM and flags deals that look at risk.",
    icp: "Series A to C B2B SaaS companies with 20 to 150 sellers, an inside-sales motion, Salesforce or HubSpot as CRM, and a RevOps lead already hired.",
    titles: "VP Sales, Head of RevOps, Sales Enablement Lead, CRO",
    triggers: "New sales leader, rep headcount growth, CRM migration, product launch, missed forecast",
    tone: "Direct and specific, no hype, under 90 words per email",
    guardrail: "Do not claim integrations, customer results or pricing that are not in the product description.",
  },
  insurance: {
    name: "Insurance",
    product: "Quote-comparison and renewal-tracking software for independent commercial P&C agencies.",
    icp: "Independent commercial P&C agencies with 10 to 75 staff, three or more carrier appointments, and renewals still tracked by hand.",
    titles: "Agency Principal, Director of Operations, Head of Commercial Lines, Producer",
    triggers: "Agency acquisition, new carrier appointment, hard-market renewals, producer hiring, agency management system change",
    tone: "Plain, advisor-like, low pressure",
    guardrail:
      "Never describe coverage, premiums, rates or eligibility, and never give insurance advice. Talk only about the product's workflow.",
  },
  fin: {
    name: "Banking / Fintech",
    product: "Document-collection and KYC workflow tool for community banks and credit unions.",
    icp: "Community banks and credit unions with $500M to $5B in assets, partly manual onboarding, and a small compliance team.",
    titles: "COO, Head of Compliance, VP Retail Operations, Digital Banking Director",
    triggers: "Core conversion, exam follow-ups, branch consolidation, digital banking launch",
    tone: "Formal, concise, risk-aware",
    guardrail: "Make no regulatory, compliance or security guarantees. Use no ROI or performance figures unless supplied.",
  },
  services: {
    name: "Services",
    product: "Fractional RevOps team that builds and runs pipeline reporting for seed-stage startups.",
    icp: "Seed to Series A startups with 2 to 10 sellers, founder-led sales, and no RevOps hire.",
    titles: "Founder/CEO, Head of Sales, Chief of Staff",
    triggers: "First sales hire, new funding round, CRM switch, board reporting pressure",
    tone: "Friendly, concrete, founder to founder",
    guardrail: "Promise no outcomes. Do not quote prices or timelines that were not provided.",
  },
  custom: {
    name: "Other",
    product: "",
    icp: "",
    titles: "Taken from the ICP",
    triggers: "Taken from the ICP",
    tone: "Clear and specific, under 90 words per email",
    guardrail: "Stick to supplied facts and avoid guarantees.",
  },
};

export const PLAYBOOK_KEYS: PlaybookKey[] = ["tech", "insurance", "fin", "services", "custom"];

export const STEPS = [
  { title: "Who to target", short: "Who to target", summary: "Your ideal customer, the people to contact, and the events that make a company ready to buy." },
  { title: "How to find them", short: "How to find them", summary: "Filters and searches you can paste into Clay, Apollo or LinkedIn, plus a weekly routine." },
  { title: "Rank your accounts", short: "Rank accounts", summary: "Scores each account from 0 to 100 and says why. Scores appear in the Accounts table." },
  { title: "Write the emails", short: "Write emails", summary: "A first email for each account and a five-touch follow-up sequence." },
  { title: "Check before sending", short: "Check it", summary: "Flags weak spots, claims with no support, and facts you still need to confirm." },
];

type SeedRow = [PlaybookKey, string, string, string];

const SEED: SeedRow[] = [
  ["tech", "Lattice Freight Software", "Head of RevOps", "About 90 staff, 18 reps. Hiring six AEs. Migrating from HubSpot to Salesforce."],
  ["tech", "Quillbase Analytics", "VP Sales", "About 40 staff, 6 reps. Founder-led sales until last quarter. New VP Sales just started."],
  ["tech", "Orchard Billing Co.", "Sales Enablement Lead", "About 140 staff, 30 reps. Launching an enterprise tier. Reps use three different call tools."],
  ["insurance", "Harbor & Pine Insurance Group", "Director of Operations", "35 staff, 5 carrier appointments. Acquired a smaller agency this year. Renewals tracked in spreadsheets."],
  ["insurance", "Redwood Mutual Agency", "Agency Principal", "18 staff, 3 carriers. Two producers hired recently. Owner still handles renewals personally."],
  ["insurance", "Cedar Row Risk Advisors", "Head of Commercial Lines", "60 staff. Switching agency management systems next quarter."],
  ["fin", "Mill Creek Credit Union", "VP Retail Operations", "$1.2B in assets. Onboarding is partly paper-based. Core conversion is planned."],
  ["fin", "Ashford Community Bank", "Head of Compliance", "$800M in assets. Three-person compliance team. Recent exam follow-ups."],
  ["services", "Fieldnote Labs", "Founder/CEO", "12 staff, 3 sellers. CEO builds the pipeline report by hand every Friday."],
  ["services", "Brightloom Studio", "Head of Sales", "45 staff, 8 sellers. Made first sales hire. Forecast lives in a shared spreadsheet."],
];

export function seedAccounts(): Account[] {
  return SEED.map(([pb, name, contact, notes], i) => ({
    id: `s${i}`,
    pb,
    name,
    contact,
    notes,
    status: "Not contacted",
    score: null,
    why: "",
    sample: true,
  }));
}
