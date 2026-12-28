"use strict";

/* Fabled Lands character sheet — one character, saved in localStorage. */

const STORAGE_KEY = "fabled-lands-character-v1";

const ABILITIES = [
  ["charisma", "Charisma"],
  ["combat", "Combat"],
  ["magic", "Magic"],
  ["sanctity", "Sanctity"],
  ["scouting", "Scouting"],
  ["thievery", "Thievery"],
];

const CODEWORDS = [
  "Acid", "Afraid", "Ague", "Aid", "Aklar", "Alissia", "Almanac", "Aloft",
  "Altitude", "Altruist", "Ambuscade", "Amcha", "Amends", "Anchor", "Anger",
  "Animal", "Anthem", "Anvil", "Apache", "Appease", "Apple", "Ark",
  "Armour", "Artefact", "Artery", "Ashen", "Aspen", "Assassin", "Assault",
  "Assist", "Attar", "Auric", "Avenge", "Avert", "Axe", "Azure",
];

const POSSESSION_SLOTS = 12;

function blankCharacter() {
  return {
    version: 1,
    name: "",
    profession: "",
    god: "",
    rank: null,
    defence: null,
    abilities: { charisma: null, combat: null, magic: null, sanctity: null, scouting: null, thievery: null },
    staminaMax: null,
    staminaCurrent: null,
    possessions: Array(POSSESSION_SLOTS).fill(""),
    money: null,
    moneyNote: "",
    resurrection: "",
    titles: "",
    blessings: "",
    codewords: [],        // ticked standard codewords, by name
    customCodewords: [],  // [{ name: string, ticked: boolean }]
    ships: [],            // [{ type, name, crew, capacity, cargo, docked }]
    notes: "",
  };
}

/* Coerce untrusted data (localStorage / imported file) into a valid character. */
function sanitize(raw) {
  const c = blankCharacter();
  if (!raw || typeof raw !== "object") return c;

  const str = (v) => (typeof v === "string" ? v : "");
  const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);

  c.name = str(raw.name);
  c.profession = str(raw.profession);
  c.god = str(raw.god);
  c.rank = num(raw.rank);
  c.defence = num(raw.defence);
  if (raw.abilities && typeof raw.abilities === "object") {
    for (const [key] of ABILITIES) c.abilities[key] = num(raw.abilities[key]);
  }
  c.staminaMax = num(raw.staminaMax);
  c.staminaCurrent = num(raw.staminaCurrent);
  if (Array.isArray(raw.possessions)) {
    c.possessions = Array.from({ length: POSSESSION_SLOTS }, (_, i) => str(raw.possessions[i]));
  }
  c.money = num(raw.money);
  c.moneyNote = str(raw.moneyNote);
  c.resurrection = str(raw.resurrection);
  c.titles = str(raw.titles);
  c.blessings = str(raw.blessings);
  if (Array.isArray(raw.codewords)) {
    c.codewords = raw.codewords.filter((w) => CODEWORDS.includes(w));
  }
  if (Array.isArray(raw.customCodewords)) {
    c.customCodewords = raw.customCodewords
      .filter((w) => w && typeof w.name === "string" && w.name.trim() !== "")
      .map((w) => ({ name: w.name, ticked: w.ticked === true }));
  }
  if (Array.isArray(raw.ships)) {
    c.ships = raw.ships
      .filter((s) => s && typeof s === "object")
      .map((s) => ({
        type: str(s.type), name: str(s.name), crew: str(s.crew),
        capacity: str(s.capacity), cargo: str(s.cargo), docked: str(s.docked),
      }));
  }
  c.notes = str(raw.notes);
  clampStamina(c);
  return c;
}

function clampStamina(c) {
  if (c.staminaCurrent !== null && c.staminaCurrent < 0) c.staminaCurrent = 0;
  if (c.staminaMax !== null && c.staminaMax < 0) c.staminaMax = 0;
  if (c.staminaMax !== null && c.staminaCurrent !== null && c.staminaCurrent > c.staminaMax) {
    c.staminaCurrent = c.staminaMax;
  }
}

let character = load();

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? sanitize(JSON.parse(raw)) : blankCharacter();
  } catch (err) {
    return blankCharacter();
  }
}

/* ---------- Saving ---------- */

const saveStatusEl = document.getElementById("saveStatus");
const saveStatusText = document.getElementById("saveStatusText");
let savedTimer = null;

function save() {
  saveStatusEl.classList.add("is-saving");
  saveStatusText.textContent = "Saving…";
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(character));
  } catch (err) {
    saveStatusEl.classList.remove("is-saving");
    saveStatusText.textContent = "Couldn't save on this device";
    return;
  }
  clearTimeout(savedTimer);
  savedTimer = setTimeout(() => {
    saveStatusEl.classList.remove("is-saving");
    const time = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    saveStatusText.textContent = "Saved " + time;
  }, 300);
}

