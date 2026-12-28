import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  parsePlan,
  parseTime,
  parseDuration,
  guessCategory,
  groupBySlot,
  reminderText,
  daySummary,
  sortDay,
  sanitizeItem,
  MAX_PLAN_LENGTH,
  MAX_PLAN_ITEMS,
} from "../planner.js";

test("parses times with am pm and 24 hour clock", () => {
  assert.deepEqual(parseTime("walk at 7 am"), { hour: 7, minute: 0, label: "7:00 AM" });
  assert.deepEqual(parseTime("call at 10:30 pm"), { hour: 22, minute: 30, label: "10:30 PM" });
  assert.deepEqual(parseTime("gym at 18:15"), { hour: 18, minute: 15, label: "6:15 PM" });
  assert.equal(parseTime("buy 2 litres of milk"), null);
});

test("finds a real time even when a bare number appears earlier", () => {
  assert.deepEqual(parseTime("buy 2 items at 5 pm"), { hour: 17, minute: 0, label: "5:00 PM" });
  assert.deepEqual(parseTime("study for 2 hours at 3:30 pm"), { hour: 15, minute: 30, label: "3:30 PM" });
  assert.equal(parseTime("25:00 call"), null);
  assert.equal(parseTime("12:99 meeting"), null);
  assert.equal(parseTime("15 pm invalid"), null);
});

test("parses durations", () => {
  assert.equal(parseDuration("read for 20 minutes"), 20);
  assert.equal(parseDuration("study for 1 hour"), 60);
  assert.equal(parseDuration("deep work for 1.5 hrs"), 90);
  assert.equal(parseDuration("walk for half an hour"), 30);
  assert.equal(parseDuration("call mom"), null);
});

test("splits a spoken day into sorted slots", () => {
  const items = parsePlan("buy groceries in the evening, walk at 7 am for 30 minutes, urgent call with client at 10:30 am then read a book at night");
  assert.equal(items.length, 4);
  const sorted = sortDay(items);
  assert.equal(sorted[0].slot, "morning");
  assert.match(sorted[0].title, /walk/i);
  assert.equal(sorted.at(-1).slot, "night");
  const urgent = items.find((item) => item.priority === "high");
  assert.match(urgent.title, /call with client/i);
  assert.equal(urgent.category, "work");
});

test("judge sample day end to end", () => {
  const sample = "Walk at 7 am for 30 minutes, urgent call with client at 10:30 am, study system design in the afternoon for 1 hour, buy groceries in the evening, call mom at 8 pm, read a book at night for 20 minutes";
  const items = parsePlan(sample);
  const groups = groupBySlot(items);
  assert.equal(items.length, 6);
  assert.equal(groups.morning.length, 2);
  assert.equal(groups.afternoon.length, 1);
  assert.equal(groups.evening.length, 2);
  assert.equal(groups.night.length, 1);
  assert.equal(groups.anytime.length, 0);
  assert.match(daySummary(items), /6 things planned\. 0 done\. 1 important\. 110 minutes blocked\./);
  items[0].done = true;
  assert.match(daySummary(items), /1 done/);
  assert.equal(reminderText(groups.morning[0]), "Reminder: Walk at 7:00 AM. Keep 30 minutes for it.");
});

test("groups by slot and writes reminder text", () => {
  const items = parsePlan("call mom at 8 pm, walk at 7 am for 30 minutes");
  const groups = groupBySlot(items);
  assert.equal(groups.morning.length, 1);
  assert.equal(groups.evening.length, 1);
  assert.equal(reminderText(groups.morning[0]), "Reminder: Walk at 7:00 AM. Keep 30 minutes for it.");
});

test("empty, whitespace, and null input stay empty with honest summary", () => {
  assert.deepEqual(parsePlan(""), []);
  assert.deepEqual(parsePlan("   ; , . "), []);
  assert.deepEqual(parsePlan(null), []);
  assert.deepEqual(parsePlan(undefined), []);
  assert.match(daySummary([]), /Nothing planned yet/);
  assert.match(daySummary(parsePlan("walk at 7 am")), /1 thing planned/);
});

