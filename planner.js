// DinBol core logic. Pure functions so the day plan can be tested without a browser.

export const MAX_PLAN_LENGTH = 5000;
export const MAX_PLAN_ITEMS = 100;

export const VALID_SLOTS = Object.freeze(["morning", "afternoon", "evening", "night", "anytime"]);
export const VALID_CATEGORIES = Object.freeze(["health", "people", "work", "study", "home", "money", "life"]);

const CATEGORY_WORDS = {
  health: ["walk", "run", "gym", "yoga", "doctor", "medicine", "sleep", "water", "exercise", "clinic"],
  people: ["mom", "dad", "mother", "father", "friend", "family", "birthday", "visit", "amma", "appa"],
  work: ["meeting", "call", "email", "mail", "report", "interview", "office", "client", "code", "deploy", "standup"],
  study: ["study", "read", "learn", "course", "practice", "exam", "revise", "book", "class"],
  home: ["buy", "groceries", "cook", "clean", "laundry", "milk", "vegetables", "repair", "home"],
  money: ["pay", "bill", "rent", "bank", "budget", "invoice", "transfer"],
};

const CATEGORY_REGEXES = Object.entries(CATEGORY_WORDS).map(([category, words]) => [
  category,
  new RegExp(`\\b(?:${words.join("|")})\\b`, "i"),
]);

const SLOT_WORDS = {
  morning: ["morning", "breakfast", "sunrise"],
  afternoon: ["afternoon", "lunch", "noon"],
  evening: ["evening", "dinner", "sunset"],
  night: ["night", "bedtime", "before sleep"],
};

function normalizeMeridiem(text) {
  return String(text || "")
    .replace(/\b([ap])\.m\.?(?=\s|$|[,;!?])/gi, "$1m")
    .replace(/\bin the night\b/gi, "at night");
}

export function slotForHour(hour) {
  if (hour === null || hour === undefined) return "anytime";
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  if (hour < 21) return "evening";
  return "night";
}

function inferMeridiemFromContext(hour, lower) {
  if (hour < 1 || hour > 11) return hour;
  const saysEvening = /\b(?:evening|dinner|sunset)\b/.test(lower);
  const saysNight = /\b(?:night|bedtime|before sleep)\b/.test(lower);
  const saysAfternoon = /\b(?:afternoon|lunch)\b/.test(lower);
  if (saysEvening || (saysNight && hour >= 5) || (saysAfternoon && hour <= 6)) {
    return hour + 12;
  }
  return hour;
}

export function parseTime(text) {
  const lower = normalizeMeridiem(text).toLowerCase();
  for (const match of lower.matchAll(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/g)) {
    let hour = Number(match[1]);
    const minute = match[2] ? Number(match[2]) : 0;
    const suffix = match[3];
    if (hour > 23 || minute > 59) continue;

    // Accept bare clock hour only when preceded by at/by/around/before AND paired with a slot cue
    const matchIndex = match.index ?? 0;
    const before = lower.slice(Math.max(0, matchIndex - 10), matchIndex);
    const hasTimePrep = /\b(?:at|by|around|before)\s+$/.test(before);
    const hasSlotCue = /\b(?:morning|afternoon|evening|night|dinner|lunch|bedtime)\b/.test(lower);
    if (!suffix && !match[2] && !(hasTimePrep && hasSlotCue && hour >= 1 && hour <= 12)) {
      continue;
    }

    if (suffix === "pm" && hour > 12) continue;
    if (suffix === "am" && hour > 12) continue;
    if (suffix === "pm" && hour < 12) hour += 12;
    if (suffix === "am" && hour === 12) hour = 0;
    if (!suffix && hour >= 1 && hour <= 11) {
      hour = inferMeridiemFromContext(hour, lower);
    }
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
  const lower = String(text || "").toLowerCase();
  const combo = lower.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)\s*(?:and\s*)?(\d+)\s*(?:minutes?|mins?)\b/);
  if (combo) return Math.round(Number(combo[1]) * 60) + Number(combo[2]);
  const hours = lower.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)\b/);
  if (hours) return Math.round(Number(hours[1]) * 60);
  const minutes = lower.match(/(\d+)\s*(?:minutes?|mins?)\b/);
  if (minutes) return Number(minutes[1]);
  if (/\bhalf an hour\b/.test(lower)) return 30;
  return null;
}

export function guessCategory(text) {
  const lower = String(text || "").toLowerCase();
  for (const [category, pattern] of CATEGORY_REGEXES) {
    if (pattern.test(lower)) return category;
  }
  return "life";
}

export function guessSlot(text, time) {
  if (time) return slotForHour(time.hour);
  const lower = normalizeMeridiem(text).toLowerCase();
  for (const [slot, words] of Object.entries(SLOT_WORDS)) {
    if (words.some((word) => lower.includes(word))) return slot;
  }
  return "anytime";
}