/* ---------- Helpers ---------- */

const $ = (id) => document.getElementById(id);

function parseNumber(value) {
  if (value === "" || value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function displayNumber(n) {
  return n === null || n === undefined ? "" : String(n);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/* ---------- Tabs ---------- */

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("is-active", t === tab));
    document.querySelectorAll(".panel").forEach((p) => {
      p.classList.toggle("is-active", p.id === "panel-" + tab.dataset.tab);
    });
    window.scrollTo({ top: 0 });
  });
});

/* ---------- Simple bound fields ---------- */

const TEXT_FIELDS = ["name", "profession", "god", "moneyNote", "resurrection", "titles", "blessings", "notes"];
const NUMBER_FIELDS = ["rank", "defence", "staminaMax", "staminaCurrent", "money"];

for (const key of TEXT_FIELDS) {
  $("f-" + key).addEventListener("input", (e) => {
    character[key] = e.target.value;
    save();
  });
}

for (const key of NUMBER_FIELDS) {
  const input = $("f-" + key);
  input.addEventListener("input", () => {
    character[key] = parseNumber(input.value);
    if (key === "staminaMax" || key === "staminaCurrent") {
      clampStamina(character);
      // Reflect clamping in the *other* field; leave the one being typed in alone.
      const other = key === "staminaMax" ? "staminaCurrent" : "staminaMax";
      $("f-" + other).value = displayNumber(character[other]);
      renderStaminaBar();
    }
    save();
  });
  input.addEventListener("change", () => {
    clampStamina(character);
    input.value = displayNumber(character[key]);
    renderStaminaBar();
    save();
  });
}

/* ---------- Steppers (abilities, stamina, money) ---------- */

function getStepValue(target) {
  if (target.startsWith("ability.")) return character.abilities[target.slice(8)];
  return character[target];
}

function setStepValue(target, value) {
  if (target.startsWith("ability.")) {
    character.abilities[target.slice(8)] = value;
    $("ability-" + target.slice(8)).value = displayNumber(value);
  } else {
    character[target] = value;
    $("f-" + target).value = displayNumber(value);
  }
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest(".step-btn");
  if (!btn) return;
  const target = btn.dataset.stepTarget;
  const delta = Number(btn.dataset.step);
  let value = (getStepValue(target) || 0) + delta;

  if (target !== "money" && value < 0) value = 0;
  setStepValue(target, value);

  if (target === "staminaMax" || target === "staminaCurrent") {
    clampStamina(character);
    $("f-staminaMax").value = displayNumber(character.staminaMax);
    $("f-staminaCurrent").value = displayNumber(character.staminaCurrent);
    renderStaminaBar();
  }
  save();
});

/* ---------- Abilities ---------- */

function buildAbilities() {
  const list = $("abilityList");
  list.textContent = "";
  for (const [key, label] of ABILITIES) {
    const row = el("div", "ability-row");
    row.appendChild(el("span", "ability-name", label));

    const stepper = el("div", "stepper");
    stepper.setAttribute("role", "group");
    stepper.setAttribute("aria-label", label + " score");

    const minus = el("button", "step-btn", "−");
    minus.type = "button";
    minus.dataset.stepTarget = "ability." + key;
    minus.dataset.step = "-1";
    minus.setAttribute("aria-label", "Decrease " + label);

    const input = document.createElement("input");
    input.type = "number";
    input.id = "ability-" + key;
    input.inputMode = "numeric";
    input.min = "0";
    input.step = "1";
    input.placeholder = "0";
    input.setAttribute("aria-label", label + " score");
    input.addEventListener("input", () => {
      character.abilities[key] = parseNumber(input.value);
      save();
    });
    input.addEventListener("change", () => {
      if (character.abilities[key] !== null && character.abilities[key] < 0) {
        character.abilities[key] = 0;
        input.value = "0";
        save();
      }
    });

    const plus = el("button", "step-btn", "+");
    plus.type = "button";
    plus.dataset.stepTarget = "ability." + key;
    plus.dataset.step = "1";
    plus.setAttribute("aria-label", "Increase " + label);

    stepper.append(minus, input, plus);
    row.appendChild(stepper);
    list.appendChild(row);
  }
}

/* ---------- Stamina bar ---------- */