test("mobile layout and Amplify config checks", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  const amplify = readFileSync(new URL("../amplify.yml", import.meta.url), "utf8");
  assert.match(html, /name="viewport"\s+content="width=device-width, initial-scale=1"/);
  assert.match(html, /rel="icon"\s+type="image\/svg\+xml"/);
  assert.match(css, /box-sizing:\s*border-box/);
  assert.match(css, /min-height:\s*44px/);
  assert.match(css, /overflow-wrap:\s*anywhere/);
  for (const file of ["index.html", "styles.css", "app.js", "planner.js"]) {
    assert.ok(amplify.includes(file), `amplify.yml missing ${file}`);
  }
});

test("reminder lines avoid duplicate slot phrases and use natural night grammar", () => {
  const sample = "Walk at 7 am for 30 minutes, urgent call with client at 10:30 am, study system design in the afternoon for 1 hour, buy groceries in the evening, call mom at 8 pm, read a book at night for 20 minutes";
  const groups = groupBySlot(parsePlan(sample));
  assert.equal(reminderText(groups.afternoon[0]), "Reminder: Study system design in the afternoon. Keep 60 minutes for it.");
  assert.equal(reminderText(groups.evening[1]), "Reminder: Buy groceries in the evening.");
  assert.equal(reminderText(groups.night[0]), "Reminder: Read a book at night. Keep 20 minutes for it.");
});

test("category matching uses word boundaries", () => {
  assert.equal(guessCategory("Take a moment to stretch"), "life");
  assert.equal(guessCategory("Buy bread"), "home");
  assert.equal(guessCategory("Check display settings"), "life");
  assert.equal(guessCategory("Call mom at 8 pm"), "people");
  assert.equal(guessCategory("Pay electricity bill"), "money");
});

test("splits comma-separated timed items and preserves bare numbers and thousands", () => {
  const items = parsePlan("walk at 7 am, 2 pm dentist, save 1,000 rupees, increase count by 2");
  assert.equal(items.length, 4);
  assert.equal(items[1].time.label, "2:00 PM");
  assert.equal(items[1].slot, "afternoon");
  assert.match(items[2].title, /1,000/);
  assert.match(items[3].title, /by 2/i);
});

