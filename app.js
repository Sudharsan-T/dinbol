import { parsePlan, groupBySlot, reminderText, daySummary } from "./planner.js";

const input = document.querySelector("#planInput");
const dayView = document.querySelector("#dayView");
const summary = document.querySelector("#summary");
const voiceNote = document.querySelector("#voiceNote");
const copyNote = document.querySelector("#copyNote");
const STORAGE_KEY = "dinbol-day-v1";
const SLOT_LABELS = { morning: "Morning", afternoon: "Afternoon", evening: "Evening", night: "Night", anytime: "Anytime" };

let items = load();

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved && Array.isArray(saved.items)) {
      input.value = saved.text || "";
      return saved.items;
    }
  } catch { /* start fresh */ }
  return [];
}

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ text: input.value, items })); } catch { /* ignore storage errors */ }
}

function render() {
  summary.textContent = daySummary(items);
  dayView.innerHTML = "";
  const groups = groupBySlot(items);
  for (const [slot, group] of Object.entries(groups)) {
    if (!group.length) continue;
    const section = document.createElement("section");
    section.className = "slot";
    const heading = document.createElement("h3");
    heading.textContent = SLOT_LABELS[slot];
    section.append(heading);
    for (const item of group) {
      const row = document.createElement("label");
      row.className = item.done ? "item done" : "item";
      const box = document.createElement("input");
      box.type = "checkbox";
      box.checked = item.done;
      box.addEventListener("change", () => { item.done = box.checked; save(); render(); });
      const body = document.createElement("span");
      const meta = [item.time?.label, item.durationMinutes ? `${item.durationMinutes} min` : null, item.category, item.priority === "high" ? "important" : null].filter(Boolean).join(" · ");
      body.innerHTML = "";
      const title = document.createElement("strong");
      title.textContent = item.title;
      const small = document.createElement("small");
      small.textContent = `${meta} — ${reminderText(item)}`;
      body.append(title, small);
      row.append(box, body);
      section.append(row);
    }
    dayView.append(section);
  }
  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "note";
    empty.textContent = "No plan yet. Speak or type above, then tap Make my day.";
    dayView.append(empty);
  }
}

document.querySelector("#makeBtn").addEventListener("click", () => {
  items = parsePlan(input.value);
  save();
  render();
});

document.querySelector("#sampleBtn").addEventListener("click", () => {
  input.value = "Walk at 7 am for 30 minutes, urgent call with client at 10:30 am, study system design in the afternoon for 1 hour, buy groceries in the evening, call mom at 8 pm, read a book at night for 20 minutes";
  items = parsePlan(input.value);
  save();
  render();
});

document.querySelector("#clearBtn").addEventListener("click", () => {
  input.value = "";
  items = [];
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore storage errors */ }
  render();
});

document.querySelector("#copyBtn").addEventListener("click", async () => {
  if (!items.length) { copyNote.textContent = "Make a day first, then copy the reminders."; return; }
  const text = items.map(reminderText).join("\n");
  try {
    await navigator.clipboard.writeText(text);
    copyNote.textContent = "Reminders copied. Paste them anywhere you like.";
  } catch {
    copyNote.textContent = text;
  }
});

document.querySelector("#speakBtn").addEventListener("click", () => {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    voiceNote.textContent = "Voice typing is not available in this browser. Typing works the same way. Try Chrome for voice.";
    return;
  }
  const recognition = new Recognition();
  recognition.lang = "en-IN";
  recognition.interimResults = true;
  voiceNote.textContent = "Listening. Say your whole day, then pause.";
  recognition.onresult = (event) => {
    const transcript = [...event.results].map((result) => result[0].transcript).join(" ");
    input.value = transcript;
  };
  recognition.onerror = () => { voiceNote.textContent = "Voice stopped early. Your words so far are in the box. You can type the rest."; };
  recognition.onend = () => {
    if (input.value.trim()) {
      items = parsePlan(input.value);
      save();
      render();
      voiceNote.textContent = "Done. Your day is sorted below.";
    }
  };
  recognition.start();
});

render();
