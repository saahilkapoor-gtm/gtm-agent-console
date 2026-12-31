# GTM Agent Console

**[Try the live demo](https://saahilkapoor-gtm.github.io/demos/gtm-agent-console/)** (no login, saved only in your browser)

The live demo is a single static page, [demo/index.html](demo/index.html). It walks you through setting up your own company and accounts, then builds everything from templates and fixed rules. No AI model is called. The Next.js app described below is the separate version that can use the Anthropic API.

A prompt-chaining sales agent. You describe what you sell and who buys it, pick or add accounts, and press one button. The agent runs five steps and returns a target profile, a prospecting plan, a ranked account list, draft emails with a five-touch sequence, and a pre-send review. Nothing is sent anywhere.

![Campaign view](docs/screenshots/campaign.png)

**Walkthrough (demo mode, no API key):** build a campaign, then read the ranked accounts, emails and checks.

![Demo mode walkthrough](docs/screenshots/demo.gif)

Built with Next.js 14 (App Router), React 18, TypeScript, and the Anthropic API.

## Run it locally

You need Node.js 18.17 or newer. An [Anthropic API key](https://console.anthropic.com/) is optional.

**Demo mode:** with no key, every step still runs and returns a sample built from templates and your inputs, labelled as demo output. No AI model is called. Add a key to get real drafts.

```bash
git clone https://github.com/saahilkapoor-gtm/gtm-agent-console.git
cd gtm-agent-console
npm install
cp .env.example .env.local   # optional: put your key in ANTHROPIC_API_KEY for real AI output
npm run dev
```

Open http://localhost:3000.

## Deploy

**Vercel:** import the repo and deploy. Add `ANTHROPIC_API_KEY` under Environment Variables for real AI output.

**Replit:** import the repo, add `ANTHROPIC_API_KEY` in Secrets, run `npm install && npm run build`, then use `npm run start` as the run command.

The API key lives only on the server. The browser never sees it.

## How it works

| Step | What it does |
|---|---|
| 1. Who to target | Company profile, buying committee, trigger events, disqualifiers |
| 2. How to find them | Filters and searches for Clay, Apollo or Sales Navigator, plus a weekly routine |
| 3. Rank your accounts | Scores each account 0 to 100 with a reason. Scores are parsed back onto the account list |
| 4. Write the emails | A first email per account and a five-touch sequence with merge fields |
| 5. Check before sending | Scorecard, gaps, facts to confirm, rewrite of the weakest touch |

Each step receives the previous steps' output. Every prompt is viewable in the UI under "Show the prompt behind this step".

## Project layout

```
app/api/run/route.ts        Streaming server route. Validates input, builds the prompt, calls Anthropic.
app/page.tsx                App shell: sidebar, Campaign view and Pipeline view.
lib/prompts.ts              The five prompts and the shared rules block.
lib/demo.ts                 Templated output used when there is no API key.
lib/playbooks.ts            Industry presets (tech, insurance, banking, services) and sample accounts.
hooks/useCampaign.ts        All client state, the step runner, score parsing, local persistence.
components/Sidebar.tsx      Navigation between Campaign and Pipeline.
components/BriefPanel.tsx   Industry picker, product and buyer text.
components/AgentPanel.tsx   The five-step progress list and the Build button.
components/AccountsTable.tsx  Account table with fit scores, status and add/remove.
components/ResultTabs.tsx   One tab per step, with copy, redo and the prompt behind it.
components/PipelineBoard.tsx  KPI cards and a four-column status board.
```

## Two views

- **Campaign:** write the brief, check the accounts, press Build my campaign, then read each step's output in the tabs.
- **Pipeline:** every account across all industries on a board (Not contacted, Contacted, Replied, Meeting booked), with fit scores and summary numbers.

## Design decisions worth knowing about

- **The server builds the prompt.** The browser sends structured fields (step number, industry, product text, accounts, earlier outputs), never a raw prompt. Each field has a length limit. This keeps a public deployment from being used as a free general-purpose proxy to your API key.
- **Rate limit.** 20 requests per IP per 10 minutes by default (`RATE_LIMIT_PER_10_MIN`). It is held in memory, so on a serverless host each instance counts separately. For a hard limit, move it to Redis or Upstash.
- **No invented facts.** Every prompt tells the model to use only supplied facts and to write `[VERIFY: ...]` where something is missing. These render as yellow flags.
- **Industry guardrails.** The insurance playbook forbids coverage, rate and eligibility claims. The banking playbook forbids compliance guarantees. Edit them in `lib/playbooks.ts`.
- **Output is rendered as React nodes**, not HTML strings, so model output cannot inject markup.
- **Storage is the browser's localStorage.** Nothing is saved on a server.

## Not built yet

- No CRM, Clay, Apollo or Gmail connection. The agent cannot look companies up and works only from what you type.
- No accounts or database. Adding Supabase would let results persist across devices.
- Sample accounts are fictional.

## Environment variables

| Name | Required | Default |
|---|---|---|
| `ANTHROPIC_API_KEY` | No (demo mode without it) | none |
| `ANTHROPIC_MODEL` | No | `claude-sonnet-5-5` |
| `RATE_LIMIT_PER_10_MIN` | No | `20` |

## License

[MIT](LICENSE)
