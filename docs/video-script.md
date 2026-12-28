# Demo Video Script (Under 2 Minutes)

> **Target length:** **1:50** (well under the 3-minute hackathon cap).  
> **Format:** Face on camera for Hook & Close. Screen recording for Problem, Demo Moment, and How It Works. No stock footage.  
> **Record on:** Verified live `https://*.amplifyapp.com` URL *(currently **not deployed yet** — blocked on AWS login).*

---

## Exact Sample Sentence (Copy / Say Verbatim)

> `Walk at 7 am for 30 minutes, urgent call with client at 10:30 am, study system design in the afternoon for 1 hour, buy groceries in the evening, call mom at 8 pm, read a book at night for 20 minutes`

*(Produces 6 items across all 4 slots: 2 Morning, 1 Afternoon, 2 Evening, 1 Night · 1 Important · 110 minutes blocked.)*

---

## Beat-by-Beat Script

### 1. Hook — 0:00 to 0:10 (Face on camera)
> "My day used to live in my head — and fall apart by noon. Planning apps made me fill forms before I even started. So I built **DinBol**."

### 2. Problem — 0:10 to 0:25 (Screen: blank todo form → switch to DinBol)
> "Typing one task at a time into forms kills the habit on day one. Talking is faster. With DinBol, you say your whole day in one sentence and get a calm plan back in under a second."

### 3. Golden Demo Moment — 0:25 to 1:10 (Screen: DinBol live Amplify URL)
- **0:25–0:35:** Tap **Speak** (in Chrome on HTTPS) and say the sample sentence — OR tap **Try a sample day** if recording silently.
  > "Watch — one messy sentence goes in..."
- **0:35–0:48:** Sorted day appears across **Morning, Afternoon, Evening, and Night**. Hover/point to `10:30 AM` **Call with client** (`Important` brick highlight) and `110 min` blocked.
  > "...and DinBol sorts six tasks into Morning, Afternoon, Evening, and Night, pulls out times and lengths, and flags the urgent client call automatically."
- **0:48–0:58:** Tick **Walk** done → point to progress bar and `1/6`.
  > "Check one off, and your day progress updates immediately."
- **0:58–1:05:** Tap **Copy reminders** → paste into a visible notepad/doc so viewers see the clean lines (`Reminder: Walk at 7:00 AM. Keep 30 minutes for it.`).
  > "One click gives you clean reminder lines you can paste anywhere."
- **1:05–1:10:** Refresh the browser tab — the 6 items and `1/6` stay right there.
  > "Refresh the page — it stays saved in your browser."

### 4. How It Works & AWS Amplify — 1:10 to 1:35 (Screen: briefly show `planner.js` or `amplify.yml` + app footer)
> "There is no signup, no server, and no secret keys. The sorting runs locally with deterministic JavaScript rules in `planner.js`, tested with 13 Node unit tests. The static site deploys straight from GitHub through **AWS Amplify Hosting** using a 15-line `amplify.yml` — zero dollars a month on the free tier."

*(If recording locally BEFORE Amplify deploy for a dry run, explicitly say: "Today this recording is local; AWS Amplify config is ready in `amplify.yml` and not deployed yet.")*

### 5. Honest Limit + Close — 1:35 to 1:50 (Face on camera)
> "Voice typing works best in Chrome; typing works in every browser. Try the live link with your own messy morning note — and tell me what it misses. Thanks for watching!"

---

## Pre-Recording Checks
- Browser zoom at 100%, clean window (no distracting bookmarks/tabs).
- Clear `localStorage` before starting so **No plan yet** empty state appears at 0:25.
- Test microphone permission on the HTTPS Amplify URL first.
- Show one 390px mobile preview clip (optional 5 seconds) if you want to highlight responsive layout and auto-scroll.
