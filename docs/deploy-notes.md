# AWS Amplify deploy notes

Status as of 28 Dec 2026 IST. Nothing is deployed yet. No secrets exist in this repo and none are needed for the demo.

## Exact AWS blocker

* AWS console/account login is blocked (password needed by owner).
* Local machine check (28 Dec 2026 IST): `aws` CLI is not installed, `amplify` CLI is not installed, and `~/.aws` does not exist.
* Hackathon tracker status: not registered yet (safe target: 15 Jan 2027 IST; official close: 16 Jan 2027 at 1:29 pm IST).

## What is already ready

* Public GitHub repo pushed with MIT licence: `https://github.com/Sudharsan-T/dinbol` (branch `main`).
* Static site verified locally (`index.html`, `styles.css`, `app.js`, `planner.js`) with inline SVG favicon (no 404s), visible footer Amplify status pill (`not-deployed`), and zero external backend or secrets.
* `amplify.yml` sits at the repo root, skips the build step, and publishes the four site files.
* Local tests pass (`npm test` — 13/13 passing, including Amplify artifact reference and warm-paper palette checks).

## Why Amplify fits

DinBol is a static page today. Amplify Hosting can serve it from the public repo and give a live HTTPS link for judges (also required for Web Speech API in Chrome outside localhost).

## Steps ready to run once AWS access is unblocked

1. Sign in to AWS Console (resolve password / MFA) and set a free-tier billing alert before deploying.
2. Open **AWS Amplify** → **Create new app** → **Host a web app** → choose **GitHub**.
3. Select repository `Sudharsan-T/dinbol`, branch `main`.
4. Confirm Amplify detects `amplify.yml` from repo root (`baseDirectory: .`, files: `index.html`, `styles.css`, `app.js`, `planner.js`).
5. Add **no** environment variables. The demo needs none.
6. Click **Save and deploy** and wait for the `https://*.amplifyapp.com` live URL.
7. Open the live URL on a phone (360px+) and on a laptop. Speak a sample day in Chrome and type a sample day in another browser. Verify copy reminders, checkboxes, clear confirmation, and reload persistence.
8. Paste the verified live URL into the hackathon submission form and article.

## Optional CLI path (if AWS CLI v2 is installed and configured)

```bash
aws configure
APP_ID=$(aws amplify create-app --name dinbol --repository https://github.com/Sudharsan-T/dinbol --query 'app.appId' --output text)
aws amplify create-branch --app-id "$APP_ID" --branch-name main --enable-auto-build
aws amplify start-job --app-id "$APP_ID" --branch-name main --job-type RELEASE
```

## Cost guard

Stay on the free tier for the hackathon. Set a billing alert in AWS before the first deploy. The static site should cost nothing at demo traffic. Do not add paid services without a clear reason.

## Only if time remains

Account sync would be the next Amplify step. That means sign in and saved days across devices. Add it only after the live demo, video and article are safe. A working simple app beats a half built smart one.
