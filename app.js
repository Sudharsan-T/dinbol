import { parsePlan, sortDay, groupBySlot, reminderText, daySummary } from "./planner.js";

const input = document.querySelector("#planInput");
const form = document.querySelector("#planForm");
const dayCard = document.querySelector("#dayCard");
const dayView = document.querySelector("#dayView");
const summary = document.querySelector("#summary");
const voiceNote = document.querySelector("#voiceNote");
const copyNote = document.querySelector("#copyNote");
const charCount = document.querySelector("#charCount");
const todayChip = document.querySelector("#todayChip");
const statsStrip = document.querySelector("#statsStrip");
const statPlanned = document.querySelector("#statPlanned");
const statDone = document.querySelector("#statDone");
const statImportant = document.querySelector("#statImportant");
const statMinutes = document.querySelector("#statMinutes");
const progressFill = document.querySelector("#progressFill");
const slotNav = document.querySelector("#slotNav");
const speakBtn = document.querySelector("#speakBtn");
const speakLabel = speakBtn.querySelector(".btn-label");
const sampleBtn = document.querySelector("#sampleBtn");
const clearBtn = document.querySelector("#clearBtn");
const copyBtn = document.querySelector("#copyBtn");
const toast = document.querySelector("#toast");
const toastText = document.querySelector("#toastText");
const clearDialog = document.querySelector("#clearDialog");
const cancelClearBtn = document.querySelector("#cancelClearBtn");
const confirmClearBtn = document.querySelector("#confirmClearBtn");
const remindersDialog = document.querySelector("#remindersDialog");
const remindersText = document.querySelector("#remindersText");
const selectRemindersBtn = document.querySelector("#selectRemindersBtn");
const closeRemindersBtn = document.querySelector("#closeRemindersBtn");

const STORAGE_KEY = "dinbol-day-v1";
const SAMPLE_DAY =
  "Walk at 7 am for 30 minutes, urgent call with client at 10:30 am, study system design in the afternoon for 1 hour, buy groceries in the evening, call mom at 8 pm, read a book at night for 20 minutes";
const SLOT_LABELS = {
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
  night: "Night",
  anytime: "Anytime",
};
const SLOT_ICON_PATHS = {
  morning: '<circle cx="12" cy="14" r="4" stroke="currentColor" stroke-width="2"/><path d="M12 5v2M5.6 8.6l1.4 1.4M18.4 8.6l-1.4 1.4M4 17h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  afternoon: '<circle cx="12" cy="12" r="4.2" stroke="currentColor" stroke-width="2"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  evening: '<path d="M7 15a5 5 0 0 1 10 0" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M4 15h16M7 19h10M12 5v3M6.2 7.5l1.8 1.8M17.8 7.5L16 9.3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  night: '<path d="M19 14.5A7 7 0 0 1 9.5 5a7 7 0 1 0 9.5 9.5z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  anytime: '<circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="2"/><path d="M12 8v4l2.8 1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
};
const CHECK_SVG =
  '<svg class="item-check-mark" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 8.5l3 3 6-6.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

let items = load();
let activeRecognition = null;
let toastTimer = null;
let draftSaveTimer = null;
let storageWarned = false;
let clearConfirmed = false;

function setTodayDate() {
  try {
    todayChip.textContent = new Intl.DateTimeFormat(undefined, {
      weekday: "short",
      day: "numeric",
      month: "short",
    }).format(new Date());
  } catch {
    todayChip.textContent = new Date().toDateString();
  }
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved && Array.isArray(saved.items)) {
      input.value = typeof saved.text === "string" ? saved.text : "";
      return saved.items;
    }
  } catch {
    /* start fresh */
  }
  return [];
}

function cancelPendingDraftSave() {
  if (draftSaveTimer) {
    clearTimeout(draftSaveTimer);
    draftSaveTimer = null;
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ text: input.value, items }));
    return true;
  } catch {
    if (!storageWarned) {
      storageWarned = true;
      setBanner(voiceNote, "Browser storage is unavailable. Your plan still works here, but won't save after refresh.", "info");
    }
    return false;
  }
}

function setBanner(el, message, tone = "info") {
  if (!message) {
    el.hidden = true;
    el.textContent = "";
    delete el.dataset.tone;
    return;
  }
  el.hidden = false;
  el.dataset.tone = tone;
  el.textContent = message;
}

function showToast(message, tone = "info") {
  if (toastTimer) clearTimeout(toastTimer);
  toastText.textContent = message;
  toast.dataset.tone = tone;
  toast.hidden = false;
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 3000);
}

