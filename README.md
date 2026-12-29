# DinBol

**Say your day in one go.** DinBol turns one messy voice note or typed paragraph into a calm day sorted into Morning, Afternoon, Evening, and Night — with times, durations, urgent highlights, and copyable reminder lines.

## Demo Steps (<30 seconds)

```bash
git clone https://github.com/Sudharsan-T/dinbol.git
cd dinbol
npm test    # 14/14 Node tests passing, zero dependencies
npm start   # opens python3 -m http.server 8000
```

Open `http://127.0.0.1:8000`:

1. Tap **Try a sample day** (or tap **Speak** in Chrome / type your own day + **Make my day**).
2. See 6 messy items sorted into **Morning, Afternoon, Evening, and Night** with the `10:30 AM` urgent call flagged in coral and `110 minutes blocked`.
3. Optionally use the **filter bar** (`All`, `Morning`, `Afternoon`, `Evening`, `Night`, `Urgent`) or step through the **Live Parser Map** (`Trace · Step 1/5` → `5/5`).
4. Tick **Walk** done — the progress bar and `1/6` summary update immediately.
5. Tap **Copy reminders** — day-ordered reminder lines copy (or open in an accessible select-all dialog when clipboard access is restricted).
6. Refresh the page — your plan and checked state stay saved locally in `localStorage`.

> **Honest AWS status (no fake deploy):** AWS Amplify Your Ideas hackathon registration is **not registered yet** (`builder.aws.com`), and DinBol is **not deployed yet** — there is no live `https://*.amplifyapp.com` URL (nor any live fallback deploy). Deployment is blocked on owner AWS Console login/MFA; `aws` and `amplify` CLIs are not installed locally.  
> **Hackathon:** AWS Amplify Your Ideas · Category: **Daily Life Enhancement** · Deadline: **16 Jan 2027, 1:29 PM IST** (safe finish: **15 Jan 2027 IST**).

---

## Why it was built

Most planners make you fill forms before the day even begins. Talking is faster. DinBol accepts one natural sentence (voice or text), parses it with fast deterministic rules in the browser, and produces an immediately usable schedule with zero signup, zero server, and zero secrets.

## What it does

- **Voice or text capture:** Browser Web Speech API (`en-IN`, works best in Chrome) plus plain typing in every browser (`Cmd/Ctrl + Enter` to sort).
- **Deterministic parsing (`planner.js`):**
  - Splits sentences on commas, `"then"`, semicolons, periods, and newlines while preserving bare numbers and thousands (e.g., `1,000`).
  - Detects 12-hour (`7 am`, `10:30 pm`) and 24-hour (`18:15`) times, rejecting invalid values (`25:00`, `15 pm`).
  - Detects durations (`30 minutes`, `1 hour`, `1.5 hrs`, `half an hour`).
  - Flags urgent words (`urgent`, `important`, `must`, `deadline`) as high priority.
  - Infers categories (`health`, `people`, `work`, `study`, `home`, `money`, `life`) using word boundaries.
- **Calm day view:** Groups tasks into Morning / Afternoon / Evening / Night with filters, tracks done count and blocked minutes, persists to `localStorage`, and scrolls cleanly to your sorted day on mobile (`< 900px`).
- **Live parser trace:** Interactive 5-step map showing how a single phrase becomes a reminder line, entirely in the browser.
- **One-click reminders:** Generates natural reminder lines without duplicate slot phrases (`at night`, `in the evening`) and provides a keyboard-accessible fallback modal when clipboard access is unavailable.

## Hosting Config (Not Deployed Yet)

No live deployment exists yet. Only static config files are committed and verified locally:

- Root [`amplify.yml`](./amplify.yml) publishes the exact 4 static files (`index.html`, `styles.css`, `app.js`, `planner.js`) with `baseDirectory: .`, no build step, no runtime npm dependencies, and no secrets.
- [`customHttp.yml`](./customHttp.yml) defines Amplify Hosting security headers (HSTS, `nosniff`, `DENY`, `no-referrer`, `Permissions-Policy`, CSP).
- [`render.yaml`](./render.yaml) is an optional static fallback preview config — also **not deployed**.
- Footer displays an honest indicator: `AWS Amplify Hosting ready (amplify.yml) · Not deployed yet`.
- Exact Console + CLI deploy steps and current AWS login blocker live in [`docs/deploy-notes.md`](./docs/deploy-notes.md).
- Projected hosting cost: **$0 / month** on AWS Amplify Free Tier at demo traffic (set a billing alert before deploying).

## Repository Map

| File | Purpose |
|---|---|
| [`index.html`](./index.html) | Accessible semantic UI with CSP, inline SVG favicon, parser trace map, and Amplify status pill |
| [`styles.css`](./styles.css) | Neo-brutalist graph-paper design system (no purple/blue, no gradients, `>= 44px` tap targets, reduced-motion support) |
| [`app.js`](./app.js) | UI rendering, voice capture, `localStorage` persistence, filters, trace map, mobile scroll, accessible dialogs |
| [`planner.js`](./planner.js) | Pure deterministic parser, sorter, grouper, summary, sanitizer, and reminder formatter |
| [`tests/planner.test.mjs`](./tests/planner.test.mjs) | 14 Node.js built-in tests (parser, grammar, a11y, security hardening, Amplify artifact refs, palette guard) |
| [`amplify.yml`](./amplify.yml) | AWS Amplify Hosting spec (**not deployed yet**) |
| [`customHttp.yml`](./customHttp.yml) | AWS Amplify Hosting security headers config (**not deployed yet**) |
| [`render.yaml`](./render.yaml) | Optional static fallback host config (**not deployed yet**) |
| [`SUBMISSION.md`](./SUBMISSION.md) | Hackathon submission packet, 4×25% judge mapping, cost estimate, and blockers |
| [`CAPTAIN.md`](./CAPTAIN.md) | Captain rework plan, tested gap analysis, DO/DO NOT/DROP, and task queue |
| [`docs/`](./docs/) | [`deploy-notes.md`](./docs/deploy-notes.md), [`video-script.md`](./docs/video-script.md), [`article-outline.md`](./docs/article-outline.md), [`submission-checklist.md`](./docs/submission-checklist.md) |

## Honest Limits

- **Not registered yet** for the AWS Amplify Your Ideas hackathon (`builder.aws.com`).
- **Not deployed yet** — there is no live `https://*.amplifyapp.com` URL (or any other hosted URL) until the owner resolves AWS login and deploys.
- Voice typing depends on browser `SpeechRecognition` support (Chrome recommended; typing works everywhere).
- Task parsing is rule-based, not an LLM — deliberately fast, deterministic, and offline-friendly.
- No accounts, cloud sync, backend API, or push notifications in this version.

## Licence

MIT — see [`LICENSE`](./LICENSE).
