import {
  parsePlan,
  sortDay,
  groupBySlot,
  reminderText,
  daySummary,
  sanitizeItem,
  MAX_PLAN_LENGTH,
  MAX_PLAN_ITEMS,
} from "./planner.js";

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
const filterBar = document.querySelector("#filterBar");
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

const stepperItems = [...document.querySelectorAll(".stepper-item")];
const heroFilterBtns = [...document.querySelectorAll("[data-hero-filter]")];
const filterBtns = [...document.querySelectorAll("[data-filter]")];

const traceCard = document.querySelector("#traceCard");
const traceStepBadge = document.querySelector("#traceStepBadge");
const tracePickerWrap = document.querySelector("#tracePickerWrap");
const tracePicker = document.querySelector("#tracePicker");
const traceHeading = document.querySelector("#traceHeading");
const traceNodeBtns = [...document.querySelectorAll(".trace-node")];
const traceNodeVals = [0, 1, 2, 3, 4].map((idx) => document.querySelector(`#traceNodeVal${idx}`));
const traceCaptionEyebrow = document.querySelector("#traceCaptionEyebrow");
const traceCaptionBody = document.querySelector("#traceCaptionBody");
const traceOutput = document.querySelector("#traceOutput");
const traceBackBtn = document.querySelector("#traceBackBtn");
const traceNextBtn = document.querySelector("#traceNextBtn");

const decisionSampleBtn = document.querySelector("#decisionSampleBtn");
const decisionSpeakBtn = document.querySelector("#decisionSpeakBtn");
const decisionCopyBtn = document.querySelector("#decisionCopyBtn");

const STORAGE_KEY = "dinbol-day-v1";
const SAMPLE_DAY =
  "Walk at 7 am for 30 minutes, urgent call with client at 10:30 am, study system design in the afternoon for 1 hour, buy groceries in the evening, call mom at 8 pm, read a book at night for 20 minutes";
const DEFAULT_TRACE_RAW = "Walk at 7 am for 30 minutes";
const SVG_NS = "http://www.w3.org/2000/svg";

const SLOT_LABELS = Object.assign(Object.create(null), {
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
  night: "Night",
  anytime: "Anytime",
});

const VALID_FILTERS = new Set(["all", "morning", "afternoon", "evening", "night", "urgent"]);

let items = load();
let activeFilter = "all";
let activeStep = 1;
let traceStep = 0;
let traceItemIndex = 0;
let activeRecognition = null;
let toastTimer = null;
let draftSaveTimer = null;
let storageWarned = false;
let clearConfirmed = false;

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