function renderStaminaBar() {
  const bar = $("staminaBar");
  const fill = $("staminaBarFill");
  const hint = $("staminaHint");
  const { staminaMax: max, staminaCurrent: current } = character;

  if (max === null || max <= 0 || current === null) {
    bar.hidden = true;
    hint.hidden = true;
    return;
  }
  const pct = Math.max(0, Math.min(100, (current / max) * 100));
  bar.hidden = false;
  fill.style.width = pct + "%";
  fill.classList.toggle("is-low", pct <= 30);
  hint.hidden = false;
  hint.textContent = current === 0
    ? "Stamina is at zero — you're in serious trouble."
    : current + " of " + max + " stamina remaining.";
}

/* ---------- Possessions ---------- */

function buildPossessions() {
  const list = $("possessionList");
  list.textContent = "";
  for (let i = 0; i < POSSESSION_SLOTS; i++) {
    const li = document.createElement("li");
    const input = document.createElement("input");
    input.type = "text";
    input.id = "possession-" + i;
    input.autocomplete = "off";
    input.placeholder = "Empty slot";
    input.setAttribute("aria-label", "Possession " + (i + 1) + " of " + POSSESSION_SLOTS);
    input.addEventListener("input", () => {
      character.possessions[i] = input.value;
      renderPossessionCount();
      save();
    });
    li.appendChild(input);
    list.appendChild(li);
  }
}

function renderPossessionCount() {
  const used = character.possessions.filter((p) => p.trim() !== "").length;
  $("possessionCount").textContent = used + " / " + POSSESSION_SLOTS;
}

/* ---------- Codewords ---------- */

function codewordLabel(name, ticked, onToggle, onRemove) {
  const label = el("label", "codeword" + (ticked ? " is-ticked" : ""));
  label.dataset.name = name.toLowerCase();

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = ticked;
  checkbox.addEventListener("change", () => {
    label.classList.toggle("is-ticked", checkbox.checked);
    onToggle(checkbox.checked);
    renderCodewordCounts();
    save();
  });

  label.append(checkbox, el("span", "codeword-name", name));

  if (onRemove) {
    const remove = el("button", "codeword-remove", "×");
    remove.type = "button";
    remove.setAttribute("aria-label", "Remove custom codeword " + name);
    remove.addEventListener("click", (e) => {
      e.preventDefault();
      onRemove();
    });
    label.appendChild(remove);
  }
  return label;
}

function buildCodewords() {
  const grid = $("codewordGrid");
  grid.textContent = "";
  for (const name of CODEWORDS) {
    grid.appendChild(codewordLabel(name, character.codewords.includes(name), (ticked) => {
      character.codewords = ticked
        ? [...character.codewords, name]
        : character.codewords.filter((w) => w !== name);
    }));
  }
  buildCustomCodewords();
  applyCodewordFilter();
}

function buildCustomCodewords() {
  const grid = $("customCodewordGrid");
  grid.textContent = "";
  character.customCodewords.forEach((word, index) => {
    grid.appendChild(codewordLabel(
      word.name,
      word.ticked,
      (ticked) => { character.customCodewords[index].ticked = ticked; },
      () => {
        character.customCodewords.splice(index, 1);
        buildCustomCodewords();
        renderCodewordCounts();
        applyCodewordFilter();
        save();
      }
    ));
  });
  $("customCodewordEmpty").hidden = character.customCodewords.length > 0;
}

function tickedCodewordTotal() {
  return character.codewords.length +
    character.customCodewords.filter((w) => w.ticked).length;
}

function renderCodewordCounts() {
  const total = tickedCodewordTotal();
  $("codewordCount").textContent = total + (total === 1 ? " ticked" : " ticked");
  const badge = $("codewordBadge");
  badge.textContent = String(total);
  badge.hidden = total === 0;
}

function applyCodewordFilter() {
  const query = $("codewordSearch").value.trim().toLowerCase();
  let visibleStandard = 0;
  document.querySelectorAll("#codewordGrid .codeword").forEach((node) => {
    const show = query === "" || node.dataset.name.includes(query);
    node.style.display = show ? "" : "none";
    if (show) visibleStandard++;
  });
  document.querySelectorAll("#customCodewordGrid .codeword").forEach((node) => {
    node.style.display = query === "" || node.dataset.name.includes(query) ? "" : "none";
  });
  $("codewordEmpty").hidden = visibleStandard > 0;
}

$("codewordSearch").addEventListener("input", applyCodewordFilter);

$("customCodewordForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("customCodewordInput");
  const name = input.value.trim();
  if (name === "") return;
  const duplicate =
    CODEWORDS.some((w) => w.toLowerCase() === name.toLowerCase()) ||
    character.customCodewords.some((w) => w.name.toLowerCase() === name.toLowerCase());
  if (duplicate) {
    input.value = "";
    input.placeholder = "Already on the list";
    return;
  }
  character.customCodewords.push({ name, ticked: true });
  input.value = "";
  input.placeholder = "New codeword";
  buildCustomCodewords();
  renderCodewordCounts();
  applyCodewordFilter();
  save();
});