function updateInputMeta() {
  const len = input.value.length;
  charCount.textContent = `${len} ${len === 1 ? "char" : "chars"}`;
  clearBtn.disabled = !len && !items.length;
}

function formatDurationBadge(minutes) {
  if (!minutes) return null;
  if (minutes >= 60 && minutes % 60 === 0) {
    const hrs = minutes / 60;
    return `${hrs} ${hrs === 1 ? "hr" : "hrs"}`;
  }
  return `${minutes} min`;
}

function setListeningUI(isListening) {
  speakBtn.classList.toggle("is-listening", isListening);
  speakBtn.setAttribute("aria-pressed", String(isListening));
  speakLabel.textContent = isListening ? "Stop listening" : "Speak";
}

function createBadge(text, className) {
  const badge = document.createElement("span");
  badge.className = `badge ${className}`;
  badge.textContent = text;
  return badge;
}

function renderEmptyState() {
  const empty = document.createElement("div");
  empty.className = "empty-state";

  const art = document.createElement("div");
  art.className = "empty-illustration";
  art.setAttribute("aria-hidden", "true");
  art.innerHTML =
    '<svg width="36" height="36" viewBox="0 0 36 36" fill="none">' +
    '<rect x="7" y="6" width="22" height="24" rx="5" fill="#f6efe2" stroke="#1b4d3e" stroke-width="2"/>' +
    '<path d="M12 13h12M12 18h9M12 23h6" stroke="#1b4d3e" stroke-width="2" stroke-linecap="round"/>' +
    '<circle cx="25" cy="23" r="4" fill="#d98a1c"/>' +
    "</svg>";

  const title = document.createElement("p");
  title.className = "empty-title";
  title.textContent = "No plan yet.";

  const desc = document.createElement("p");
  desc.className = "empty-desc";
  desc.textContent = "Speak or type above, then tap Make my day.";

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn btn-soft";
  btn.textContent = "Try a sample day";
  btn.addEventListener("click", loadSampleDay);

  empty.append(art, title, desc, btn);
  dayView.append(empty);
}

function renderStats() {
  if (!items.length) {
    statsStrip.hidden = true;
    copyBtn.classList.add("is-muted");
    return;
  }

  const total = items.length;
  const done = items.filter((item) => item.done).length;
  const high = items.filter((item) => item.priority === "high").length;
  const minutes = items.reduce((sum, item) => sum + (item.durationMinutes || 0), 0);
  const pct = total ? Math.round((done / total) * 100) : 0;

  statsStrip.hidden = false;
  copyBtn.classList.remove("is-muted");
  statPlanned.textContent = String(total);
  statDone.textContent = `${done}/${total}`;
  progressFill.style.width = `${pct}%`;
  statImportant.textContent = String(high);
  statImportant.parentElement.classList.toggle("is-zero", high === 0);
  statMinutes.textContent = minutes ? `${minutes} min` : "0 min";
  statMinutes.parentElement.classList.toggle("is-zero", minutes === 0);
}

