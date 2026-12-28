# SUBMISSION.md — AWS Amplify Your Ideas Packet

> **Status:** Draft ready for owner completion · **NOT REGISTERED** · **NOT DEPLOYED YET**  
> **Official Close:** **16 Jan 2027, 1:29 PM IST** (15 Jan 2027, 11:59 PM PT)  
> **Safe Target Submit:** **15 Jan 2027 IST**

---

## Entry Metadata

| Field | Value |
|---|---|
| **App Name** | DinBol |
| **Tagline** | Say your day in one go. See your day clearly. |
| **Category Tag** | **Daily Life Enhancement** |
| **Public Repo** | `https://github.com/Sudharsan-T/dinbol` (branch `main`) |
| **Licence** | MIT (`LICENSE`) |
| **Live Amplify URL** | `PENDING — blocked on AWS Console login/MFA` |
| **Demo Video (<3 min)** | `PENDING — record on live Amplify URL using docs/video-script.md` |
| **Build Article (500+ words)** | `PENDING — draft from docs/article-outline.md after live URL works` |
| **Builder Center Profile** | `PENDING — not registered yet (builder.aws.com)` |

---

## One-Line Pitch

Planning apps ask you to fill forms before your day starts. DinBol lets you say or paste your messy day in one sentence and instantly sorts it into Morning, Afternoon, Evening, and Night with times, durations, urgent highlights, and one-click copyable reminder lines — all locally in the browser with zero signup and zero backend cost.

---

## How DinBol Maps to Judge Criteria (4 × 25%)

| Criterion (Weight) | Evidence in Repo |
|---|---|
| **Technical Innovation & Originality (25%)** | Zero-backend, zero-secret deterministic voice-to-day parser (`planner.js`) that splits natural run-on speech, detects 12h/24h times while rejecting invalid values & bare numbers, handles durations and word-boundary categories, and avoids duplicate slot grammar. Fast (<200 ms), offline-safe, and honest (no fake AI claims). |
| **Craft & Execution (25%)** | Flat warm-paper editorial UI (zero purple/blue), semantic HTML5, accessible focus management & native `<dialog>` modals, `>= 44px` tap targets, mobile 360px polish with auto-scroll to sorted output, 13/13 Node built-in tests, Playwright verified across 4 viewports (0 console errors, 0 horizontal overflow). |
| **Practical Value & Impact (25%)** | <30s golden flow from messy note → sorted schedule → checked progress → copied reminder lines → local persistence across reloads. Works on phone and laptop; typing works in every browser, voice typing works in Chrome (`en-IN`). |
| **Clarity of Storytelling (25%)** | <30s judge quickstart in `README.md`, transparent `amplify.yml` **not-deployed** disclosure inside the app footer & docs, tight ~2-min script in `docs/video-script.md`, structured article outline in `docs/article-outline.md`, and complete `CAPTAIN.md` plan/evidence log. |

---

## AWS Amplify Hosting Proof (Not Deployed Yet)

- **Build spec:** [`amplify.yml`](./amplify.yml) (`version: 1`, `baseDirectory: .`, no build command, no secrets, no env vars).
- **Artifact files (exact match verified by automated test & local dry-run):**
  - `index.html`
  - `styles.css`
  - `app.js`
  - `planner.js`
- **In-app disclosure:** Footer badge reads `AWS Amplify Hosting ready (amplify.yml) · Not deployed yet` (`data-amplify-status="not-deployed"`).
- **Why Amplify fits:** Static Hosting gives DinBol a fast global HTTPS URL (also required by browsers for Web Speech API outside `localhost`) directly from GitHub with zero servers to maintain.

### Projected Running Cost

| Component | Projected Cost (Demo / Hackathon Traffic) |
|---|---|
| AWS Amplify Hosting (static site, no SSR, no backend) | **$0 / month** on AWS Free Tier |
| Runtime APIs / LLMs / Database / Auth | **$0 / month** (none used) |
| Secrets / Env Vars | None required |

*Guardrail: enable an AWS billing alert before the first deploy.*

---

## Exact AWS Deploy Steps (Run Once Login Is Unblocked)

### Console Path (Fastest)
1. Sign in to AWS Console (resolve password / MFA) and enable a **free-tier billing alert**.
2. Open **AWS Amplify** → **Create new app** → **Host a web app** → choose **GitHub**.
3. Select `Sudharsan-T/dinbol`, branch `main`.
4. Confirm Amplify detects root `amplify.yml` (`baseDirectory: .`, files: `index.html`, `styles.css`, `app.js`, `planner.js`).
5. Add **no** environment variables.
6. Click **Save and deploy** and copy the `https://*.amplifyapp.com` URL.
7. Smoke test the live HTTPS URL on mobile (360px+) and laptop: sample day, **Speak** in Chrome, custom text, tick checkbox, copy reminders, clear dialog, reload persistence.

### Optional CLI Path (After Installing AWS CLI v2)
```bash
aws configure
APP_ID=$(aws amplify create-app --name dinbol --repository https://github.com/Sudharsan-T/dinbol --query 'app.appId' --output text)
aws amplify create-branch --app-id "$APP_ID" --branch-name main --enable-auto-build
aws amplify start-job --app-id "$APP_ID" --branch-name main --job-type RELEASE
```

*(Note: After live deploy succeeds, replace `Not deployed yet` in `index.html`, `README.md`, `SUBMISSION.md`, and `docs/deploy-notes.md` with the verified `https://*.amplifyapp.com` URL before recording the video and submitting.)*

---

## Remaining Owner-Only Blockers

1. **AWS Console access:** Password/MFA login required (`aws` CLI, `amplify` CLI, and `~/.aws` are not present on this machine).
2. **Hackathon registration:** Not registered yet on `builder.aws.com` (AWS Amplify Your Ideas).
3. **AWS Agent Toolkit requirement:** Confirm/complete the hackathon's AWS Agent Toolkit (with AWS Amplify skill) step if required for submission eligibility.
4. **Live HTTPS verification + media:** Deploy on Amplify, verify live link on phone + desktop, record <3 min demo video, publish 500+ word article, and submit by **15 Jan 2027 IST**.

---

## Checklist Before Clicking Submit

- [x] Public GitHub repo with MIT licence (`Sudharsan-T/dinbol`)
- [x] `README.md` judge quickstart + honest limits + Amplify proof
- [x] `amplify.yml` validated & exact 4-file dry-run clean
- [x] 13/13 Node tests passing + Playwright 4-viewport verification
- [x] Demo script (`docs/video-script.md`) & article outline (`docs/article-outline.md`) ready
- [ ] AWS Builder Center registration completed
- [ ] AWS Agent Toolkit Amplify skill check completed (per contest rules)
- [ ] Live `https://*.amplifyapp.com` URL deployed & tested on phone + laptop
- [ ] <3 min demo video recorded on live URL & uploaded
- [ ] 500+ word article published with live URL + repo link + cost estimate
- [ ] Final submission sent by **15 Jan 2027 IST** (proof saved)