function createSlotIconSvg(slot) {
  const svg = svgEl("svg", { width: 17, height: 17, viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true" });
  const stroke = { stroke: "currentColor", "stroke-width": "2.2", "stroke-linecap": "round", "stroke-linejoin": "round" };
  if (slot === "morning") {
    svg.append(
      svgEl("circle", { cx: 12, cy: 14, r: 4, ...stroke }),
      svgEl("path", { d: "M12 5v2M5.6 8.6l1.4 1.4M18.4 8.6l-1.4 1.4M4 17h16", ...stroke }),
    );
  } else if (slot === "afternoon") {
    svg.append(
      svgEl("circle", { cx: 12, cy: 12, r: 4.2, ...stroke }),
      svgEl("path", { d: "M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4", ...stroke }),
    );
  } else if (slot === "evening") {
    svg.append(
      svgEl("path", { d: "M7 15a5 5 0 0 1 10 0", ...stroke }),
      svgEl("path", { d: "M4 15h16M7 19h10M12 5v3M6.2 7.5l1.8 1.8M17.8 7.5L16 9.3", ...stroke }),
    );
  } else if (slot === "night") {
    svg.append(
      svgEl("path", { d: "M19 14.5A7 7 0 0 1 9.5 5a7 7 0 1 0 9.5 9.5z", ...stroke }),
    );
  } else {
    svg.append(
      svgEl("circle", { cx: 12, cy: 12, r: 8, ...stroke }),
      svgEl("path", { d: "M12 8v4l2.8 1.8", ...stroke }),
    );
  }
  return svg;
}

function createCheckSvg() {
  const svg = svgEl("svg", { class: "item-check-mark", viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" });
  svg.append(
    svgEl("path", {
      d: "M3.5 8.5l3 3 6-6.5",
      stroke: "currentColor",
      "stroke-width": "2.6",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    }),
  );
  return svg;
}

function createEmptyIllustrationSvg() {
  const svg = svgEl("svg", { width: 34, height: 34, viewBox: "0 0 36 36", fill: "none", "aria-hidden": "true" });
  svg.append(
    svgEl("rect", { x: 7, y: 6, width: 22, height: 24, rx: 5, fill: "#ffffff", stroke: "#111111", "stroke-width": "2.2" }),
    svgEl("path", { d: "M12 13h12M12 18h9M12 23h6", stroke: "#111111", "stroke-width": "2.2", "stroke-linecap": "round" }),
    svgEl("circle", { cx: 25, cy: 23, r: 4.5, fill: "#ff6b4a", stroke: "#111111", "stroke-width": "1.8" }),
  );
  return svg;
}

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
      input.value = typeof saved.text === "string" ? saved.text.slice(0, MAX_PLAN_LENGTH) : "";
      return saved.items
        .slice(0, MAX_PLAN_ITEMS)
        .map((entry, idx) => sanitizeItem(entry, idx))
        .filter(Boolean);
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
    const boundedText = input.value.slice(0, MAX_PLAN_LENGTH);
    if (boundedText !== input.value) input.value = boundedText;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ text: boundedText, items }));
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

function setActiveStep(stepNum) {
  activeStep = stepNum;
  for (const el of stepperItems) {
    const num = Number(el.dataset.step);
    const isActive = num === activeStep;
    const isDone = num < activeStep;
    el.classList.toggle("is-active", isActive);
    el.classList.toggle("is-done", isDone);
    if (isActive) {
      el.setAttribute("aria-current", "step");
    } else {
      el.removeAttribute("aria-current");
    }
  }
}

function updateInputMeta() {
  const len = input.value.length;
  charCount.textContent = `${len}/${MAX_PLAN_LENGTH}`;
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

function truncateLabel(text, max = 26) {
  const str = String(text || "").trim();
  return str.length > max ? `${str.slice(0, max - 1)}…` : str;
}

function getTraceDataset() {
  const source = items.length ? sortDay(items) : parsePlan(DEFAULT_TRACE_RAW);
  if (traceItemIndex >= source.length) traceItemIndex = 0;
  return {
    list: source,
    selected: source[traceItemIndex] || source[0],
    isLive: items.length > 0,
  };
}

function renderTrace() {
  const { list, selected, isLive } = getTraceDataset();
  if (!selected) return;

  if (isLive && list.length > 1) {
    tracePickerWrap.hidden = false;
    tracePicker.replaceChildren();
    list.forEach((entry, idx) => {
      const opt = document.createElement("option");
      opt.value = String(idx);
      opt.textContent = `${idx + 1}. ${truncateLabel(entry.title, 28)}`;
      opt.selected = idx === traceItemIndex;
      tracePicker.append(opt);
    });
  } else {
    tracePickerWrap.hidden = true;
    tracePicker.replaceChildren();
  }

  const slotLabel = SLOT_LABELS[selected.slot] || "Anytime";
  const timeText = selected.time ? selected.time.label : slotLabel;
  const durText = formatDurationBadge(selected.durationMinutes) || "No length";
  const priorityTag = selected.priority === "high" ? " · URGENT" : "";
  const reminder = reminderText(selected);

  traceHeading.textContent = selected.raw;
  traceNodeVals[0].textContent = truncateLabel(selected.raw, 20);
  traceNodeVals[1].textContent = `${list.length} ${list.length === 1 ? "phrase" : "phrases"}`;
  traceNodeVals[2].textContent = `${timeText} (${slotLabel})`;
  traceNodeVals[3].textContent = `${durText} · ${selected.category}${priorityTag}`;
  traceNodeVals[4].textContent = truncateLabel(reminder, 20);

  const steps = [
    {
      eyebrow: "Step 1 · Raw Phrase",
      body: isLive
        ? "DinBol captures your exact phrase directly from your note — nothing leaves this browser."
        : "Using a preview phrase until you add your own day. Tap Load sample day to trace all 6 tasks live.",
      output: `"${selected.raw}"`,
    },
    {
      eyebrow: "Step 2 · Split Task",
      body: "splitPlan() breaks paragraphs on commas, \"then\", semicolons, periods, and newlines while keeping numbers like 1,000 intact.",
      output: `Task ${traceItemIndex + 1} of ${list.length} → cleanTitle: "${selected.title}"`,
    },
    {
      eyebrow: "Step 3 · Time & Slot",
      body: "parseTime() detects 12h/24h clocks (rejecting invalid times like 25:00) and routes the task into Morning, Afternoon, Evening, Night, or Anytime.",
      output: `time: ${selected.time ? selected.time.label : "none"} | slot: ${slotLabel}`,
    },
    {
      eyebrow: "Step 4 · Tag & Priority",
      body: "parseDuration(), word-boundary guessCategory(), and urgent keyword checks annotate your task so critical calls stand out immediately.",
      output: `duration: ${durText} | category: ${selected.category} | priority: ${selected.priority}`,
    },
    {
      eyebrow: "Step 5 · Reminder Out",
      body: "reminderText() formats one natural, copy-ready line without repeating phrases like \"in the evening\" or \"at night\".",
      output: reminder,
    },
  ];

  const current = steps[traceStep] || steps[0];
  traceStepBadge.textContent = `Trace · Step ${traceStep + 1}/5`;
  traceCaptionEyebrow.textContent = current.eyebrow;
  traceCaptionBody.textContent = current.body;
  traceOutput.textContent = current.output;

  traceNodeBtns.forEach((btn, idx) => {
    const active = idx === traceStep;
    const visited = idx < traceStep;
    btn.classList.toggle("is-active", active);
    btn.classList.toggle("is-visited", visited);
    btn.setAttribute("aria-pressed", String(active));
  });

  traceBackBtn.disabled = traceStep === 0;
  traceNextBtn.textContent = traceStep === 4 ? "Restart trace ↺" : "Next step →";
}

function renderEmptyState() {
  const empty = document.createElement("div");
  empty.className = "empty-state";

  const art = document.createElement("div");
  art.className = "empty-illustration";
  art.setAttribute("aria-hidden", "true");
  art.append(createEmptyIllustrationSvg());

  const title = document.createElement("p");
  title.className = "empty-title";
  title.textContent = "No plan yet.";

  const desc = document.createElement("p");
  desc.className = "empty-desc";
  desc.textContent = "Speak or type above, then tap Make my day.";

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn btn-primary";
  btn.textContent = "Try a sample day";
  btn.addEventListener("click", loadSampleDay);

  empty.append(art, title, desc, btn);
  dayView.append(empty);
}

function renderStats() {
  if (!items.length) {
    statsStrip.hidden = true;
    filterBar.hidden = true;
    copyBtn.classList.add("is-muted");
    return;
  }

  const total = items.length;
  const done = items.filter((item) => item.done).length;
  const high = items.filter((item) => item.priority === "high").length;
  const minutes = items.reduce((sum, item) => sum + (item.durationMinutes || 0), 0);
  const pct = total ? Math.round((done / total) * 100) : 0;

  statsStrip.hidden = false;
  filterBar.hidden = false;
  copyBtn.classList.remove("is-muted");
  statPlanned.textContent = String(total);
  statDone.textContent = `${done}/${total}`;
  progressFill.style.width = `${pct}%`;
  statImportant.textContent = String(high);
  statImportant.parentElement.classList.toggle("is-zero", high === 0);
  statMinutes.textContent = minutes ? `${minutes} min` : "0 min";
  statMinutes.parentElement.classList.toggle("is-zero", minutes === 0);
}

function syncFilterButtons() {
  for (const btn of filterBtns) {
    const isMatch = btn.dataset.filter === activeFilter;
    btn.classList.toggle("is-active", isMatch);
    btn.setAttribute("aria-pressed", String(isMatch));
  }
}

function applyFilter(filter) {
  activeFilter = VALID_FILTERS.has(filter) ? filter : "all";
  syncFilterButtons();
  render();
}

function render(focusItemId = null) {
  summary.textContent = daySummary(items);
  renderStats();
  syncFilterButtons();
  updateInputMeta();
  renderTrace();

  dayView.replaceChildren();
  slotNav.replaceChildren();

  if (!items.length) {
    slotNav.hidden = true;
    renderEmptyState();
    return;
  }

  const filteredItems = items.filter((item) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "urgent") return item.priority === "high";
    return item.slot === activeFilter;
  });

  if (!filteredItems.length) {
    slotNav.hidden = true;
    const note = document.createElement("div");
    note.className = "filter-empty-note";
    const msg = document.createElement("p");
    msg.textContent = `No tasks match the "${activeFilter}" filter.`;
    const reset = document.createElement("button");
    reset.type = "button";
    reset.className = "btn btn-soft";
    reset.textContent = "Show all tasks";
    reset.addEventListener("click", () => applyFilter("all"));
    note.append(msg, reset);
    dayView.append(note);
    return;
  }

  const groups = groupBySlot(filteredItems);
  const activeSlots = Object.entries(groups).filter(([, group]) => group.length > 0);

  if (activeSlots.length > 1) {
    slotNav.hidden = false;
    const jumpLabel = document.createElement("span");
    jumpLabel.className = "slot-nav-label";
    jumpLabel.textContent = "Jump:";
    slotNav.append(jumpLabel);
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
    icon.append(createSlotIconSvg(slot));

    const heading = document.createElement("h3");
    heading.id = `slot-heading-${slot}`;
    heading.textContent = SLOT_LABELS[slot] || "Anytime";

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
      checkWrap.append(box, createCheckSvg());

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
    activeFilter = "all";
    save();
    setBanner(voiceNote, "Type or speak a few tasks first, then tap Make my day.", "error");
    input.focus();
    render();
    return;
  }
  items = parsePlan(input.value);
  activeFilter = "all";
  traceItemIndex = 0;
  save();
  setBanner(copyNote, "");
  setActiveStep(2);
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
  activeFilter = "all";
  traceItemIndex = 0;
  save();
  setBanner(copyNote, "");
  setBanner(voiceNote, "Sample day loaded. You can edit the text or tick tasks off.", "success");
  showToast("Sample day loaded.", "success");
  setActiveStep(2);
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
  activeFilter = "all";
  traceItemIndex = 0;
  traceStep = 0;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore storage errors */
  }
  setBanner(voiceNote, "");
  setBanner(copyNote, "");
  setActiveStep(1);
  render();
  showToast(hadItems ? "Day cleared." : "Note cleared.", "info");
  input.focus();
}

