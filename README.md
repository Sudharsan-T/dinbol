# DinBol

Say your day in one go, and DinBol sorts it into morning, afternoon, evening and night with times, durations and copyable reminder lines.

## Why it was built

Planning apps often ask you to fill forms before the day even begins. Talking is faster. DinBol was built as a fresh hackathon entry for AWS Amplify Your Ideas (`docs/submission-checklist.md` lists a safe finish date of 15 Jan 2027 IST and the official close as 16 Jan 2027 at 1:29 pm IST) to turn one messy voice note or typed paragraph into a clear daily schedule inside the browser.

## What it does

* Accepts spoken input via browser speech recognition or plain typed text.
* Splits one long sentence into separate tasks inside `planner.js`.
* Picks up times such as 7 am, 10:30 pm and 24 hour clock values.
* Picks up durations such as 30 minutes and 1 hour.
* Marks items containing urgent words as important.
* Groups items into morning, afternoon, evening and night, lets you tick items off, and copies reminder lines in one click.
* Saves the plan only in browser storage on your device.

## Tech used

* Plain HTML, CSS and ES module JavaScript (`index.html`, `styles.css`, `app.js`, `planner.js`)
* Node.js built in test runner for `tests/planner.test.mjs`
* Python `http.server` for local serving via `npm start`
* `amplify.yml` configured to publish the static site on AWS Amplify Hosting

## How to run it

```bash
npm start
```

Open http://127.0.0.1:8000 in a browser. Voice typing works best in Chrome; typing works in every browser.

## How to test it

```bash
npm test
```

## Current status and limits

* All 12 Node tests in `tests/planner.test.mjs` pass.
* Pushed to the public GitHub repo (`https://github.com/Sudharsan-T/dinbol`), MIT licensed.
* Not deployed to AWS Amplify yet — blocked on AWS account access/password and missing `aws`/`amplify` CLIs locally; exact blocker and ready-to-run deploy steps live in `docs/deploy-notes.md`.
* Voice typing depends on browser speech recognition support.
* Task splitting and time extraction use simple deterministic rules, not a language model.
* There are no accounts, no cloud sync, no server and no phone reminders in this version.
* Planning notes for the demo video, article outline and submission checklist live in `docs/`.

## Licence

MIT. See `LICENSE`.
