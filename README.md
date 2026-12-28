# DinBol

**Say your day in one go.** DinBol turns one messy voice note or typed paragraph into a calm day sorted into Morning, Afternoon, Evening, and Night — with times, durations, urgent highlights, and copyable reminder lines.

> **AWS Amplify Hosting status:** `amplify.yml` build-ready (**not deployed yet** — blocked on owner AWS Console login/MFA; `aws` and `amplify` CLIs not installed locally).  
> **Hackathon:** AWS Amplify Your Ideas · Category: **Daily Life Enhancement** · Deadline: **16 Jan 2027, 1:29 PM IST** (safe finish: **15 Jan 2027 IST**) · Registration: **not done yet**.

---

## Judge Quickstart (<30 seconds)

```bash
git clone https://github.com/Sudharsan-T/dinbol.git
cd dinbol
npm test    # 13/13 Node tests passing, zero dependencies
npm start   # opens python3 -m http.server 8000
```

Open `http://127.0.0.1:8000`:

1. Tap **Try a sample day** (or tap **Speak** in Chrome / type your own day + **Make my day**).
2. See 6 messy items sorted into **Morning, Afternoon, Evening, and Night** with `10:30 AM` urgent call flagged in brick red and `110 minutes blocked`.
3. Tick **Walk** done — progress bar and `1/6` summary update immediately.
4. Tap **Copy reminders** — day-ordered reminder lines copy (or open in an accessible select-all dialog when clipboard is restricted).
5. Refresh the page — your plan and checked state stay saved locally in `localStorage`.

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
- **Calm day view:** Groups tasks into Morning / Afternoon / Evening / Night, tracks done count and blocked minutes, persists to `localStorage`, and scrolls cleanly to your sorted day on mobile (`< 900px`).
- **One-click reminders:** Generates natural reminder lines without duplicate slot phrases (`at night`, `in the evening`) and provides a keyboard-accessible fallback modal when clipboard access is unavailable.

## AWS Amplify Hosting Proof (Not Deployed Yet)

- Root [`amplify.yml`](./amplify.yml) publishes the exact 4 static files (`index.html`, `styles.css`, `app.js`, `planner.js`) with `baseDirectory: .`, no build step, no runtime npm dependencies, and no secrets.
- Footer displays an honest live-free indicator: `AWS Amplify Hosting ready (amplify.yml) · Not deployed yet`.
- Exact Console + CLI deploy steps and current AWS login blocker live in [`docs/deploy-notes.md`](./docs/deploy-notes.md).
- Projected hosting cost: **$0 / month** on AWS Amplify Free Tier at demo traffic (set a billing alert before deploying).

## Repository Map

| File | Purpose |
|---|---|
| [`index.html`](./index.html) | Accessible semantic UI with warm-paper theme, inline SVG favicon, and Amplify status pill |
| [`styles.css`](./styles.css) | Flat warm-paper editorial design system (no purple/blue, `>= 44px` tap targets, reduced-motion support) |
| [`app.js`](./app.js) | UI rendering, voice capture, `localStorage` persistence, mobile scroll, accessible dialogs |
| [`planner.js`](./planner.js) | Pure deterministic parser, sorter, grouper, summary, and reminder formatter |
| [`tests/planner.test.mjs`](./tests/planner.test.mjs) | 13 Node.js built-in tests (parser, grammar, a11y, Amplify artifact refs, palette guard) |
| [`amplify.yml`](./amplify.yml) | AWS Amplify Hosting spec (**not deployed yet**) |
| [`SUBMISSION.md`](./SUBMISSION.md) | Hackathon submission packet, 4×25% judge mapping, cost estimate, and blockers |
| [`CAPTAIN.md`](./CAPTAIN.md) | Captain rework plan, tested gap analysis, DO/DO NOT/DROP, and task queue |
| [`docs/`](./docs/) | [`deploy-notes.md`](./docs/deploy-notes.md), [`video-script.md`](./docs/video-script.md), [`article-outline.md`](./docs/article-outline.md), [`submission-checklist.md`](./docs/submission-checklist.md) |

## Honest Limits

- **Not deployed to AWS Amplify yet** (no live `https://*.amplifyapp.com` URL until owner resolves AWS login).
- Voice typing depends on browser `SpeechRecognition` support (Chrome recommended; typing works everywhere).
- Task parsing is rule-based, not an LLM — deliberately fast, deterministic, and offline-friendly.
- No accounts, cloud sync, backend API, or push notifications in this version.

## Licence

MIT — see [`LICENSE`](./LICENSE).