async function copyReminders() {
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
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  makeDay();
});

input.addEventListener("input", () => {
  if (input.value.length > MAX_PLAN_LENGTH) {
    input.value = input.value.slice(0, MAX_PLAN_LENGTH);
  }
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

copyBtn.addEventListener("click", copyReminders);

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

for (const el of stepperItems) {
  el.addEventListener("click", () => {
    setActiveStep(Number(el.dataset.step));
  });
}

for (const btn of filterBtns) {
  btn.addEventListener("click", () => {
    applyFilter(btn.dataset.filter);
  });
}

for (const btn of heroFilterBtns) {
  btn.addEventListener("click", () => {
    const slot = btn.dataset.heroFilter;
    if (items.length) {
      applyFilter(slot);
      setActiveStep(2);
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    dayCard.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  });
}

traceNodeBtns.forEach((btn, idx) => {
  btn.addEventListener("click", () => {
    traceStep = idx;
    setActiveStep(3);
    renderTrace();
  });
  btn.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      const next = (idx + 1) % traceNodeBtns.length;
      traceStep = next;
      renderTrace();
      traceNodeBtns[next].focus();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      const prev = (idx - 1 + traceNodeBtns.length) % traceNodeBtns.length;
      traceStep = prev;
      renderTrace();
      traceNodeBtns[prev].focus();
    }
  });
});

