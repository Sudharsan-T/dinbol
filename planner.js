// DinBol core logic. Pure functions so the day plan can be tested without a browser.

const CATEGORY_WORDS = {
  health: ["walk", "run", "gym", "yoga", "doctor", "medicine", "sleep", "water", "exercise", "clinic"],
  people: ["mom", "dad", "mother", "father", "friend", "family", "birthday", "visit", "amma", "appa"],
  work: ["meeting", "call", "email", "mail", "report", "interview", "office", "client", "code", "deploy", "standup"],
  study: ["study", "read", "learn", "course", "practice", "exam", "revise", "book", "class"],
  home: ["buy", "groceries", "cook", "clean", "laundry", "milk", "vegetables", "repair", "home"],
  money: ["pay", "bill", "rent", "bank", "budget", "invoice", "transfer"],
};

const SLOT_WORDS = {
  morning: ["morning", "breakfast", "sunrise"],
  afternoon: ["afternoon", "lunch", "noon"],
  evening: ["evening", "dinner", "sunset"],
  night: ["night", "bedtime", "before sleep"],
};

export function slotForHour(hour) {
  if (hour === null || hour === undefined) return "anytime";
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  if (hour < 21) return "evening";
  return "night";
}

export function parseTime(text) {
  const lower = String(text || "").toLowerCase();
  for (const match of lower.matchAll(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/g)) {
    let hour = Number(match[1]);
    const minute = match[2] ? Number(match[2]) : 0;
    const suffix = match[3];
    if (hour > 23 || minute > 59) continue;
    if (!suffix && !match[2]) continue; // a bare number is not a time
    if (suffix === "pm" && hour > 12) continue;
    if (suffix === "am" && hour > 12) continue;
    if (suffix === "pm" && hour < 12) hour += 12;
    if (suffix === "am" && hour === 12) hour = 0;
    return { hour, minute, label: formatTime(hour, minute) };
  }
  return null;
}

export function formatTime(hour, minute = 0) {
  const suffix = hour >= 12 ? "PM" : "AM";
  const shown = hour % 12 === 0 ? 12 : hour % 12;
  return `${shown}:${String(minute).padStart(2, "0")} ${suffix}`;
}

export function parseDuration(text) {
  const lower = text.toLowerCase();
  const hours = lower.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)\b/);
  if (hours) return Math.round(Number(hours[1]) * 60);
  const minutes = lower.match(/(\d+)\s*(?:minutes?|mins?)\b/);
  if (minutes) return Number(minutes[1]);
  if (/\bhalf an hour\b/.test(lower)) return 30;
  return null;
}

export function guessCategory(text) {
  const lower = String(text || "").toLowerCase();
  for (const [category, words] of Object.entries(CATEGORY_WORDS)) {
    if (words.some((word) => new RegExp(`\\b${word}\\b`, "i").test(lower))) return category;
  }
  return "life";
}

export function guessSlot(text, time) {
  if (time) return slotForHour(time.hour);
  const lower = text.toLowerCase();
  for (const [slot, words] of Object.entries(SLOT_WORDS)) {
    if (words.some((word) => lower.includes(word))) return slot;
  }
  return "anytime";
}

function cleanTitle(text) {
  return text
    .replace(/\b(?:at|by|around)\s+(?:\d{1,2}:\d{2}(?:\s*(?:am|pm))?|\d{1,2}\s*(?:am|pm))\b/gi, "")
    .replace(/\bfor\s+(\d+(\.\d+)?\s*(hours?|hrs?|minutes?|mins?)|half an hour)\b/gi, "")
    .replace(/\b(?:in the (?:morning|afternoon|evening|night)|at night|this (?:morning|afternoon|evening)|before sleep|at noon|around noon)\b/gi, "")
    .replace(/\b(urgent|important|please|remind me to|i need to|i have to|i want to)\b/gi, "")
    .replace(/\s+/g, " ")
    .replace(/^[\s,.;]+|[\s,.;]+$/g, "")
    .trim();
}

export function splitPlan(text) {
  return String(text || "")
    .split(/\n|;|\.(?=\s|$)|,\s*(?=(?:then\s+)?[a-z])|,\s+(?=\d{1,2}(?::\d{2})?\s*(?:am|pm)\b|\d{1,2}:\d{2}\b)|\s+then\s+|\s+and then\s+/i)
    .map((part) => part.replace(/^[\s,.;]+|[\s,.;]+$/g, "").trim())
    .filter(Boolean);
}

export function parsePlan(text) {
  return splitPlan(text).map((raw, index) => {
    const time = parseTime(raw);
    const title = cleanTitle(raw) || raw;
    const priority = /\b(urgent|important|must|deadline)\b/i.test(raw) ? "high" : "normal";
    return {
      id: `item-${index + 1}`,
      title: title.charAt(0).toUpperCase() + title.slice(1),
      raw,
      time,
      durationMinutes: parseDuration(raw),
      category: guessCategory(raw),
      slot: guessSlot(raw, time),
      priority,
      done: false,
    };
  });
}

const SLOT_ORDER = { morning: 0, afternoon: 1, evening: 2, night: 3, anytime: 4 };

export function sortDay(items) {
  return [...items].sort((a, b) => {
    const slotDiff = SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot];
    if (slotDiff !== 0) return slotDiff;
    const aTime = a.time ? a.time.hour * 60 + a.time.minute : Number.MAX_SAFE_INTEGER;
    const bTime = b.time ? b.time.hour * 60 + b.time.minute : Number.MAX_SAFE_INTEGER;
    if (aTime !== bTime) return aTime - bTime;
    if (a.priority !== b.priority) return a.priority === "high" ? -1 : 1;
    return 0;
  });
}

export function groupBySlot(items) {
  const groups = { morning: [], afternoon: [], evening: [], night: [], anytime: [] };
  for (const item of sortDay(items)) groups[item.slot].push(item);
  return groups;
}

const SLOT_PHRASES = {
  morning: "in the morning",
  afternoon: "in the afternoon",
  evening: "in the evening",
  night: "at night",
};

export function reminderText(item) {
  const slotPhrase = SLOT_PHRASES[item.slot];
  const when = item.time
    ? ` at ${item.time.label}`
    : slotPhrase && !item.title.toLowerCase().includes(slotPhrase)
      ? ` ${slotPhrase}`
      : "";
  const length = item.durationMinutes ? ` Keep ${item.durationMinutes} minutes for it.` : "";
  return `Reminder: ${item.title}${when}.${length}`;
}

export function daySummary(items) {
  if (!items.length) return "Nothing planned yet. Say your day in one go and DinBol will sort it.";
  const done = items.filter((item) => item.done).length;
  const high = items.filter((item) => item.priority === "high").length;
  const minutes = items.reduce((sum, item) => sum + (item.durationMinutes || 0), 0);
  const parts = [`${items.length} thing${items.length === 1 ? "" : "s"} planned`, `${done} done`];
  if (high) parts.push(`${high} important`);
  if (minutes) parts.push(`${minutes} minutes blocked`);
  return parts.join(". ") + ".";
}
