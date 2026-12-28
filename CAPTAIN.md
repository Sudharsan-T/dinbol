# CAPTAIN.md — DinBol Rework Plan

> **Scope:** `~/Projects/dinbol` only. Zero extra features.  
> **Hackathon:** AWS Amplify Your Ideas (`builder.aws.com`). Category: **Daily Life Enhancement**.  
> **Deadline:** **16 Jan 2027, 1:29 PM IST** (15 Jan 2027, 11:59 PM PT). Safe internal finish: **15 Jan 2027 IST**.  
> **Current status:** Not registered · Not deployed · **AWS login blocker** (password/MFA needed; `aws` & `amplify` CLIs not installed; `~/.aws` absent).  
> **Operating mode:** Single-controller captain (local repo, no crew worktrees/merge trains). Loop per task: **task → acceptance → commit+push → evidence → next**.

---

## 1. Official Judge Criteria & Weights

Verified from AWS Amplify Your Ideas Gate 3 rubric (multi-gate: Gate 1 AI+human top 100 → Gate 2 AWS experts top 50 → Gate 3 human final, 10 winners across 5 categories):

| Criterion | Weight | Baseline (pre-rework) | Target (this rework, pre-AWS deploy) | What moves the score |
|---|---:|---:|---:|---|
| Technical Innovation & Originality | 25% | 14/25 | 16/25 | Clear deterministic zero-backend voice-to-day angle; honest limits; no fake AI claims |
| Craft & Execution | 25% | 19/25 | 22/25 | Warm-paper polish, zero purple/blue, mobile 360px fixes, zero console errors, passing tests, deploy-ready `amplify.yml` dry-run |
| Practical Value & Impact | 25% | 18/25 | 20/25 | <30s golden flow (1-tap sample / voice / type → sorted day → tick → copy → reload), mobile auto-scroll to result |
| Clarity of Storytelling | 25% | 14/25 | 22/25 | Judge quickstart `README.md`, `SUBMISSION.md`, tight <3 min demo script, visible Amplify **not-deployed** proof, exact AWS steps |
| **Total (pre-deploy)** | **100%** | **65/100** | **80/100** | Live HTTPS URL on Amplify + recorded video + 500+ word article unlock final 10–15 pts |

*(Hard gate: without the live AWS Amplify URL, registration, video, and article, the submission cannot pass Gate 1. Code rework brings the repo to submission-ready polish without inventing features.)*

---

## 2. Tested Baseline Gap Analysis (`61771f3`, 28 Dec 2026 IST)

### Works (verified by `npm test` + Playwright)
- `npm test`: **12/12 passing** (157 ms) on Node v24.22.3.
- Zero console errors, zero page errors, zero failed requests across `360×740`, `390×844`, `768×1024`, `1440×900`.
- Zero horizontal overflow (empty and filled) at all 4 viewports.
- All interactive buttons and slot-jump links meet `>= 44px` height.
- Palette verified: warm cream `#f6efe2`, forest green `#1b4d3e`, amber `#d98a1c`/`#834e05`, brick `#b23a27`, warm ink `#171614`. **Zero purple, zero blue.**
- Golden flow measured: `Try a sample day` → 6 sorted items in **188 ms**; checkbox updates `1/6` + progress bar; `Copy reminders` opens accessible fallback dialog when clipboard is restricted; reload restores 6 items + `1/6`; `Clear` confirmation dialog resets to 0 items; custom input parses in **59 ms**; empty submit shows clear error banner.
- `amplify.yml` exists at root and lists `index.html`, `styles.css`, `app.js`, `planner.js` (no build step, no secrets).

### Doesn't work / Gaps (verified)
1. **No visible AWS Amplify proof in the app UI** — `ampBadgeVisible: false`. Judges opening the app see no `amplify.yml` / build-ready / **not-deployed** disclosure.
2. **No `SUBMISSION.md`** at repo root for judges or owner handoff.
3. **`README.md` lacks a <30s judge quickstart** and direct pointers to `SUBMISSION.md` and `CAPTAIN.md`.
4. **360px mobile screenshot defect (`base-mobile-360.png`):**
   - Hero `h1` wraps with single orphan word `"go."` (`Say your day in one` / `go.`).
   - Sample day text inside the capture textarea clips `"night for 20 minutes"` at the bottom (`min-height: 176px`).
   - Tapping `Try a sample day` / `Make my day` on mobile leaves Step 2 (`Your day`) below the fold with no scroll guidance.
5. **Desktop screenshot defect (`base-desktop-empty.png`):**
   - `rule-chips` wraps `"Urgent words"` alone onto a second row.
6. **No automated dry-run evidence** proving `amplify.yml`'s exact artifact list serves cleanly with zero 404s.
7. **External blockers (owner-only):** AWS Console password/MFA login, AWS CLI/Amplify CLI not installed, AWS Agent Toolkit Amplify skill not confirmed, Builder Center registration not done, live Amplify HTTPS URL absent, video not recorded, 500+ word article not published.

---

## 3. DO / DO NOT / DROP

### DO
- Keep scope strictly inside `~/Projects/dinbol`.
- Add honest, visible Amplify Hosting proof (`amplify.yml` ready · **not deployed**) in the UI footer, `README.md`, and `SUBMISSION.md`.
- Fix verified mobile 360px and desktop visual defects (orphan `h1`, clipped mobile textarea, wrapped `rule-chips`, mobile scroll to sorted day).
- Make the <30s golden flow effortless and repeatable.
- Ship `README.md` judge quickstart, `SUBMISSION.md`, tight demo script (`docs/video-script.md`), and exact AWS deploy steps (`docs/deploy-notes.md`).
- Run `npm test`, `amplify.yml` artifact dry-run, and Playwright 4-viewport verification after changes.