test("neo-brutalist graph-paper design system and app accessibility contracts", () => {
  const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

  // No gradient slop anywhere in CSS (graph-paper uses crisp inline SVG grid)
  assert.doesNotMatch(css, /linear-gradient/i);
  assert.doesNotMatch(css, /radial-gradient/i);

  // Neo-brutalist core visual tokens & components
  assert.match(html, /name="theme-color"\s+content="#fffdf5"/);
  assert.match(css, /border:\s*2px solid var\(--border\)/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /\.slot-jump\s*\{[^}]*min-height:\s*44px/);
  assert.match(html, /id="stepperNav"/);
  assert.match(html, /id="traceCard"/);
  assert.match(html, /id="traceNodes"/);
  assert.match(html, /id="traceBackBtn"/);
  assert.match(html, /id="traceNextBtn"/);
  assert.match(html, /id="filterBar"/);
  assert.match(html, /id="whyCard"/);
  assert.match(html, /id="decisionCard"/);

  assert.match(app, /sortDay\(items\)/);
  assert.match(app, /dataItemId|dataset\.itemId/);
  assert.match(app, /createElement\("ul"\)/);
  assert.match(app, /draftSaveTimer/);
  assert.match(app, /clearDialog\.addEventListener\("close"/);
  assert.match(app, /remindersDialog\.addEventListener\("close"/);
});

test("security hardening: zero HTML sinks, CSP/headers, and sanitized storage", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const customHttp = readFileSync(new URL("../customHttp.yml", import.meta.url), "utf8");

  // No raw HTML injection or dynamic code execution sinks
  assert.doesNotMatch(app, /\.(?:innerHTML|outerHTML)\s*=/);
  assert.doesNotMatch(app, /insertAdjacentHTML|document\.write|eval\(|new Function/);

  // Meta CSP + referrer policy in index.html
  assert.match(html, /http-equiv="Content-Security-Policy"/);
  assert.match(html, /object-src 'none'/);
  assert.match(html, /name="referrer"\s+content="no-referrer"/);
  assert.match(html, /maxlength="5000"/);

  // Amplify Hosting security headers
  assert.match(customHttp, /Strict-Transport-Security/);
  assert.match(customHttp, /X-Content-Type-Options[\s\S]*nosniff/);
  assert.match(customHttp, /X-Frame-Options[\s\S]*DENY/);
  assert.match(customHttp, /Referrer-Policy[\s\S]*no-referrer/);
  assert.match(customHttp, /microphone=\(self\)/);
  assert.match(customHttp, /frame-ancestors 'none'/);

  // Prototype pollution and malformed item sanitization
  const malicious = [
    { id: 'bad"id', title: "Evil slot", slot: "__proto__", category: "evil", priority: "root", time: { hour: 99, minute: -5 }, durationMinutes: 999999, done: 1 },
    { title: "Ctor slot", slot: "constructor" },
    { title: "ToString slot", slot: "toString" },
    null,
    42,
    { title: "   " },
  ];
  const cleaned = malicious.map((entry, idx) => sanitizeItem(entry, idx)).filter(Boolean);
  assert.equal(cleaned.length, 3);
  assert.equal(cleaned[0].id, "item-1");
  assert.equal(cleaned[0].slot, "anytime");
  assert.equal(cleaned[0].category, "life");
  assert.equal(cleaned[0].priority, "normal");
  assert.equal(cleaned[0].time, null);
  assert.equal(cleaned[0].durationMinutes, null);
  assert.equal(cleaned[0].done, true);
  assert.equal(cleaned[1].slot, "anytime");
  assert.equal(cleaned[2].slot, "anytime");

  const grouped = groupBySlot(cleaned);
  assert.equal(grouped.anytime.length, 3);

  // Input length and item count bounds
  const huge = Array.from({ length: 200 }, (_, i) => `task ${i}`).join("\n");
  assert.ok(parsePlan(huge).length <= MAX_PLAN_ITEMS);
  assert.ok(MAX_PLAN_LENGTH === 5000);
});

test("visible Amplify not-deployed proof, artifact refs, and zero purple/blue palette", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const amplify = readFileSync(new URL("../amplify.yml", import.meta.url), "utf8");

  assert.match(html, /data-amplify-status="not-deployed"/);
  assert.match(html, /amplify\.yml/);
  assert.match(html, /Not deployed yet/i);
  assert.match(css, /h1\s*\{[^}]*text-wrap:\s*balance/s);
  assert.match(app, /scrollToDayOnMobile/);

  // Every local asset referenced by index.html/app.js must be shipped in amplify.yml
  const localRefs = [
    ...[...html.matchAll(/(?:href|src)="\.\/([^"]+)"/g)].map((m) => m[1]),
    ...[...app.matchAll(/from\s+"\.\/([^"]+)"/g)].map((m) => m[1]),
  ];
  assert.ok(localRefs.length >= 3);
  for (const ref of localRefs) {
    assert.ok(amplify.includes(`- ${ref}`), `amplify.yml missing referenced file ${ref}`);
  }

  // Verify no blue or purple saturated hex colors exist in the theme files
  const hexes = [...new Set((css + html + app).match(/#[0-9a-fA-F]{6}\b/g) || [])];
  for (const hex of hexes) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const isBlueOrPurple = b > Math.max(r, g) + 12;
    assert.equal(isBlueOrPurple, false, `Unexpected blue/purple hex found: ${hex}`);
  }
});