/* ---------- Ships ---------- */

const SHIP_FIELDS = [
  ["type", "Ship Type", "e.g. Barque"],
  ["name", "Name", "Ship's name"],
  ["crew", "Crew Quality", "e.g. Average"],
  ["capacity", "Cargo Capacity", "Units"],
  ["cargo", "Current Cargo", "What's aboard"],
  ["docked", "Where Docked", "Port"],
];

function buildShips() {
  const list = $("shipList");
  list.textContent = "";

  character.ships.forEach((ship, index) => {
    const card = el("div", "ship-card");

    const head = el("div", "ship-card-head");
    const title = el("h3", "ship-title", ship.name.trim() || "Unnamed ship");
    const remove = el("button", "ship-remove", "Remove");
    remove.type = "button";
    remove.setAttribute("aria-label", "Remove ship " + (ship.name.trim() || index + 1));
    remove.addEventListener("click", () => {
      const label = ship.name.trim() || "this ship";
      if (!confirm("Remove " + label + " from the manifest?")) return;
      character.ships.splice(index, 1);
      buildShips();
      save();
    });
    head.append(title, remove);
    card.appendChild(head);

    const fields = el("div", "ship-fields");
    for (const [key, label, placeholder] of SHIP_FIELDS) {
      const field = el("label", "field");
      field.appendChild(el("span", "field-label", label));
      const input = document.createElement("input");
      input.type = "text";
      input.autocomplete = "off";
      input.placeholder = placeholder;
      input.value = ship[key];
      input.dataset.shipIndex = String(index);
      input.dataset.shipField = key;
      input.addEventListener("input", () => {
        character.ships[index][key] = input.value;
        if (key === "name") title.textContent = input.value.trim() || "Unnamed ship";
        save();
      });
      field.appendChild(input);
      fields.appendChild(field);
    }
    card.appendChild(fields);
    list.appendChild(card);
  });

  $("shipEmpty").hidden = character.ships.length > 0;
}

$("addShipBtn").addEventListener("click", () => {
  character.ships.push({ type: "", name: "", crew: "", capacity: "", cargo: "", docked: "" });
  buildShips();
  save();
  const inputs = document.querySelectorAll("#shipList .ship-card:last-child input");
  if (inputs.length) inputs[0].focus();
});

/* ---------- Export / Import / Reset ---------- */

$("exportBtn").addEventListener("click", () => {
  const slug = character.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const filename = (slug ? slug + "-" : "") + "fabled-lands-character.json";
  const blob = new Blob([JSON.stringify(character, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

$("importBtn").addEventListener("click", () => $("importFile").click());

$("importFile").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = ""; // allow re-importing the same file later
  if (!file) return;
  const status = $("importStatus");
  try {
    const imported = sanitize(JSON.parse(await file.text()));
    if (!confirm("Replace the current character with the one in this backup file?")) {
      status.textContent = "Import cancelled — nothing changed.";
      return;
    }
    character = imported;
    renderAll();
    save();
    status.textContent = "Backup imported" + (character.name ? " — welcome back, " + character.name + "." : ".");
  } catch (err) {
    status.textContent = "That file couldn't be read as a character backup. Nothing was changed.";
  }
});

$("resetBtn").addEventListener("click", () => {
  const who = character.name.trim() ? "“" + character.name.trim() + "”" : "this character";
  if (!confirm("Erase " + who + " completely and start with a blank sheet? This cannot be undone.")) return;
  character = blankCharacter();
  try { localStorage.removeItem(STORAGE_KEY); } catch (err) { /* save() below rewrites it */ }
  renderAll();
  $("importStatus").textContent = "";
  save();
});

/* ---------- Render everything from state ---------- */

function renderAll() {
  for (const key of TEXT_FIELDS) $("f-" + key).value = character[key];
  for (const key of NUMBER_FIELDS) $("f-" + key).value = displayNumber(character[key]);
  for (const [key] of ABILITIES) {
    const input = $("ability-" + key);
    if (input) input.value = displayNumber(character.abilities[key]);
  }
  character.possessions.forEach((item, i) => {
    const input = $("possession-" + i);
    if (input) input.value = item;
  });
  renderPossessionCount();
  renderStaminaBar();
  buildCodewords();
  renderCodewordCounts();
  buildShips();
}

buildAbilities();
buildPossessions();
renderAll();