function render(focusItemId = null) {
  summary.textContent = daySummary(items);
  renderStats();
  updateInputMeta();

  dayView.innerHTML = "";
  slotNav.innerHTML = "";

  const groups = groupBySlot(items);
  const activeSlots = Object.entries(groups).filter(([, group]) => group.length > 0);

  if (activeSlots.length > 1) {
    slotNav.hidden = false;
    for (const [slot, group] of activeSlots) {
      const link = document.createElement("a");
      link.className = "slot-jump";
      link.href = `#slot-${slot}`;
      link.setAttribute("aria-label", `Jump to ${SLOT_LABELS[slot]}, ${group.length} ${group.length === 1 ? "item" : "items"}`);
      const label = document.createElement("span");
      label.textContent = SLOT_LABELS[slot];
      const count = document.createElement("span");
      count.className = "slot-jump-count";
      count.textContent = String(group.length);
      link.append(label, count);
      slotNav.append(link);
    }
  } else {
    slotNav.hidden = true;
  }

  for (const [slot, group] of activeSlots) {
    const section = document.createElement("section");
    section.id = `slot-${slot}`;
    section.className = `slot slot-${slot}`;
    section.setAttribute("aria-labelledby", `slot-heading-${slot}`);

    const header = document.createElement("div");
    header.className = "slot-header";

    const titleWrap = document.createElement("div");
    titleWrap.className = "slot-title-wrap";

    const icon = document.createElement("span");
    icon.className = "slot-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none">${SLOT_ICON_PATHS[slot]}</svg>`;

    const heading = document.createElement("h3");
    heading.id = `slot-heading-${slot}`;
    heading.textContent = SLOT_LABELS[slot];

    titleWrap.append(icon, heading);

    const slotMinutes = group.reduce((sum, item) => sum + (item.durationMinutes || 0), 0);
    const slotDone = group.filter((item) => item.done).length;
    const meta = document.createElement("span");
    meta.className = "slot-meta";
    const metaParts = [`${slotDone}/${group.length} done`];
    if (slotMinutes) metaParts.push(`${slotMinutes} min`);
    meta.textContent = metaParts.join(" · ");

    header.append(titleWrap, meta);

    const list = document.createElement("ul");
    list.className = "slot-list";

    for (const item of group) {
      const li = document.createElement("li");
      const row = document.createElement("label");
      const classes = ["item"];
      if (item.done) classes.push("done");
      if (item.priority === "high" && !item.done) classes.push("is-high");
      row.className = classes.join(" ");

      const checkWrap = document.createElement("span");
      checkWrap.className = "item-check-wrap";
      const box = document.createElement("input");
      box.type = "checkbox";
      box.className = "item-check";
      box.dataset.itemId = item.id;
      box.checked = Boolean(item.done);
      box.setAttribute("aria-label", `Mark "${item.title}" as done`);
      box.addEventListener("change", () => {
        item.done = box.checked;
        save();
        render(item.id);
        const allDone = items.length > 0 && items.every((entry) => entry.done);
        if (allDone) {
          showToast("All done for today. Nice work.", "success");
        } else if (item.done) {
          showToast(`Marked "${item.title}" done.`, "success");
        }
      });
      checkWrap.append(box);
      checkWrap.insertAdjacentHTML("beforeend", CHECK_SVG);

      const body = document.createElement("span");
      body.className = "item-body";

      const title = document.createElement("strong");
      title.className = "item-title";
      title.textContent = item.title;

      const badges = document.createElement("span");
      badges.className = "item-badges";
      if (item.time?.label) badges.append(createBadge(item.time.label, "badge-time"));
      const dur = formatDurationBadge(item.durationMinutes);
      if (dur) badges.append(createBadge(dur, "badge-duration"));
      if (item.category) badges.append(createBadge(item.category, "badge-category"));
      if (item.priority === "high") badges.append(createBadge("Important", "badge-important"));

      const small = document.createElement("small");
      small.className = "item-reminder";
      small.textContent = reminderText(item);

      body.append(title, badges, small);
      row.append(checkWrap, body);
      li.append(row);
      list.append(li);
    }

    section.append(header, list);
    dayView.append(section);
  }

  if (!items.length) {
    renderEmptyState();
  }

  if (focusItemId) {
    const nextBox = dayView.querySelector(`[data-item-id="${CSS.escape(focusItemId)}"]`);
    if (nextBox) nextBox.focus({ preventScroll: true });
  }
}

function scrollToDayOnMobile() {
  if (!dayCard || !window.matchMedia("(max-width: 899px)").matches) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  dayCard.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
}

function makeDay() {
  cancelPendingDraftSave();
  const raw = input.value.trim();
  if (!raw) {
    items = [];
    save();
    setBanner(voiceNote, "Type or speak a few tasks first, then tap Make my day.", "error");
    input.focus();
    render();
    return;
  }
  items = parsePlan(input.value);
  save();
  setBanner(copyNote, "");
  render();
  if (items.length) {
    setBanner(voiceNote, `Sorted ${items.length} ${items.length === 1 ? "item" : "items"} into your day.`, "success");
    showToast(`Sorted ${items.length} ${items.length === 1 ? "item" : "items"}.`, "success");
    scrollToDayOnMobile();
  } else {
    setBanner(voiceNote, "Could not find any tasks in that note. Try separating items with commas.", "error");
  }
}

function loadSampleDay() {
  cancelPendingDraftSave();
  input.value = SAMPLE_DAY;
  items = parsePlan(input.value);
  save();
  setBanner(copyNote, "");
  setBanner(voiceNote, "Sample day loaded. You can edit the text or tick tasks off.", "success");
  showToast("Sample day loaded.", "success");
  render();
  scrollToDayOnMobile();
}

function performClear() {
  cancelPendingDraftSave();
  const hadItems = items.length > 0;
  if (activeRecognition) {
    try {
      activeRecognition.stop();
    } catch {
      /* ignore stop errors */
    }
    activeRecognition = null;
    setListeningUI(false);
  }
  input.value = "";
  items = [];
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore storage errors */
  }
  setBanner(voiceNote, "");
  setBanner(copyNote, "");
  render();
  showToast(hadItems ? "Day cleared." : "Note cleared.", "info");
  input.focus();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  makeDay();
});

input.addEventListener("input", () => {
  updateInputMeta();
  cancelPendingDraftSave();
  draftSaveTimer = setTimeout(() => {
    draftSaveTimer = null;
    save();
  }, 300);
});

input.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
    event.preventDefault();
    makeDay();
  }
});

sampleBtn.addEventListener("click", loadSampleDay);

clearBtn.addEventListener("click", () => {
  if (!items.length && !input.value.trim()) return;
  if (typeof clearDialog.showModal === "function" && items.length > 0) {
    clearConfirmed = false;
    clearDialog.showModal();
    cancelClearBtn.focus();
  } else {
    performClear();
  }
});

cancelClearBtn.addEventListener("click", () => {
  clearDialog.close();
});

confirmClearBtn.addEventListener("click", () => {
  clearConfirmed = true;
  clearDialog.close();
  performClear();
});

clearDialog.addEventListener("click", (event) => {
  if (event.target === clearDialog) clearDialog.close();
});

clearDialog.addEventListener("close", () => {
  if (!clearConfirmed && !clearBtn.disabled) clearBtn.focus();
  clearConfirmed = false;
});

copyBtn.addEventListener("click", async () => {
  if (!items.length) {
    setBanner(copyNote, "Make a day first, then copy the reminders.", "info");
    showToast("Make a day first.", "info");
    return;
  }
  const text = sortDay(items)
    .map((item) => (item.done ? `[Done] ${reminderText(item)}` : reminderText(item)))
    .join("\n");
  try {
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
      throw new Error("Clipboard API unavailable");
    }
    await navigator.clipboard.writeText(text);
    setBanner(copyNote, "Reminders copied in day order. Paste them anywhere you like.", "success");
    showToast("Reminders copied.", "success");
  } catch {
    setBanner(copyNote, "Ready to copy manually from the reminders dialog.", "info");
    remindersText.value = text;
    if (typeof remindersDialog.showModal === "function") {
      remindersDialog.showModal();
      remindersText.focus();
      remindersText.setSelectionRange(0, remindersText.value.length);
      remindersText.scrollTop = 0;
    } else {
      setBanner(copyNote, text, "info");
    }
  }
});

selectRemindersBtn.addEventListener("click", () => {
  remindersText.focus();
  remindersText.setSelectionRange(0, remindersText.value.length);
  remindersText.scrollTop = 0;
  showToast("Reminder lines selected.", "info");
});

closeRemindersBtn.addEventListener("click", () => {
  remindersDialog.close();
});

remindersDialog.addEventListener("click", (event) => {
  if (event.target === remindersDialog) remindersDialog.close();
});

remindersDialog.addEventListener("close", () => {
  copyBtn.focus();
});

speakBtn.addEventListener("click", () => {
  if (activeRecognition) {
    try {
      activeRecognition.stop();
    } catch {
      /* ignore stop errors */
    }
    return;
  }

  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    setBanner(
      voiceNote,
      "Voice typing is not available in this browser. Typing works the same way. Try Chrome for voice.",
      "error",
    );
    showToast("Voice typing unavailable here.", "error");
    return;
  }

  const recognition = new Recognition();
  activeRecognition = recognition;
  let hadError = false;
  recognition.lang = "en-IN";
  recognition.interimResults = true;
  setListeningUI(true);
  setBanner(voiceNote, "Listening. Say your whole day, then pause.", "listening");

  recognition.onresult = (event) => {
    const transcript = [...event.results].map((result) => result[0].transcript).join(" ");
    input.value = transcript;
    updateInputMeta();
  };

  recognition.onerror = () => {
    hadError = true;
    setBanner(
      voiceNote,
      "Voice stopped early. Your words so far are in the box. You can type the rest.",
      "error",
    );
    showToast("Voice stopped early.", "error");
  };

  recognition.onend = () => {
    cancelPendingDraftSave();
    activeRecognition = null;
    setListeningUI(false);
    if (input.value.trim()) {
      items = parsePlan(input.value);
      save();
      render();
      if (!hadError) {
        setBanner(voiceNote, "Done. Your day is sorted below.", "success");
        showToast("Voice note sorted.", "success");
      }
    } else if (!hadError) {
      setBanner(voiceNote, "No speech detected. Try again or type your day above.", "info");
    }
  };

  try {
    recognition.start();
  } catch {
    activeRecognition = null;
    setListeningUI(false);
    setBanner(voiceNote, "Could not start voice typing. You can type your day instead.", "error");
  }
});

setTodayDate();
render();