function cleanTitle(text) {
  return normalizeMeridiem(text)
    .replace(/^(?:and\s+)?then\s+/i, "")
    .replace(/\b(?:at|by|around|before)\s+(?:\d{1,2}:\d{2}(?:\s*(?:am|pm))?|\d{1,2}\s*(?:am|pm))\b/gi, "")
    .replace(/\b(?:at|by|around|before)\s+(\d{1,2})\b(?=\s*(?:in the (?:morning|afternoon|evening|night)|at night|this (?:morning|afternoon|evening)))/gi, "")
    .replace(/\bfor\s+(\d+(?:\.\d+)?\s*(?:hours?|hrs?)\s*(?:and\s*)?\d+\s*(?:minutes?|mins?)|\d+(?:\.\d+)?\s*(?:hours?|hrs?|minutes?|mins?)|half an hour)\b/gi, "")
    .replace(/\b(?:in the (?:morning|afternoon|evening|night)|at night|this (?:morning|afternoon|evening)|before sleep|at noon|around noon)\b/gi, "")
    .replace(/\b(?:urgent|important|please|remind me to|i need to|i have to|i want to)\b/gi, "")
    .replace(/\s+/g, " ")
    .replace(/^[\s,.;:!\-–—]+|[\s,.;]+$/g, "")
    .trim();
}

export function splitPlan(text) {
  const bounded = normalizeMeridiem(String(text || "").slice(0, MAX_PLAN_LENGTH));
  return bounded
    .split(/\n|;|\.(?=\s|$)|,\s*(?:(?:and\s+)?then\s+)?(?=[a-z])|,\s+(?=\d{1,2}(?::\d{2})?\s*(?:am|pm)\b|\d{1,2}:\d{2}\b)|\s+and\s+then\s+|\s+then\s+/i)
    .map((part) => part.replace(/^[\s,.;:!\-–—]+|[\s,.;]+$/g, "").trim())
    .filter(Boolean)
    .slice(0, MAX_PLAN_ITEMS);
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

const SLOT_ORDER = Object.assign(Object.create(null), {
  morning: 0,
  afternoon: 1,
  evening: 2,
  night: 3,
  anytime: 4,
});

function safeSlot(slot) {
  return typeof slot === "string" && Object.hasOwn(SLOT_ORDER, slot) ? slot : "anytime";
}

function safeCategory(category) {
  return typeof category === "string" && VALID_CATEGORIES.includes(category) ? category : "life";
}

function safeTime(time) {
  if (!time || typeof time !== "object") return null;
  const hour = Number(time.hour);
  const minute = Number(time.minute);
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) return null;
  if (!Number.isInteger(minute) || minute < 0 || minute > 59) return null;
  return { hour, minute, label: formatTime(hour, minute) };
}

export function sanitizeItem(entry, index = 0) {
  if (!entry || typeof entry !== "object") return null;
  const raw = typeof entry.raw === "string" ? entry.raw.slice(0, 500).trim() : "";
  const rawTitle = typeof entry.title === "string" ? entry.title.slice(0, 500).trim() : raw;
  if (!rawTitle) return null;
  const duration = Number(entry.durationMinutes);
  const durationMinutes = Number.isFinite(duration) && duration > 0 && duration <= 1440 ? Math.round(duration) : null;
  const id = typeof entry.id === "string" && /^item-\d{1,4}$/.test(entry.id) ? entry.id : `item-${index + 1}`;
  return {
    id,
    title: rawTitle,
    raw: raw || rawTitle,
    time: safeTime(entry.time),
    durationMinutes,
    category: safeCategory(entry.category),
    slot: safeSlot(entry.slot),
    priority: entry.priority === "high" ? "high" : "normal",
    done: Boolean(entry.done),
  };
}

export function sortDay(items) {
  return [...items].sort((a, b) => {
    const slotDiff = SLOT_ORDER[safeSlot(a.slot)] - SLOT_ORDER[safeSlot(b.slot)];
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
  for (const item of sortDay(items)) {
    const slot = safeSlot(item.slot);
    if (Object.hasOwn(groups, slot)) groups[slot].push(item);
  }
  return groups;
}

const SLOT_PHRASES = {
  morning: "in the morning",
  afternoon: "in the afternoon",
  evening: "in the evening",
  night: "at night",
};

export function reminderText(item) {
  const slot = safeSlot(item.slot);
  const slotPhrase = SLOT_PHRASES[slot];
  const hasSlotWord = slot !== "anytime" && new RegExp(`\\b${slot}\\b`, "i").test(item.title);
  const when = item.time
    ? ` at ${item.time.label}`
    : slotPhrase && !hasSlotWord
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