### DO NOT
- Do not fabricate live URLs, user counts, AWS deploy logs, or test results.
- Do not introduce purple or blue hues anywhere in CSS, HTML, or SVG.
- Do not add backend services, secrets, npm runtime dependencies, or paid AWS resources.
- Do not touch any directory outside `~/Projects/dinbol`.

### DROP (explicitly cut to ship cleanly by 15 Jan 2027)
- Account sign-in / Cognito / DynamoDB cloud sync.
- LLM / Bedrock API parsing (deterministic local rules are fast, free, and testable).
- Push notifications, calendar exports, drag-and-drop, dark mode, or custom themes.
- Rewriting from vanilla HTML/CSS/JS to React/Next.js/Vite.

---

## 4. Demo Moment (<30 seconds)

> **Moment:** One messy sentence in → instant calm day out.  
> 1. **0–5 s:** Open DinBol → tap **Try a sample day** (or tap **Speak** on HTTPS Chrome and say the 6-task sentence).  
> 2. **5–12 s:** Point out the 4 time slots (**Morning, Afternoon, Evening, Night**), `10:30 AM` urgent client call highlighted in brick red, `110 min` blocked, and natural reminder lines.  
> 3. **12–20 s:** Tick **Walk** done → progress bar and `1/6` counter update immediately.  
> 4. **20–26 s:** Tap **Copy reminders** → day-ordered reminders copied (or ready in accessible select-all dialog).  
> 5. **26–30 s:** Refresh page → plan and done state persist locally; point to honest footer badge (`Amplify Hosting ready · not deployed yet` until AWS deploy).

---

## 5. Task Queue (Deadline · Sponsor Proof · Demo)

| ID | Task | Serves | Acceptance Criteria | Commit |
|---|---|---|---|---|
| **T1** | Write `CAPTAIN.md` plan | Deadline + Sponsor proof + Demo | Official 4×25% criteria, tested gaps, DO/DO NOT/DROP, demo moment, task queue, AWS blocker present | `4068c9d` |
| **T2** | Visible Amplify **not-deployed** proof + warm-paper/mobile fixes + tests | Sponsor proof + Demo | Footer displays `amplify.yml` ready · **not deployed** in warm paper (no purple/blue); `h1` balanced; 360px textarea unclipped; `rule-chips` 1 row on desktop; mobile scrolls to `#dayCard` after sorting; new assertions pass in `npm test` | `5831530` |
| **T3** | `README.md` judge quickstart | Demo + Sponsor proof | <30s judge quickstart at top, visible `not-deployed` Amplify status, honest limits, links to `CAPTAIN.md`, `SUBMISSION.md`, `docs/` | `498a532` |
| **T4** | `SUBMISSION.md` + tightened `docs/video-script.md` + synced `docs/deploy-notes.md` & `docs/submission-checklist.md` | Deadline + Sponsor proof + Demo | Category tag (`Daily Life Enhancement`), 4×25% mapping, `$0` free-tier cost estimate, <3 min script, exact AWS Console & CLI steps, honest AWS/registration/Toolkit blockers | `825c8df` |
| **T5** | Verification pass + `amplify.yml` artifact dry-run + Playwright re-audit | Sponsor proof + Demo | `npm test` 13/13 green; isolated 4-file `amplify.yml` bundle serves cleanly (0 HTTP 404s); Playwright 4 viewports 0 errors / 0 overflow / `tapUnder44: 0` / golden flow `1.77 s`; screenshots inspected | HEAD |

### T5 Verification Evidence (28 Dec 2026 IST)
- `npm test`: **13/13 pass** (193.7 ms).
- Isolated `amplify.yml` dry-run (`index.html`, `styles.css`, `app.js`, `planner.js` copied to temp dir, served via `python3 -m http.server`): **0 HTTP 404s, 0 console/page errors, 0 failed local requests**.
- Playwright viewports (`360×740`, `390×844`, `768×1024`, `1440×900`): **0 overflow (empty/full), 0 tap targets <44px, `taClips: false`, `ampStatus: "not-deployed"` visible everywhere, `ruleChipRows: 1` on 768px & 1440px, mobile auto-scroll verified (`scrollY` 1190/1067/958)**.
- Full golden flow (sample day → tick `Walk` → copy dialog → reload persistence → clear confirm → custom parse): **1,765 ms** (<30 s).
- Palette check: zero purple/blue hex colors anywhere in `index.html`, `styles.css`, `app.js`.

---

## 6. Owner-Only Blockers (Exact Next Steps After Repo Is Ready)

1. **AWS login blocker:** Recover/sign in to AWS Console (password + MFA). Set a **$0 / low-threshold free-tier billing alert** first.
2. **Registration:** Create/confirm AWS Builder Center (`builder.aws.com`) profile and register for **AWS Amplify Your Ideas** (not registered yet).
3. **AWS Agent Toolkit note:** Confirm whether you also want to run the required AWS Agent Toolkit Amplify skill before final submission.
4. **Deploy:** Connect `Sudharsan-T/dinbol` (`main`) in AWS Amplify Hosting using root `amplify.yml` (steps in `docs/deploy-notes.md`), then test live HTTPS URL (including Chrome Web Speech API).
5. **Submit:** Record <3 min demo video on the live URL, publish 500+ word article, update live URL in `README.md` / `SUBMISSION.md`, and submit by **15 Jan 2027 IST** (before **16 Jan 2027, 1:29 PM IST** close).
