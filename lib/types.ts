export type PlaybookKey = "tech" | "insurance" | "fin" | "services" | "custom";

export const STATUSES = ["Not contacted", "Contacted", "Replied", "Meeting booked"] as const;
export type Status = (typeof STATUSES)[number];

export interface Account {
  id: string;
  pb: PlaybookKey;
  name: string;
  contact: string;
  notes: string;
  status: Status;
  score: number | null;
  why: string;
  sample: boolean;
}

export type StepStatus = "idle" | "running" | "done" | "error";

/** What the browser sends to /api/run. The server builds the prompt from this, never from raw text. */
export interface RunInput {
  step: number;
  playbook: PlaybookKey;
  product: string;
  icp: string;
  accounts: Pick<Account, "name" | "contact" | "notes">[];
  prior: Record<string, string>;
}

export interface CampaignState {
  playbook: PlaybookKey;
  product: string;
  icp: string;
  accounts: Account[];
  outputs: Record<number, string>;
  status: Record<number, StepStatus>;
  errors: Record<number, string>;
  notes: Record<number, string>;
  running: boolean;
}
