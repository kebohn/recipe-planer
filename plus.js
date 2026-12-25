// Shared preferences are stored alongside the dated weeks. Device UI stays local.
const esc = (v) =>
  String(v).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const cleanText = (s) => s.replace(/[<>]/g, "").trim();
const pref = (k) => state.meta?.[k] || {};
const write = (k) => ((state.meta ??= {})[k] ??= {});
const uid = () => Date.now() * 1000 + Math.floor(Math.random() * 1000);
const pinned = (i) => !!pref("pins")[week + "-" + i];
const rate = (id) => pref("ratings")[id] || 0;
const opinions = [
  "Unbewertet",
  "Lieblingsgericht",
  "Allen geschmeckt",
  "Mittelmässig",
  "Kindern nicht geschmeckt",
  "Nicht mehr einplanen",
];
const priceKey = (name, unit) =>
  encodeURIComponent(name.toLowerCase() + "|" + unit);
const number = (q) => Number(q.toFixed(2)).toLocaleString("de-CH");
const allRecipes = () => Object.values(recipes);
let chosenDays = [],
  multi = false,
  proposal,
  historyStack = [],
  lastSaved,
  installEvent;
function historyInit() {
  historyStack = [];
  lastSaved = structuredClone(state);
}
function record(label) {
  if (!lastSaved) {
    historyInit();
    return;
  }
  const diff = [];
  for (const k of new Set([...Object.keys(state), ...Object.keys(lastSaved)])) {
    if (k === "meta") {
      for (const field of new Set([
        ...Object.keys(state.meta || {}),
        ...Object.keys(lastSaved.meta || {}),
      ])) {
        const a = lastSaved.meta?.[field] || {},
          b = pref(field);
        for (const id of new Set([...Object.keys(a), ...Object.keys(b)]))
          if (JSON.stringify(a[id]) !== JSON.stringify(b[id]))
            diff.push([field, id, a[id], b[id]]);
      }
    } else if (JSON.stringify(state[k]) !== JSON.stringify(lastSaved[k]))
      diff.push([null, k, lastSaved[k], state[k]]);
  }
  if (diff.length && label !== false)
    historyStack.unshift({
      diff,
      label: label || "Wochenplan",
      at: new Date().toLocaleTimeString("de-CH", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    });
  historyStack.length = Math.min(20, historyStack.length);
  lastSaved = structuredClone(state);
}
function historyView() {
  show(
    "<h2>Verlauf</h2><p>Die letzten 20 Änderungen auf diesem Gerät seit dem Öffnen der App. Du kannst sie der Reihe nach zurücknehmen.</p>" +
      (historyStack.length
        ? btn("undo", "Letzte Änderung rückgängig", "", "primary") +
          historyStack
            .map(
              (x) =>
                '<div class="ingredient">' +
                x.at +
                " · " +
                esc(x.label) +
                "</div>",
            )
            .join("")
        : "<p>Noch keine Änderungen.</p>"),
  );
}
function undoChange() {
  const entry = historyStack[0];
  if (!entry) return;
  if (
    entry.diff.some(
      ([field, k, , after]) =>
        !same((field ? pref(field) : state)[k], after) ||
        (field === "custom" &&
          !entry.diff.find((x) => x[0] === field && x[1] === k)[2] &&
          Object.values(state).some((x) => x.plan?.includes(+k))),
    )
  ) {
    alert(
      "Der Eintrag wurde inzwischen geändert oder ist im Plan. Rückgängig ist hier nicht möglich.",
    );
    return;
  }
  for (const [field, k, previous] of entry.diff) {
    const obj = field ? write(field) : state;
    if (previous === undefined) delete obj[k];
    else obj[k] = structuredClone(previous);
  }
  historyStack.shift();
  save(false);
  modal.close();
  render();
}
function toolbar() {
  if (!view) return "";
  return (
    '<div class="tools">' +
    (view === 1
      ? btn("addrecipe", icon("add"), "Eigenes Rezept hinzufügen", "primary")
      : btn("stock", icon("stock"), "Vorräte") +
        btn("extra", icon("add"), "Artikel hinzufügen", "primary")) +
    "</div>"
  );
}
function openMenu() {
  const action = (key, symbol, label) =>
    btn(key, icon(symbol) + label + icon("next"));
  show(
    '<h2>Mehr</h2><div class="menu-list">' +
      action("nextWeek", "sparkle", "Nächste Woche planen") +
      action("options", "gear", "Familie, Zeiten & Budget") +
      action("export", "export", "Kalenderexport") +
      action("generate", "sparkle", "Woche planen") +
      action("history", "history", "Verlauf") +
      action("family", "people", "Familienplan") +
      action("settings", "gear", "Einstellungen") +
      (!installed() && !dismissInstall
        ? action("hideInstall", "close", "Installationssymbol ausblenden")
        : "") +
      "</div><p>" +
      range() +
      " · Woche " +
      (cycle + 1) +
      "/5 · " +
      portionLabel() +
      "</p>",
  );
}
const pulseIds = [
  0, 4, 5, 10, 15, 16, 21, 28, 29, 34, 38, 40, 64, 65, 66, 67, 68, 69, 70, 71,
];
function category(r) {
  if (pulseIds.includes(r.id) || (r.variation && [1, 4, 8].includes(r.id % 10)))
    return "Hülsenfrüchte";
  if (r.items.some((x) => x.name.includes("Poulet"))) return "Poulet";
  if (r.items.some((x) => x.name.includes("Rind"))) return "Rind";
  return r.type;
}
function pack(name, unit) {
  const custom = pref("prices")[priceKey(name, unit)];
  if (custom) return custom;
  if (unit === "g" || unit === "ml") {
    const defaults = [
      [/filet|Lachs|Thon/i, 200, 7.8],
      [/Poulet|Rind/, 400, 9.9],
      [/Crème fraîche|Halbrahm|Frischkäse/, 200, 2.2],
      [/Käse|käse|Feta|Halloumi|Ricotta|Mozzarella/, 200, 3.6],
      [/Milch/, 1000, 1.9],
      [/Kürbis/, 600, 3.6],
      [/Rüebli|Kartoffeln/, 1000, 2.7],
      [
        /Reis|reis|Penne|Nudeln|nudeln|Hafer|Mehl|mehl|Spaghetti|spaghetti|Orzo|Makkaroni|Hörnli/,
        500,
        2.4,
      ],
      [/Bohnen|bohnen|Kichererbsen|Linsen \(gekocht/, 240, 1.6],
      [/Joghurt|joghurt/, 500, 1.95],
      [/Dill|Petersilie|Basilikum|Schnittlauch|Salbei/, 20, 1.8],
      [/Brot|brot/, 400, 3.4],
    ];
    const [, size, cost] = defaults.find(([r]) => r.test(name)) || [
      null,
      500,
      3.2,
    ];
    return { size, cost };
  }
  if (unit === "Stk.")
    return {
      size: 1,
      cost: /Eier/.test(name)
        ? 0.55
        : /Zwiebel|Knoblauch/.test(name)
          ? 0.35
          : /teig/.test(name)
            ? 3
            : 1,
    };
  return { size: 1, cost: ["EL", "TL", "Prise"].includes(unit) ? 0.12 : 2 };
}
const inSeason = (r, m) =>
  !r.season || r.season === Math.floor((m % 12) / 3) + 1;
function starch(r) {
  return (
    [
      "Kartoffel",
      "Reis|reis",
      "Spaghetti|Penne|Makkaroni|Nudeln|nudeln|Orzo|Farfalle|Tagliatelle|Hörnli",
      "Brot|brot|Pita|pita|tortilla",
      "Polenta|polenta",
      "Couscous|couscous",
      "Linsen",
      "Gnocchi",
    ].find((x) => r.items.some((a) => new RegExp(x).test(a.name))) || r.title
  );
}
function packBenefit(r, totals) {
  let benefit = 0;
  for (const x of r.items) {
    const old = totals.get(x.name) || 0;
    if (!old || !["g", "ml"].includes(x.unit)) continue;
    const { size } = pack(x.name, x.unit);
    const left = Math.ceil(old / size) * size - old;
    benefit += (Math.min(left, x.q) / size) * 3;
  }
  return benefit;
}
function suggest() {
  const recent = new Set();
  for (let k = -4; k <= 4; k++)
    if (k)
      for (const id of state[week + k * 7]?.plan ||
        weekDefaults(week + k * 7, pref("ratings")))
        recent.add(id);
  for (let d = week - 28; d < week + 35; d++)
    if (typeof lunch(d) === "number") recent.add(lunch(d));
  const fixed = plan.map((id, i) => (pinned(i) || off(week + i) ? id : null));
  const active = fixed.filter((id, i) => !off(week + i)),
    remaining = active.filter((id) => id === null).length;
  const fish = active.filter((id) => recipes[id]?.type === "Fisch").length;
  const veg = active.filter((id) => recipes[id]?.type === "Vegetarisch").length;
  const need = Math.min(3, Math.ceil(active.length * 0.42)),
    fishGoal = active.length >= 4 ? 1 : 0;
  if (
    fish > 1 ||
    remaining < Math.max(0, need - veg) + Math.max(0, fishGoal - fish) ||
    fixed.some(
      (id, i) =>
        id != null &&
        !off(week + i) &&
        (rate(id) === 5 ||
          recent.has(id) ||
          (limitFor(i) && recipes[id].min > limitFor(i))),
    )
  )
    return null;
  const pool = allRecipes().filter(
    (r) =>
      !recent.has(r.id) &&
      !fixed.includes(r.id) &&
      rate(r.id) !== 5 &&
      inSeason(r, monthCH),
  );
  for (let attempt = 0; attempt < 40; attempt++) {
    const ids = fixed.slice(),
      totals = new Map(),
      bases = new Set();
    function count(r) {
      bases.add(starch(r));
      for (const x of r.items)
        totals.set(x.name, (totals.get(x.name) || 0) + x.q);
    }
    fixed.forEach((id) => {
      if (id !== null) count(recipes[id]);
    });
    let needsVeg = Math.max(0, need - veg),
      needFish = fishGoal > fish;
    const slots = ids
      .map((id, i) => (id === null ? i : -1))
      .filter((i) => i >= 0)
      .sort(() => Math.random() - 0.5);
    for (const i of slots) {
      const kind = needFish ? "Fisch" : needsVeg ? "Vegetarisch" : "";
      const candidates = pool.filter(
        (r) =>
          !ids.includes(r.id) &&
          (!limitFor(i) || r.min <= limitFor(i)) &&
          (kind ? r.type === kind : r.type !== "Fisch"),
      );
      const score = (r) =>
        Math.random() * 6 +
        (pref("kids")[r.id] ? (pref("kids")[r.id] - 3) * 2 : 0) +
        ([ids[i - 1], ids[i + 1]].some((id) => nearMeals(r, recipes[id]))
          ? -18
          : 0) +
        (r.variation &&
        ids.some((id) => recipes[id]?.variation && id % 10 === r.id % 10)
          ? -10
          : 0) +
        r.items.reduce(
          (s, x) =>
            s + (pref("inventory")[priceKey(x.name, x.unit)]?.q ? 3 : 0),
          0,
        ) +
        [0, 4, 2, -1, -4, -100][rate(r.id)] +
        (bases.has(starch(r)) ? -4 : 2) +
        (i >= 5 && r.min > 30 ? 5 : 0) +
        packBenefit(r, totals) +
        r.items.reduce(
          (v, x) =>
            v +
            (x.name in windowsCH ? (available(x.name, monthCH) ? 1 : -8) : 0),
          0,
        ) -
        (plan.includes(r.id) ? 7 : 0);
      const best = candidates
        .map((r) => [score(r), r])
        .sort((a, b) => b[0] - a[0])[0]?.[1];
      if (!best) break;
      ids[i] = best.id;
      count(best);
      if (needFish) needFish = false;
      else if (needsVeg) needsVeg--;
    }
    if (ids.every((id) => id !== null)) return ids;
  }
  return null;
}
function generateWeek() {
  proposal = planPreview();
  show(
    "<h2>Neue Woche</h2><p>" +
      range() +
      " · Mit euren Zeiten, Bewertungen und Vorräten. Fixierte Tage bleiben erhalten.</p>" +
      (proposal ? priceHint(proposal) : "") +
      btn("options", "Zeiten & Budget") +
      plan
        .map((id, i) =>
          btn(
            "pin:" + i,
            "<span>" +
              days[i] +
              " · " +
              (pinned(i) ? "Fixiert" : "Fixieren") +
              "</span><b>" +
              titleFor(off(week + i) || (proposal?.[i] ?? id)) +
              "</b>",
            "",
            pinned(i) ? "pick fixed-day" : "pick",
          ),
        )
        .join("") +
      (proposal
        ? btn("apply", "Woche übernehmen", "", "primary") +
          btn("generate", "Noch ein Vorschlag")
        : '<p role="alert">Kein passender Plan. Löse Fixierungen oder ändere ausgeschlossene Bewertungen.</p>'),
  );
}
function applyWeek() {
  if (!proposal) return;
  const checks = { ...state[week]?.checks };
  for (const k in checks)
    if (!/^\d-\d+-L:/.test(k) && plan[+k[0]] !== proposal[+k[0]])
      delete checks[k];
  state[week] = { plan: proposal, checks };
  save("Neue Woche");
  modal.close();
  render();
}
// Stored values run from 1 (favourite) to 5 (excluded). Zero means unrated.
const starCount = (id) => (rate(id) ? 6 - rate(id) : 0);
const starIcon = (filled) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="m12 2 3.06 6.32 6.94 1.01-5 4.93 1.18 6.96L12 18l-6.18 3.22L7 14.26 2 9.33l6.94-1.01Z"/></svg>`;
const starValues = [1, 2, 3, 4, 5];
function starSummary(id) {
  const count = starCount(id);
  if (!count) return "";
  const label = count + " von 5 Sternen · " + opinions[rate(id)];
  return `<span class="star-summary" role="img" aria-label="${label}" title="${label}">${starValues.map((n) => starIcon(n <= count)).join("")}</span>`;
}
function ratingPanel(id) {
  const count = starCount(id);
  return `<section class="rating">
    <div class="rating-title"><b>Bewertung</b>${count ? '<button data-a="rate:0">Zurücksetzen</button>' : ""}</div>
    <div class="star-picker" role="group" aria-label="Rezept bewerten">${starValues
      .map((n) => {
        const label =
          n + (n === 1 ? " Stern" : " Sterne") + " · " + opinions[6 - n];
        return `<button data-a="rate:${6 - n}" aria-label="${label}" aria-pressed="${n === count}" title="${label}">${starIcon(n <= count)}</button>`;
      })
      .join("")}</div>
    <div role="status">${count ? count + " von 5 · " + opinions[rate(id)] : "Noch nicht bewertet"}</div>
    <div class="star-hint">1 Stern schliesst das Rezept aus · 5 Sterne machen es zum Favoriten</div>
  </section>`;
}
function customRecipe(r) {
  return {
    ...r,
    title: esc(r.title),
    items: r.items.map((x) => ({ ...x, name: esc(x.name), unit: esc(x.unit) })),
    steps: r.steps.map(esc),
  };
}
function settings() {
  show(
    "<h2>Einstellungen</h2><h3>Darstellung</h3>" +
      btn(
        "theme",
        document.documentElement.classList.contains("night")
          ? "Helles Design"
          : "Dunkles Design",
        "",
        "primary",
      ) +
      '<div id="installSettings">' +
      installSettings() +
      "</div>" +
      '<p id="offlineInfo"></p>' +
      btn(
        "awake",
        awake ? "Display ausschalten lassen" : "Display wach halten",
      ) +
      '<p id="awakeInfo"></p>',
  );
  if ("caches" in window)
    caches
      .keys()
      .then((keys) => {
        if ($("#offlineInfo"))
          $("#offlineInfo").textContent =
            keys.includes(CACHE_NAME) && navigator.serviceWorker.controller
              ? "App und Rezepte sind offline verfügbar."
              : "Für den ersten Offline-Start online vollständig laden und erneut öffnen.";
      })
      .catch(() => {});
}
// Shopping actions
const labelAmount = (x, q) => number(q) + " " + x.unit;
const stockMatch = (name) =>
  Object.values(pref("stock")).some(
    (x) => esc(x).toLowerCase() === name.toLowerCase(),
  );
const entries = () =>
  Object.entries(pref("extra")).filter(([, x]) => x.week === week);
const input = (name, title, value = "", attrs = "") =>
  `<label>${title}<input name="${name}" value="${esc(value)}" ${attrs}></label>`;
const submit = (title) =>
  '<button class="primary" type="submit">' + title + "</button>";
const val = (form, name) => form.elements.namedItem(name).value.trim();
function extraForm() {
  show(
    "<h2>Artikel hinzufügen</h2><p>Für die ganze Woche · " +
      range() +
      '</p><form id="extraform">' +
      input(
        "item",
        "Artikel",
        "",
        'maxlength="70" required placeholder="z. B. Windeln"',
      ) +
      '<div class="duo">' +
      input(
        "q",
        "Menge",
        1,
        'type="number" min="0.01" max="99999" step="any" required',
      ) +
      input("unit", "Einheit", "Stk.", 'maxlength="15" required') +
      "</div>" +
      input(
        "price",
        "Gesamtpreis in CHF (optional)",
        "",
        'type="number" min="0" step="0.01"',
      ) +
      submit("Hinzufügen") +
      "</form>",
  );
  $("#extraform").onsubmit = (e) => {
    e.preventDefault();
    const f = e.target;
    const name = cleanText(val(f, "item")),
      unit = cleanText(val(f, "unit"));
    if (!name || !unit) return;
    write("extra")[uid()] = {
      name,
      q: +val(f, "q"),
      unit,
      price: +val(f, "price"),
      done: false,
      week,
    };
    save("Artikel hinzugefügt");
    modal.close();
    openOnly = false;
    shopping();
    $(".scroll").scrollTop = 0;
  };
}
function stockForm() {
  show(
    "<h2>Vorräte</h2>" +
      btn("qty", "Vorratsmengen verwalten", "", "primary") +
      '<h3>Immer vorhanden</h3><p>Diese Zutaten bleiben in allen Wochen ausgeblendet, bis du sie hier wieder freigibst. Die Rezepte behalten ihre Mengen.</p><form id="inventory">' +
      input("stock", "Zutat", "", 'required maxlength="70" list="foods"') +
      '<datalist id="foods">' +
      [...new Set(allRecipes().flatMap((r) => r.items.map((x) => x.name)))]
        .sort()
        .map((n) => '<option value="' + n + '"></option>')
        .join("") +
      "</datalist>" +
      submit("Als Vorrat merken") +
      "</form>" +
      Object.entries(pref("stock"))
        .map(([id, s]) =>
          btn("unstock:" + id, esc(s) + " · Entfernen", "", "put"),
        )
        .join("") +
      btn("packages", "Preise und Packungen"),
  );
  $("#inventory").onsubmit = (e) => {
    e.preventDefault();
    const n = cleanText(val(e.target, "stock"));
    if (n && !stockMatch(esc(n))) write("stock")[uid()] = n;
    save("Vorrat");
    shopping();
    stockForm();
  };
}
function packView() {
  show(
    "<h2>Preise und Packungen</h2><p>Beispielwerte in CHF, keine Händlerpreise. Ändere Packungsgrösse und Preis passend zu deinem Laden. Bei loser Ware kannst du die benötigte Menge eintragen.</p>" +
      rows
        .map((x, i) =>
          btn(
            "price:" + i,
            x.name +
              " · " +
              labelAmount(x, x.size) +
              " für CHF " +
              x.cost.toFixed(2) +
              " · Rest " +
              labelAmount(x, x.leftover) +
              " " +
              esc(pref("sources")[priceKey(x.name, x.unit)] || ""),
            "",
            "put",
          ),
        )
        .join("") +
      btn("stock", "Vorräte"),
  );
}
function priceForm(index) {
  selectedPrice = null;
  const x = rows[index];
  show(
    "<h2>" +
      x.name +
      '</h2><form id="pricing">' +
      input(
        "size",
        "Packungsgrösse in " + x.unit,
        x.size,
        'required type="number" min="0.01" step="any"',
      ) +
      input(
        "cost",
        "Preis pro Packung in CHF",
        x.cost,
        'type="number" min="0" step="0.01" required',
      ) +
      submit("Speichern") +
      "</form>" +
      '<details class="kitchen"><summary>Coop / Migros · Barcode</summary><p><a href="https://prices.openfoodfacts.org/" target="_blank" rel="noopener">Open Prices</a> · gemeldete Preise, ohne Aktualitätsgarantie. Nur der Barcode wird zur Produktsuche verwendet.</p><input id="barcode" inputmode="numeric" aria-label="Barcode" placeholder="EAN">' +
      btn("offers:" + index, "Preise suchen") +
      '<div id="offers"></div></details>' +
      btn("stockrow:" + index, "Schon vorhanden · als Vorrat merken"),
  );
  $("#pricing").onsubmit = (e) => {
    e.preventDefault();
    if (selectedPrice)
      write("sources")[priceKey(x.name, x.unit)] = selectedPrice;
    else delete write("sources")[priceKey(x.name, x.unit)];
    write("prices")[priceKey(x.name, x.unit)] = {
      size: +val(e.target, "size"),
      cost: +val(e.target, "cost"),
    };
    save("Preis geändert");
    shopping();
    packView();
  };
}
function addShoppingUI() {
  let total = 0;
  for (const x of rows) {
    const need = x.parts.filter((p) => !p.done).reduce((s, p) => s + p.q, 0);
    const { size, cost } = pack(x.name, x.unit);
    const count = Math.ceil(need / size);
    Object.assign(x, { size, cost, leftover: count * size - need });
    total += count * cost;
  }
  let unknown = 0;
  const extras = entries()
    .map(([id, x]) => {
      if (!x.done) {
        total += x.price;
        if (!x.price) unknown++;
      }
      if (openOnly && x.done) return "";
      return `<div class="extra"><label><input type="checkbox" data-extra="${id}" ${x.done ? "checked" : ""}><span>${esc(x.name)}</span><b>${number(x.q)} ${esc(x.unit)}</b></label>${btn("remove:" + id, icon("close"), "Artikel entfernen")}</div>`;
    })
    .join("");
  $(".scroll").insertAdjacentHTML(
    "afterbegin",
    (pref("budget").max ? priceHint(plan) : "") +
      '<div class="budget">' +
      btn(
        "packages",
        icon("stock") + "≈ CHF " + total.toFixed(2) + icon("next"),
        "Packungen und Preise · Schätzung für offene Einkäufe",
      ) +
      (unknown ? "<p>" + unknown + " ohne Preis</p>" : "") +
      "</div>" +
      (extras ? "<h4>Zusätzlich für diese Woche</h4>" + extras : ""),
  );
  $(".pills").insertAdjacentHTML(
    "afterend",
    btn(
      "multi",
      icon("calendar") + (multi ? "Fertig" : "Tage wählen"),
      "",
      "multi",
    ),
  );
  document.querySelectorAll(".pills button").forEach((el, i) => {
    const active = multi ? chosenDays.includes(i - 1) : selected === i - 1;
    el.classList.toggle("on", active);
    el.setAttribute("aria-pressed", active);
  });
  if (multi)
    $(".summary").textContent = chosenDays
      .map((i) => days[i].slice(0, 2))
      .join(" · ");
}
function selectDays(i) {
  if (i === -1) {
    multi = false;
    selected = -1;
    chosenDays = [];
  } else if (multi) {
    if (chosenDays.includes(i)) {
      if (chosenDays.length > 1) chosenDays = chosenDays.filter((d) => d !== i);
    } else chosenDays.push(i);
    chosenDays.sort();
  } else selected = i;
  shopping();
}
// Cooker and independent countdowns
let cooking = null,
  awake = false,
  lock,
  autoAwake = false,
  timers = [];
async function setAwake(on) {
  awake = on;
  try {
    if (!on) {
      await lock?.release();
      lock = null;
    } else if (!lock || lock.released)
      lock = await navigator.wakeLock.request("screen");
  } catch {
    awake = false;
  }
  if ($("#awakeInfo"))
    $("#awakeInfo").textContent = awake
      ? "Display bleibt bei geöffneter App aktiv."
      : "Display-Sperre aktiv oder vom Browser nicht unterstützt.";
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && awake) setAwake(true);
});
function cook(id, step = 0) {
  const r = recipes[id];
  if (!cooking) {
    autoAwake = !awake;
    setAwake(true);
  }
  cooking = { id, step };
  const s = r.steps[step];
  const time = s.match(/(\d+)\s*Min/);
  show(
    `<div class="cook"><h2>${r.title}</h2><p>Schritt ${step + 1} von ${r.steps.length}</p><progress max="${r.steps.length}" value="${step + 1}"></progress><div class="instruction">${s}</div>
 <div class="duo">${btn(step ? "backstep" : "close", step ? "Zurück" : "Schliessen")}${btn(step === r.steps.length - 1 ? "close" : "nextstep", step === r.steps.length - 1 ? "Fertig" : "Weiter", "", "primary")}</div>
 <details open><summary>Mengen für ${portionLabel()}</summary>${r.items.map((x) => '<div class="ingredient">' + x.name + "<b>" + labelAmount(x, x.q) + "</b></div>").join("")}</details>
 <div id="awakeInfo"></div></div>` + timerForm(time?.[1] || 5),
  );
  tick();
}
function timerForm(min) {
  return (
    '<h3>Küchentimer</h3><div class="duo"><input aria-label="Minuten" id="minutes" type="number" step="0.1" min="0.1" max="600" value="' +
    min +
    '">' +
    btn("timer", "Min. starten") +
    '</div><div id="clocks"></div>'
  );
}
function tick() {
  const live = timers
    .map((t) => {
      const sec = Math.max(0, Math.ceil((t.until - Date.now()) / 1000));
      if (!sec && !t.done) {
        t.done = true;
        navigator.vibrate?.([200, 100, 200]);
        try {
          const oscillator = t.audio.createOscillator();
          oscillator.connect(t.audio.destination);
          oscillator.start();
          oscillator.stop(t.audio.currentTime + 0.6);
        } catch {}
      }
      return btn(
        "stop:" + t.id,
        t.label +
          " · " +
          (sec
            ? Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0")
            : "Fertig!") +
          " ×",
      );
    })
    .join("");
  if ($("#clocks")) $("#clocks").innerHTML = live;
  const bar = $("#timerbar");
  if (bar) {
    bar.hidden = !timers.length;
    bar.textContent = timers.some((t) => t.done)
      ? "Timer fertig"
      : timers.length + " Timer";
  }
}
setInterval(tick, 1000);
function startTimer() {
  const min = +$("#minutes").value;
  if (min < 0.1 || min > 600 || !Number.isFinite(min)) return;
  let audio;
  try {
    audio = new AudioContext();
    audio.resume();
  } catch {}
  timers.push({
    id: uid(),
    audio,
    label: cooking ? "Schritt " + (cooking.step + 1) : "Timer",
    until: Date.now() + min * 60000,
  });
  tick();
}
// Personal recipes: review every field before saving.
let draftImage = "",
  editingId = 0;
function editor(id = 0) {
  const r = pref("custom")[id];
  editingId = id;
  draftImage = r?.image || "";
  const options = (choices, active) =>
    choices
      .map(
        (s, i) =>
          "<option " + (i === active ? "selected" : "") + ">" + s + "</option>",
      )
      .join("");
  const types = ["Vegetarisch", "Fisch", "Fleisch"];
  show(
    "<h2>" +
      (r ? "Rezept bearbeiten" : "Eigenes Rezept") +
      "</h2><p>Mengen für vier Personen eintragen.</p>" +
      '<details><summary>Rezeptlink importieren</summary><p>Für frei zugängliche Seiten mit Rezeptdaten bei Swissmilk, FOOBY, Migusto, Betty Bossi, Chefkoch, GuteKueche.ch, die Essperten und Essen & Trinken.</p><input type="url" id="sourceURL" placeholder="https://…" aria-label="Rezeptadresse">' +
      btn("import", "Vorschau laden") +
      '<p id="notice" role="status"></p></details>' +
      '<form id="recipeform">' +
      input(
        "title",
        "Rezeptname",
        r ? escRaw(r.title) : "",
        'maxlength="120" required',
      ) +
      '<div class="duo">' +
      input(
        "min",
        "Minuten",
        r?.min || 25,
        'type="number" min="1" max="1440" required',
      ) +
      '<label>Kategorie<select name="kind">' +
      options(types, types.indexOf(r?.type)) +
      '</select></label></div><label>Saison<select name="season">' +
      options(
        ["Ganzjährig", "Winter", "Frühling", "Sommer", "Herbst"],
        r?.season || 0,
      ) +
      "</select></label>" +
      '<label>Zutaten · pro Zeile Menge, Einheit und Zutat<textarea required rows="5" name="ingredients" placeholder="250 g Reis&#10;2 Stk. Rüebli">' +
      esc(
        (r?.items || [])
          .map((x) => x.q + " " + x.unit + " " + x.name)
          .join("\n"),
      ) +
      '</textarea></label><label>Zubereitung · ein Schritt pro Zeile<textarea name="steps" rows="5" required>' +
      esc(r?.steps.join("\n") || "") +
      '</textarea></label><label>Eigenes Foto (optional)<input type="file" accept="image/*" id="upload"></label><p id="imageMsg">' +
      (draftImage ? "Foto gespeichert" : "") +
      '</p><p role="alert" id="editorError"></p>' +
      submit("Rezept speichern") +
      "</form>",
  );
  $("#upload").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const b = $("#recipeform button");
    b.disabled = true;
    try {
      const img = await createImageBitmap(file),
        canvas = document.createElement("canvas"),
        d = Math.min(img.width, img.height);
      canvas.width = canvas.height = 280;
      canvas
        .getContext("2d")
        .drawImage(
          img,
          (img.width - d) / 2,
          (img.height - d) / 2,
          d,
          d,
          0,
          0,
          280,
          280,
        );
      img.close();
      const data = canvas.toDataURL("image/jpeg", 0.65);
      if (data.length >= 65000) throw Error();
      draftImage = data;
      $("#imageMsg").textContent = "Foto bereit";
    } catch {
      $("#imageMsg").textContent = "Bitte ein anderes Foto wählen.";
    } finally {
      b.disabled = false;
    }
  };
  $("#recipeform").onsubmit = saveRecipe;
}
function escRaw(s) {
  return s;
}
async function importURL() {
  const message = $("#notice"),
    f = $("#recipeform");
  message.textContent = "Lädt …";
  try {
    const url = new URL($("#sourceURL").value);
    const salad = baseRecipes[40];
    const local =
      url.hostname.replace(/^www\./, "") === "dieessperten.at" &&
      url.pathname.endsWith(
        "unser-rezepttipp-des-monats:-suesskartoffel-linsensalat",
      );
    const r = local
      ? {
          title: salad.title,
          items: salad.items.map((x) => x.q + " " + x.unit + " " + x.name),
          steps: salad.steps,
          time: "PT35M",
          yield: "4 (Tischzeit-Version)",
        }
      : await request({ action: "import", url: url.href }, deviceKey());
    if (!r.items) throw Error();
    const plain = (t) =>
      String(t)
        .replace(/<[^>]*>/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/\s+/g, " ")
        .trim();
    f.elements.title.value = plain(r.title);
    f.elements.ingredients.value = r.items.map(plain).join("\n");
    f.elements.steps.value = r.steps.map(plain).join("\n");
    const t = String(r.time).match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
    if (t) f.elements.min.value = Number(t[1] || 0) * 60 + Number(t[2] || 0);
    message.textContent =
      "Originalmenge: " +
      (r.yield || "unbekannt") +
      ". Bitte Mengen für vier, Kategorie, Einheiten und Schritte prüfen.";
  } catch {
    message.textContent =
      "Kein Import möglich. Bitte das Rezept unten von Hand erfassen.";
  }
}
function saveRecipe(e) {
  e.preventDefault();
  const f = e.target,
    id = editingId || uid(),
    lines = (n) => val(f, n).split("\n").map(cleanText).filter(Boolean);
  const items = lines("ingredients").map((s) => {
    const match = s.match(
      /^(\d+(?:[.,]\d+)?)\s*(?:(kg|ml|dl|cl|l|g|EL|TL|Prise|Stk\.?|Stück|Bund|Packung|Dose)\s+)?(.+)$/i,
    );
    if (!match) return null;
    let [, num, unit = "Stk.", name] = match,
      q = Number(num.replace(",", "."));
    unit = unit.toLowerCase();
    if (unit === "kg") {
      q *= 1000;
      unit = "g";
    }
    if (["l", "dl", "cl"].includes(unit)) {
      q *= { l: 1000, dl: 100, cl: 10 }[unit];
      unit = "ml";
    }
    unit =
      {
        stk: "Stk.",
        stück: "Stk.",
        "stk.": "Stk.",
        el: "EL",
        tl: "TL",
        prise: "Prise",
      }[unit] || unit;
    return q > 0 && q <= 100000 && name.length <= 70 ? { q, unit, name } : null;
  });
  const r = {
    id,
    title: cleanText(val(f, "title")),
    min: +val(f, "min"),
    type: val(f, "kind"),
    season: f.elements.season.selectedIndex,
    items,
    steps: lines("steps"),
    image: draftImage,
  };
  if (
    !r.title ||
    r.title.length > 120 ||
    !items.length ||
    items.length > 60 ||
    items.includes(null) ||
    !r.steps.length ||
    r.steps.length > 40 ||
    r.steps.some((x) => x.length > 1500)
  )
    return ($("#editorError").textContent =
      "Zutaten mit Zahl beginnen. Maximal 60 Zutaten und 40 Schritte à 1500 Zeichen.");
  if (JSON.stringify(state).length + JSON.stringify(r).length > 1000000)
    return ($("#editorError").textContent =
      "Speicher voll. Bitte Fotos verkleinern oder entfernen.");
  write("custom")[id] = r;
  save("Eigenes Rezept");
  modal.close();
  view = 1;
  render();
  detail(id, -1);
}
function moreActions(action, n) {
  switch (action) {
    case "menu":
      openMenu();
      break;
    case "settings":
      settings();
      break;
    case "theme":
      document.documentElement.classList.toggle("night");
      localStorage.tischTheme = document.documentElement.classList.contains(
        "night",
      )
        ? "night"
        : "light";
      settings();
      break;
    case "install":
      requestInstallation();
      break;
    case "hideInstall":
      modal.close();
      dismissInstall = true;
      try {
        localStorage.tischzeitHideInstall = "yes";
      } catch {}
      updateInstallUI();
      break;
    case "awake":
      setAwake(!awake);
      break;
    case "generate":
      generateWeek();
      break;
    case "apply":
      applyWeek();
      break;
    case "pin":
      if (off(week + n)) return true;
      write("pins")[week + "-" + n] = !pinned(n);
      save("Fixierung");
      generateWeek();
      break;
    case "history":
      historyView();
      break;
    case "undo":
      undoChange();
      break;
    case "rate": {
      const scroll = modal.scrollTop;
      write("ratings")[currentRecipe] = n;
      save("Bewertung");
      render();
      modal.querySelector(".rating").outerHTML = ratingPanel(currentRecipe);
      modal.scrollTop = scroll;
      modal
        .querySelector(`[data-a="rate:${n || 5}"]`)
        .focus({ preventScroll: true });
      break;
    }
    case "cook":
      cook(n);
      break;
    case "nextstep":
      cook(cooking.id, cooking.step + 1);
      break;
    case "backstep":
      cook(cooking.id, cooking.step - 1);
      break;
    case "timer":
      startTimer();
      break;
    case "timers":
      show("<h2>Timer</h2>" + timerForm(5));
      tick();
      break;
    case "stop":
      timers.find((t) => t.id === n)?.audio?.close();
      timers = timers.filter((t) => t.id !== n);
      tick();
      break;
    case "addrecipe":
      editor();
      break;
    case "editrecipe":
      editor(n);
      break;
    case "import":
      importURL();
      break;
    case "extra":
      extraForm();
      break;
    case "remove":
      delete write("extra")[n];
      save("Artikel entfernt");
      shopping();
      break;
    case "stock":
      stockForm();
      break;
    case "stockrow":
      write("stock")[uid()] = rows[n].name;
      save("Vorrat");
      shopping();
      stockForm();
      break;
    case "unstock":
      delete write("stock")[n];
      save("Vorrat");
      shopping();
      stockForm();
      break;
    case "packages":
      packView();
      break;
    case "price":
      priceForm(n);
      break;
    case "multi":
      multi = !multi;
      chosenDays = multi ? [selected < 0 ? 0 : selected] : [];
      if (!multi) selected = -1;
      shopping();
      break;
    default:
      return false;
  }
  return true;
}
let currentRecipe, currentDay;
const CACHE_NAME = "tischzeit-v14";
try {
  document.documentElement.classList.toggle(
    "night",
    localStorage.tischTheme === "night" ||
      (!localStorage.tischTheme &&
        matchMedia("(prefers-color-scheme: dark)").matches),
  );
} catch {}
const displayApp = matchMedia(
  "(display-mode: standalone), (display-mode: minimal-ui), (display-mode: window-controls-overlay)",
);
let appDetected = false,
  dismissInstall = false,
  installing = false;
try {
  dismissInstall = localStorage.tischzeitHideInstall === "yes";
} catch {}
function installed() {
  return displayApp.matches || navigator.standalone === true || appDetected;
}
function installSettings() {
  return installed()
    ? '<p role="status">Tischzeit ist als App installiert.</p>'
    : btn("install", "Tischzeit installieren", "", "primary");
}
function updateInstallUI() {
  document.getElementById("installBar").hidden =
    installed() || dismissInstall || installing;
  const panel = document.getElementById("installSettings");
  if (panel) panel.innerHTML = installSettings();
  const help = document.getElementById("installHelp");
  if (help)
    help.innerHTML = installed()
      ? '<p role="status">Tischzeit ist installiert.</p>'
      : installHelp();
}
function installHelp() {
  const ua = navigator.userAgent;
  const ios =
    /iPhone|iPad|iPod/.test(ua) ||
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const steps = ios
    ? [
        "Tischzeit in Safari öffnen und auf <b>Teilen</b> tippen.",
        "<b>Zu Home-Bildschirm hinzufügen</b> wählen.",
        "Falls angezeigt, <b>Als Web-App öffnen</b> aktivieren und mit <b>Hinzufügen</b> bestätigen.",
      ]
    : /Android/i.test(ua)
      ? [
          "Tischzeit in Chrome öffnen und oben rechts auf <b>⋮</b> tippen.",
          "<b>Zum Startbildschirm hinzufügen</b> oder <b>App installieren</b> wählen.",
          "Mit <b>Installieren</b> bestätigen. Wenn nur eine Verknüpfung verfügbar ist, öffnet das Symbol den Browser.",
        ]
      : [
          "Diese Seite in Chrome oder Edge öffnen.",
          "Über das Installationssymbol in der Adressleiste oder das Browsermenü <b>Tischzeit installieren</b> wählen, sofern verfügbar.",
          "Die Installation bestätigen.",
        ];
  return (
    (installEvent ? btn("install", "Jetzt installieren", "", "primary") : "") +
    "<ol>" +
    steps.map((s) => "<li>" + s + "</li>").join("") +
    "</ol><p>Ist die App schon installiert, öffne sie über das Tomaten-Symbol.</p>"
  );
}
function showInstallHelp() {
  show(
    '<div class="recipehead"><img src="app192.png" width="60" height="60" alt=""><h2>Tischzeit installieren</h2></div><div id="installHelp">' +
      installHelp() +
      "</div>",
  );
}
async function requestInstallation() {
  if (installed() || installing) return;
  if (!installEvent) return showInstallHelp();
  const promptEvent = installEvent;
  installEvent = null;
  installing = true;
  try {
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (
      choice?.outcome === "accepted" &&
      document.getElementById("installHelp")
    )
      modal.close();
  } catch {
    if (!installed()) showInstallHelp();
  } finally {
    installing = false;
    updateInstallUI();
  }
}
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installEvent = e;
  appDetected = false;
  updateInstallUI();
});
window.addEventListener("appinstalled", () => {
  appDetected = true;
  installEvent = null;
  updateInstallUI();
});
displayApp.addEventListener?.("change", updateInstallUI);
async function detectInstallation() {
  updateInstallUI();
  if (displayApp.matches || !navigator.getInstalledRelatedApps) return;
  try {
    const apps = await navigator.getInstalledRelatedApps();
    const url = document.querySelector("link[rel=manifest]").href;
    if (
      !installEvent &&
      apps.some((app) => app.platform === "webapp" && app.url === url)
    ) {
      appDetected = true;
      updateInstallUI();
    }
  } catch {}
}
window.addEventListener("pageshow", detectInstallation);
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  const sw = navigator.serviceWorker;
  if (sw.controller)
    sw.addEventListener(
      "controllerchange",
      () => {
        const button = document.createElement("button");
        button.className = "primary";
        button.id = "updateReady";
        button.textContent = "Neue Version laden";
        button.onclick = () => location.reload();
        document.querySelector("header").after(button);
      },
      { once: true },
    );
  sw.register("./sw.js", { updateViaCache: "none" }).catch(() => {});
}
document.querySelector("dialog").addEventListener("close", () => {
  if (cooking && autoAwake) setAwake(false);
  cooking = null;
});