traceBackBtn.addEventListener("click", () => {
  if (traceStep > 0) {
    traceStep -= 1;
    setActiveStep(3);
    renderTrace();
  }
});

traceNextBtn.addEventListener("click", () => {
  traceStep = traceStep < 4 ? traceStep + 1 : 0;
  setActiveStep(3);
  renderTrace();
});

tracePicker.addEventListener("change", () => {
  const next = Number(tracePicker.value);
  if (Number.isInteger(next) && next >= 0) {
    traceItemIndex = next;
    renderTrace();
  }
});

decisionSampleBtn.addEventListener("click", () => {
  loadSampleDay();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  dayCard.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
});

decisionSpeakBtn.addEventListener("click", () => {
  const captureCard = document.querySelector("#captureCard");
  if (captureCard) {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    captureCard.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }
  speakBtn.click();
});

decisionCopyBtn.addEventListener("click", () => {
  copyReminders();
});

if (traceCard && "IntersectionObserver" in window) {
  const sectionMap = new Map([
    ["captureCard", 1],
    ["dayCard", 2],
    ["traceCard", 3],
    ["whyCard", 4],
  ]);
  let hasScrolled = false;
  window.addEventListener(
    "scroll",
    () => {
      hasScrolled = true;
    },
    { passive: true, once: true },
  );
  const observer = new IntersectionObserver(
    (entries) => {
      if (!hasScrolled) return;
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (visible) {
        const mapped = sectionMap.get(visible.target.id);
        if (mapped) setActiveStep(mapped);
      }
    },
    { threshold: [0.45, 0.7] },
  );
  for (const id of sectionMap.keys()) {
    const target = document.getElementById(id);
    if (target) observer.observe(target);
  }
}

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
  const baseText = input.value.trim();
  const joinPrefix = baseText ? (/[,;.\n]$/.test(baseText) ? `${baseText} ` : `${baseText}, `) : "";
  activeRecognition = recognition;
  let hadError = false;
  recognition.lang = "en-IN";
  recognition.interimResults = true;
  setListeningUI(true);
  setBanner(
    voiceNote,
    baseText
      ? "Listening. Speak your next tasks — they will be added to your note."
      : "Listening. Say your whole day, then pause.",
    "listening",
  );

  recognition.onresult = (event) => {
    const transcript = [...event.results].map((result) => result[0].transcript).join(" ").trim();
    const combined = transcript ? `${joinPrefix}${transcript}` : baseText;
    input.value = combined.slice(0, MAX_PLAN_LENGTH);
    updateInputMeta();
  };

  recognition.onerror = (event) => {
    hadError = true;
    const code = event?.error || "";
    if (code === "not-allowed" || code === "service-not-allowed") {
      setBanner(
        voiceNote,
        "Microphone access blocked. Allow mic permission in browser settings, or type your day above.",
        "error",
      );
      showToast("Microphone blocked.", "error");
    } else if (code === "no-speech") {
      setBanner(voiceNote, "No speech heard. Try again or type your day above.", "info");
      showToast("No speech heard.", "info");
    } else if (code === "network") {
      setBanner(
        voiceNote,
        "Voice recognition needs a connection in this browser. You can keep typing offline.",
        "error",
      );
      showToast("Voice network error.", "error");
    } else {
      setBanner(
        voiceNote,
        "Voice stopped early. Your words so far are in the box. You can type the rest.",
        "error",
      );
      showToast("Voice stopped early.", "error");
    }
  };

  recognition.onend = () => {
    cancelPendingDraftSave();
    activeRecognition = null;
    setListeningUI(false);
    if (input.value.trim()) {
      items = parsePlan(input.value);
      activeFilter = "all";
      traceItemIndex = 0;
      save();
      setActiveStep(2);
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
