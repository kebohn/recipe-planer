const $ = (s) => document.querySelector(s);
const icon = (k) =>
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  (glyphs[k] || glyphs.star) +
  "</svg>";
const btn = (action, body, label = "", cls = "") =>
  `<button data-a="${action}" class="${cls}" ${label ? 'aria-label="' + label + '" title="' + label + '"' : ""}>${body}</button>`;
const days =
  "Montag Dienstag Mittwoch Donnerstag Freitag Samstag Sonntag".split(" ");
const tabs = ["Kalender", "Rezepte", "Einkauf"];
const modal = $("dialog");
const now = new Date(),
  DAY = 86400000;
const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY;
const monday = today - ((now.getDay() + 6) % 7);
let week = monday,
  view = 0,
  selected = -1,
  plan,
  cycle,
  base,
  state = {},
  target = -1,
  assigning = -1;
try {
  state = JSON.parse(localStorage.tischzeit || "{}");
} catch {}
historyInit();
function save(label) {
  record(label);
  if (window.familySync?.save()) return;
  try {
    localStorage.tischzeit = JSON.stringify(state);
  } catch {
    $("footer").textContent =
      "Speichern nicht möglich. Änderungen gelten nur bis zum Neuladen.";
  }
}
const date = (i) => new Date((week + i) * DAY);
const fmt = (i, month = "long") =>
  date(i).toLocaleDateString("de-CH", {
    day: "numeric",
    month,
    timeZone: "UTC",
  });
function range() {
  const same = date(0).getUTCMonth() === date(6).getUTCMonth();
  return (
    (same ? date(0).getUTCDate() + "." : fmt(0)) +
    " – " +
    fmt(6) +
    " " +
    date(6).getUTCFullYear()
  );
}
const photo = (id) => {
  if (id >= 1000) {
    const img = recipes[id]?.image;
    return img && /^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(img)
      ? '<img class="photo" alt="" src="' + img + '">'
      : '<span class="photo blank">' + icon("book") + "</span>";
  }
  if (id >= 100) {
    const b = Math.floor((id - 100) / 10),
      f = id % 10,
      sheet = Math.floor(b / 5) + 3 * Math.floor(f / 5);
    return `<span class="photo" style="background-image:url(menu${sheet}.webp);background-size:500% 500%;background-position:${(f % 5) * 25}% ${(b % 5) * 25}%"></span>`;
  }
  if (id >= 43) {
    const n = (id - 43) % 9;
    return `<span class="photo" style="background-image:url(food${6 + Math.floor((id - 43) / 9)}.webp);background-position:${(n % 3) * 50}% ${Math.floor(n / 3) * 50}%"></span>`;
  }
  if (id >= 40)
    return `<span class="photo" style="background-image:url(food5.webp);background-size:306% 102%;background-position:${(id - 40) * 50}% 50%"></span>`;
  const n = id % 8;
  return `<span class="photo" style="background-image:url(food${Math.floor(id / 8)}.webp);background-position:${(n % 3) * 50}% ${Math.floor(n / 3) * 50}%"></span>`;
};
const meta = (r, showStars = true) =>
  `<small>${icon("time")}${r.min} Min. <i class="${r.type}">${r.type}</i></small>${showStars ? starSummary(r.id) : ""}`;
const calendarRoutes = {
  daily: "tag.html",
  weekly: "index.html",
  monthly: "monat.html",
};
function initialCalendarMode() {
  const path = location.pathname.split("/").pop();
  if (path === "tag.html") return "daily";
  if (path === "monat.html") return "monthly";
  const mode = new URLSearchParams(location.search).get("ansicht");
  if (mode === "monat") return "monthly";
  if (mode === "tag") return "daily";
  try {
    if (
      path !== "index.html" &&
      ["daily", "monthly"].includes(localStorage.tischStart)
    )
      return localStorage.tischStart;
  } catch {}
  return "weekly";
}
let calendarMode = initialCalendarMode(),
  focusDate = today;
const calendarMonday = (day) =>
  day - ((new Date(day * DAY).getUTCDay() + 6) % 7);
const calendarLabel = (day) =>
  new Date(day * DAY).toLocaleDateString("de-CH", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
function focusCalendar(day) {
  focusDate = day;
  week = calendarMonday(day);
}
function calendarHeader() {
  const d = new Date(focusDate * DAY);
  const title =
    calendarMode === "daily"
      ? d.toLocaleDateString("de-CH", {
          weekday: "short",
          day: "numeric",
          month: "short",
          year: "numeric",
          timeZone: "UTC",
        })
      : calendarMode === "monthly"
        ? monthName(d.getUTCMonth() + 1) + " " + d.getUTCFullYear()
        : range();

  const compact =
    date(0).getUTCMonth() === date(6).getUTCMonth()
      ? date(0).getUTCDate() +
        ".–" +
        fmt(6, "short") +
        " " +
        date(6).getUTCFullYear()
      : date(0).getUTCDate() +
        "." +
        (date(0).getUTCMonth() + 1) +
        ".–" +
        date(6).getUTCDate() +
        "." +
        (date(6).getUTCMonth() + 1) +
        "." +
        date(6).getUTCFullYear();
  return `<section class="cal-head" data-mode="${calendarMode}" aria-label="Mahlzeitenkalender">
    <h1 class="visually-hidden">${{ daily: "Tagesansicht", weekly: "Wochenansicht", monthly: "Monatsansicht" }[calendarMode]}</h1>
    <div class="cal-mode" role="group" aria-label="Kalenderansicht">
    ${Object.keys(calendarRoutes)
      .map(
        (mode) =>
          `<button data-a="${mode}" aria-pressed="${calendarMode === mode}">${icon({ daily: "sun", weekly: "week", monthly: "calendar" }[mode])}${{ daily: "Tag", weekly: "Woche", monthly: "Monat" }[mode]}</button>`,
      )
      .join("")}</div>
    <div class="dates">
    ${btn("prev", icon("prev"), calendarMode === "monthly" ? "Vorheriger Monat" : calendarMode === "daily" ? "Vorheriger Tag" : "Vorherige Woche")}
    <label class="cal-title"><b aria-live="polite">${calendarMode === "weekly" ? '<span class="wide-date">' + title + '</span><span class="short-date">' + compact + "</span>" : title}</b><input type="date" id="jump-date" min="1900-01-01" max="2199-12-31" aria-label="Datum auswählen" value="${d.toISOString().slice(0, 10)}"></label>
    ${btn("next", icon("next"), calendarMode === "monthly" ? "Nächster Monat" : calendarMode === "daily" ? "Nächster Tag" : "Nächste Woche")}
    ${btn(week === monday && calendarMode === "weekly" ? "today" : "now", icon("today"), "Heute", "cal-now")}
    ${calendarMode === "weekly" ? btn("generate", icon("sparkle"), "Woche planen", "plan-icon") : ""}
    </div>
    ${calendarMode !== "daily" ? "" : '<div class="week-strip">' + days.map((day, i) => btn("jump:" + i, "<span>" + day.slice(0, 2) + "</span><b>" + date(i).getUTCDate() + "</b>", calendarLabel(week + i) + " · " + recipes[plan[i]].title, week + i === focusDate && calendarMode === "daily" ? "is-today" : week + i === today ? (calendarMode === "daily" ? "chosen" : "is-today") : week + i === focusDate ? "chosen" : "")).join("") + "</div>"}
  </section>`;
}
function monthGrid() {
  const d = new Date(focusDate * DAY),
    yr = d.getUTCFullYear(),
    m = d.getUTCMonth();
  const start = Date.UTC(yr, m, 1) / DAY,
    end = Date.UTC(yr, m + 1, 1) / DAY;
  let html =
    '<div class="month-grid">' +
    days
      .map((day) => '<div class="week-name">' + day.slice(0, 2) + "</div>")
      .join("");
  const menus = new Map();
  for (let w = calendarMonday(start); w < end; w += 7) {
    const season = new Date((w + 3) * DAY).getUTCMonth() + 1;
    if (!menus.has(season)) menus.set(season, seasonalRecipes(season));
    const ids = state[w]?.plan || weekDefaults(w, pref("ratings"));
    ids.forEach((id, i) => {
      const day = w + i;
      const r = menus.get(season)[id] || recipes[id];
      const skip = off(day);
      const caption = skip ? titleFor(skip) : r.title;
      const number = new Date(day * DAY).getUTCDate();
      const label = calendarLabel(day) + " · " + caption;
      const cls =
        "month-meal" +
        (day < start || day >= end ? " outside" : "") +
        (day === today ? " is-today" : "") +
        (day === focusDate ? " chosen" : "");
      html += btn(
        "calendarDay:" + day,
        "<b>" +
          number +
          "</b>" +
          (skip
            ? '<span class="photo blank">' +
              icon(skip === "away" ? "sun" : "cook") +
              "</span>"
            : photo(id)) +
          '<span class="dish-name">' +
          caption +
          "</span>",
        label,
        cls,
      );
    });
  }
  return html + '</div><h2 class="week-caption">' + range() + "</h2>";
}
function moveMonth(offset) {
  const d = new Date(focusDate * DAY);
  const first = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + offset, 1) / DAY;
  const last =
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + offset + 1, 0) / DAY;
  focusCalendar(Math.min(first + d.getUTCDate() - 1, last));
}
function jumpToMeal(i) {
  const meal = $('[data-a="show:' + i + '"]');
  meal.focus({ preventScroll: true });
  meal.scrollIntoView({
    block: "center",
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
}

function render() {
  if (calendarMonday(focusDate) !== week)
    focusDate = week === monday ? today : week + 3;
  monthCH = date(3).getUTCMonth() + 1;
  recipes = Object.fromEntries(
    [
      ...seasonalRecipes(monthCH),
      ...Object.values(pref("custom")).map(customRecipe),
    ].map((r) => [r.id, scaled(r)]),
  );
  cycle = ((((week - Date.UTC(2026, 11, 21) / DAY) / 7) % 5) + 5) % 5;
  base = weekDefaults(week, pref("ratings"));
  plan = state[week]?.plan || base;
  $("nav").innerHTML = tabs
    .map((t, i) =>
      btn(
        "tab:" + i,
        icon(["calendar", "book", "bag"][i]) + t,
        "",
        view === i ? "on" : "",
      ),
    )
    .join("");
  $("nav .on").setAttribute("aria-current", "page");
  $("main").dataset.view = view;
  if (view === 0 && calendarMode === "daily") {
    $("main").innerHTML = calendarHeader() + dailyMeal();
    return;
  }
  const controls =
    '<div class="dates flex items-center justify-between">' +
    btn("prev", icon("prev"), "Vorherige Woche") +
    "<b>" +
    range() +
    "</b>" +
    btn("next", icon("next"), "Nächste Woche") +
    (week !== monday ? btn("now", icon("today"), "Heute") : "") +
    "</div>";
  const heading = `<div class="page-title"><h1>${view === 1 ? "Rezepte" : "Einkauf"}</h1>${toolbar()}</div>${view === 2 ? controls : ""}`;
  $("main").innerHTML =
    (view === 0
      ? calendarHeader() + (calendarMode === "monthly" ? monthGrid() : "")
      : heading) +
    (view === 1
      ? search() + seasonInfo(allRecipes().map((r) => r.id))
      : `<div class="${view ? "full mx-auto" : "layout grid items-start gap-7 lg:grid-cols-[minmax(0,1.7fr)_minmax(360px,1fr)]"}">
    ${
      view
        ? ""
        : '<section class="grid min-w-0 gap-3">' +
          plan.map(row).join("") +
          (plan.some((x, i) => x !== base[i])
            ? btn("reset", "Standardwoche wiederherstellen")
            : "") +
          "</section>"
    }
    <aside class="${view ? "" : "hidden lg:block lg:sticky lg:top-5"}"></aside>
    </div>` + seasonInfo(plan));
  if (view === 1) {
    target = -1;
    results();
  } else shopping();
}
function row(id, i) {
  const r = recipes[id],
    active = week + i === today;
  const skip = off(week + i);
  return `<article data-index-day="${i}" class="flex items-center ${active ? "today" : ""}">
    ${btn(
      "show:" + i,
      `<span class="date-tile"><span>${days[i].slice(0, 2)}</span><b>${date(i).getUTCDate()}</b></span>` +
        (skip
          ? '<span class="photo blank">' +
            icon(skip === "away" ? "sun" : "cook") +
            "</span>"
          : photo(id)) +
        `<span class="info min-w-0">
    <span class="day">${active ? "Heute" : days[i]}</span>
    <span class="title block">${skip ? titleFor(skip) : r.title}</span>${skip ? "" : meta(r)}${skip === "away" ? "" : slotNote(week + i)}</span>`,
      "",
      "meal flex-1 min-w-0",
    )}
    ${btn("swap:" + i, icon("swap"), "Rezept tauschen für " + days[i], "swap")}</article>`;
}
function search() {
  return (
    '<div class="filters flex gap-2 items-center"><div class="relative flex-1 min-w-0">' +
    icon("search") +
    '<input type="search" placeholder="Rezept oder Zutat" aria-label="Rezept oder Zutat"></div><select aria-label="Kategorie"><option>Alle</option><option>Vegetarisch</option><option>Fisch</option><option>Fleisch</option><option>Favoriten</option><option>Eigene</option><option>Hülsenfrüchte</option><option>Poulet</option><option>Rind</option><option>Ausgeschlossen</option><option>Bis 20 Min.</option></select></div><div class="results grid gap-3"></div>'
  );
}
function results() {
  const root = modal.open ? modal : $("main");
  const normalize = (s) =>
    s
      .toLowerCase()
      .replaceAll("ß", "ss")
      .replaceAll("karotten", "rüebli")
      .normalize("NFD")
      .replace(/[\u0300-\u036f\s-]/g, "");
  const q = normalize(root.querySelector("input").value),
    f = root.querySelector("select").value;
  root.querySelector(".results").innerHTML =
    [
      ...allRecipes()
        .filter((r) => r.id >= 1000)
        .reverse(),
      ...allRecipes().slice(40, 250),
      ...allRecipes().slice(0, 40),
    ]
      .filter(
        (r) =>
          r.id !== plan[target] &&
          (f === "Alle" ||
            f === r.type ||
            f === category(r) ||
            (f === "Eigene" && r.id >= 1000) ||
            (f === "Favoriten" && rate(r.id) === 1) ||
            (f === "Ausgeschlossen" && rate(r.id) === 5) ||
            (f === "Bis 20 Min." && r.min <= 20)) &&
          normalize(
            [r.title, ...r.items.map((x) => x.name)].join(" "),
          ).includes(q),
      )
      .map((r) => {
        const other = plan.indexOf(r.id);
        return btn(
          (modal.open && lunchTarget !== null
            ? "lunchPick:"
            : target < 0
              ? "detail:"
              : "choose:") + r.id,
          photo(r.id) +
            "<span>" +
            r.title +
            meta(r) +
            (target >= 0 && other >= 0
              ? "<small>Mit " + days[other] + " tauschen</small>"
              : "") +
            "</span>",
          "",
          "result",
        );
      })
      .join("") || "<p>Kein passendes Rezept gefunden.</p>";
}
function show(html) {
  modal.innerHTML = btn("close", icon("close"), "Schliessen", "close") + html;
  modal.setAttribute(
    "aria-label",
    modal.querySelector("h2")?.textContent || "Details",
  );
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function dailyMeal() {
  const i = focusDate - week,
    id = plan[i],
    r = recipes[id];
  if (off(focusDate))
    return (
      '<div class="daily-view"><h2>' +
      titleFor(off(focusDate)) +
      "</h2>" +
      dayActions(i) +
      "</div>"
    );
  return `<div class="daily-view">
  <section class="daily-hero">
   ${btn("enlarge:" + id, photo(id), "Foto vergrössern", "zoom")}
   <div class="daily-summary">

    <h2>${r.title}</h2>${meta(r)}
   </div>
   <div class="daily-actions">
    ${btn("cook:" + id, icon("cook") + "Kochen", "Kochmodus", "primary")}
    ${btn("list:" + i, icon("bag"), "Einkauf für " + days[i])}
    ${btn("swap:" + i, icon("swap"), "Rezept tauschen")}
    ${btn("show:" + i, icon("star"), "Rezeptdetails und Bewertung")}
   </div>
  </section>
  ${dayActions(i)}${recipeInstructions(r)}
  ${seasonInfo([id])}
 </div>`;
}
function recipeInstructions(r) {
  const id = r.id;
  return (
    mealTime(r) +
    tips(r) +
    (id === 40
      ? '<p>Mit etwa 450 g gekochten, abgetropften Linsen statt 200 g trockenen dauert der Salat rund 20 Minuten. Pfeffer aus dem Vorrat verwenden.</p><p>Nach dem <a style="text-decoration:underline" target="_blank" rel="noopener noreferrer" href="https://www.dieessperten.at/essperten/header/blog/unser-rezepttipp-des-monats:-suesskartoffel-linsensalat">Rezept von die Essperten</a>.</p>'
      : id === 42
        ? "<p>Etwa 15 Minuten Vorbereitung, den Rest übernimmt der Ofen.</p>"
        : "") +
    '<div class="directions"><section><h3>Zutaten · ' +
    portionLabel() +
    "</h3>" +
    r.items
      .map(
        (x) =>
          '<div class="ingredient">' +
          "<span>" +
          x.name +
          mark(x.name) +
          "</span>" +
          "<b>" +
          x.q +
          " " +
          x.unit +
          "</b></div>",
      )
      .join("") +
    "<p>Aus dem Vorrat nach Bedarf Rapsöl, wenig Salz und Wasser. Bei Konserven gilt das Abtropfgewicht.</p></section><section><h3>Zubereitung</h3><ol>" +
    r.steps.map((s) => "<li>" + s + "</li>").join("") +
    "</ol><p>Für kleine Kinder weich garen, passend klein schneiden und runde Hülsenfrüchte zerdrücken. Am Tisch individuell nachwürzen.</p></section></div>"
  );
}
function detail(id, i) {
  currentRecipe = id;
  currentDay = i;
  const r = recipes[id];
  show(
    (i >= 0
      ? '<div class="detail-date">' +
        icon("calendar") +
        calendarLabel(week + i) +
        "</div>"
      : "") +
      '<div class="recipehead">' +
      photo(id) +
      "<div><h2>" +
      r.title +
      "</h2>" +
      meta(r, false) +
      "</div></div>" +
      (i >= 0
        ? btn(
            "list:" + i,
            icon("bag") + "Einkauf für " + days[i],
            "",
            "primary",
          ) + btn("swap:" + i, icon("swap") + "Rezept tauschen")
        : btn("assign:" + id, "In Wochenplan aufnehmen", "", "primary")) +
      btn("cook:" + id, "Kochmodus", "", "cookbtn") +
      (i >= 0 ? dayActions(i) : "") +
      ratingPanel(id) +
      kidPanel(id) +
      (id >= 1000 ? btn("editrecipe:" + id, "Bearbeiten") : "") +
      recipeInstructions(r),
  );
}
const groups = [
  "Gemüse & Kräuter",
  "Kühlregal & Eier",
  "Fleisch & Fisch",
  "Vorrat & Backwaren",
  "Tiefkühlprodukte",
];
function group(n) {
  if (n.includes("(TK")) return 4;
  if (n === "Kürbiskerne") return 3;
  if (available(n, monthCH) || /Fenchel|Knoblauch/.test(n)) return 0;
  if (/Poulet|Rind|filet|Thon/.test(n)) return 2;
  if (
    /Halloumi|Crème fraîche|Kuchenteig|Käse|käse|Milch|Rahm|rahm|Ricotta|Mozzarella|Feta|Eier$|Joghurt|joghurt|Tofu|Hummus|frisch|Gnocchi/.test(
      n,
    )
  )
    return 1;
  return /Rüebli|Zwiebel|Broccoli|Gurke|Zitrone|Dill|Schnittlauch|Tomaten|Zucchetti|Kartoffeln|kartoffeln|Blattspinat|Kürbis|Peperoni|Champignons|kohl/.test(
    n,
  )
    ? 0
    : 3;
}
let rows = [],
  openOnly = false;
function shopping() {
  const items = new Map(),
    checks = state[week]?.checks || {};
  needs(plan, (name, unit, q, i, id, midday) => {
    if (multi ? !chosenDays.includes(i) : selected !== -1 && selected !== i)
      return;
    const key = i + "-" + id + "-" + (midday ? "L:" : "") + name,
      itemKey = priceKey(name, unit);
    if (!items.has(itemKey))
      items.set(itemKey, { name, unit, parts: [], g: group(name) });
    items.get(itemKey).parts.push({ q, key, done: !!checks[key], i });
  });
  rows = [...items.values()].sort(
    (a, b) => a.g - b.g || a.name.localeCompare(b.name, "de"),
  );
  const total = rows.length + entries().length;
  const done =
    entries().filter(([, x]) => x.done).length +
    rows.filter((x) => x.parts.every((p) => p.done)).length;
  let lastGroup = -1;
  $("aside").innerHTML =
    `<div class="panel"><div class="shophead"><h2>${icon("bag")} ${view ? (done === total ? "Alles eingekauft" : "Noch " + (total - done) + " Artikel") : "Einkaufsliste"}</h2><div class="flex items-center gap-1">${btn("remaining", openOnly ? "Alle" : "Offene", openOnly ? "Alle anzeigen" : "Nur offene Artikel", openOnly ? "active-filter" : "")}${btn("print", icon("print"), "Liste drucken")}</div></div>
 <div class="pills flex items-center">${["Woche", ...days.map((d) => d.slice(0, 2))].map((s, i) => btn("day:" + (i - 1), s, "", i - 1 === selected ? "on" : "")).join("")}</div>
 <div class="summary">${selected < 0 ? "Ganze Woche" : days[selected] + " · " + titleFor(off(week + selected) || plan[selected]) + (off(week + selected) === "away" ? "" : slotNote(week + selected))}</div>
 <div class="progress flex items-center gap-3"><progress value="${done}" max="${total || 1}"></progress>${done} / ${total}</div></div><div class="scroll">${rows
   .map(({ name, unit, parts, g }, idx) => {
     const left = parts.filter((p) => !p.done),
       complete = !left.length;
     if (openOnly && complete) return "";
     const newGroup = g !== lastGroup;
     lastGroup = g;
     return (
       (newGroup ? "<h4>" + groups[g] + "</h4>" : "") +
       `<label><input type="checkbox" data-index="${idx}" ${complete ? "checked" : ""}><span>${name}${mark(name)}${!complete && left.length !== parts.length ? " (Rest)" : ""}</span><b>${(complete ? parts : left).reduce((s, p) => s + p.q, 0)} ${unit}</b></label>`
     );
   })
   .join(
     "",
   )}${openOnly && done === total ? "<p>Alles abgehakt. Über «Alle» kannst du deine Einkäufe prüfen.</p>" : ""}<p>Vorrat prüfen · Rapsöl und Salz</p></div>${view ? "" : btn("tab:2", "Ganze Liste öffnen " + icon("next"), "", "primary")}`;
  document
    .querySelectorAll(".pills button")
    .forEach((el, i) =>
      el.setAttribute("aria-pressed", String(i - 1 === selected)),
    );
  addShoppingUI();
}
function choose(i, id) {
  slotSet(i, null, false, false);
  const next = plan.slice(),
    other = next.indexOf(id);
  if (other >= 0) next[other] = next[i];
  next[i] = id;
  const checks = state[week]?.checks || {};
  for (const k of Object.keys(checks))
    if (!/^\d-\d+-L:/.test(k) && next[+k[0]] !== plan[+k[0]]) delete checks[k];
  focusDate = week + i;
  state[week] = { plan: next, checks };
  save();
  modal.close();
  view = 0;
  render();
  const changed =
    calendarMode === "monthly"
      ? $('[data-a="calendarDay:' + (week + i) + '"]')
      : $('[data-a="show:' + i + '"]');
  changed?.scrollIntoView({ block: "nearest" });
}
modal.addEventListener("click", (event) => {
  if (event.target !== modal) return;
  const box = modal.getBoundingClientRect();
  if (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  )
    modal.close();
});
document.oninput = (e) => {
  if (e.target.closest(".filters")) results();
};
document.onchange = (e) => {
  if (e.target.id === "jump-date") {
    if (!e.target.value || !e.target.validity.valid) return;
    const day = e.target.valueAsNumber / DAY;
    focusCalendar(day);
    render();
    if (calendarMode === "weekly") jumpToMeal(day - week);
    return;
  }
  if (e.target.matches("[data-extra]")) {
    write("extra")[e.target.dataset.extra].done = e.target.checked;
    save("Einkauf");
    shopping();
    return;
  }
  if (!e.target.matches("[data-index]")) return;
  const box = e.target,
    scroll = $(".scroll").scrollTop,
    idx = box.dataset.index;
  const data = (state[week] ??= { plan, checks: {} });
  for (const p of rows[idx].parts) data.checks[p.key] = box.checked;
  save("Einkauf");
  shopping();
  $(".scroll").scrollTop = scroll;
  $('[data-index="' + idx + '"]')?.focus({ preventScroll: true });
};
document.onclick = (e) => {
  if (e.target.id === "jump-date" && e.target.showPicker) {
    try {
      e.target.showPicker();
      e.preventDefault();
    } catch {}
    return;
  }
  const b = e.target.closest("button");
  if (!b?.dataset.a) return;
  const [action, value] = b.dataset.a.split(":"),
    n = +value;
  if (extraAction(action, n) || moreActions(action, n)) return;
  switch (action) {
    case "github":
      return beginGitHub();
    case "retrySync":
      return reconcile();
    case "family":
      return familyMenu();
    case "create":
      return createFamily();
    case "pair":
      return issueCode();
    case "leave":
      return leaveFamily();
    case "close":
      return modal.close();
    case "show":
      focusDate = week + n;
      if (off(week + n)) return slotPanel(n);
      return detail(plan[n], n);
    case "detail":
      return detail(n, -1);
    case "assign":
      assigning = n;
      return show(
        "<h2>" +
          recipes[n].title +
          "</h2><p>" +
          range() +
          " · Tag auswählen</p>" +
          days
            .map((d, i) =>
              btn("put:" + i, d + " · " + recipes[plan[i]].title, "", "put"),
            )
            .join(""),
      );
    case "put":
      return choose(n, assigning);
    case "swap":
      lunchTarget = null;
      focusDate = week + n;
      target = n;
      show(
        "<h2>" +
          days[n] +
          " tauschen</h2>" +
          btn(
            "slot:" + n,
            icon("calendar") + " Mittag · Resten · Auswärts · Verschieben",
          ) +
          "<p>Ersetzt «" +
          recipes[plan[n]].title +
          "» in dieser Woche.</p>" +
          search(),
      );
      return results();
    case "choose":
      return choose(target, n);
    case "remaining":
      openOnly = !openOnly;
      shopping();
      if (view === 2) $("aside").scrollIntoView({ block: "start" });
      return;
    case "day":
      if (view === 2 && $("aside").getBoundingClientRect().top < 0)
        $("aside").scrollIntoView({ block: "start" });
      return selectDays(n);
    case "print":
      return window.print();
    case "list":
      modal.close();
      multi = false;
      selected = n;
      view = 2;
      break;
    case "tab":
      if (view === 0 && calendarMode === "daily" && n === 2) {
        multi = false;
        selected = focusDate - week;
      }
      view = n;
      break;
    case "daily":
    case "weekly":
    case "monthly":
      calendarMode = action;
      if (
        location.protocol.startsWith("http") &&
        !location.hash &&
        !location.search.includes("state=")
      )
        history.replaceState(null, "", calendarRoutes[action]);
      break;
    case "calendarDay":
      focusCalendar(n);
      render();
      if (off(n)) return slotPanel(n - week);
      return detail(plan[n - week], n - week);
    case "jump":
      focusDate = week + n;
      render();
      if (calendarMode === "daily") return;
      return jumpToMeal(n);
    case "today":
      focusDate = today;
      render();
      return jumpToMeal(today - week);
    case "prev":
    case "next": {
      const delta = action === "prev" ? -1 : 1;
      if (view === 0 && calendarMode === "monthly") moveMonth(delta);
      else
        focusCalendar(
          focusDate + (view === 0 && calendarMode === "daily" ? 1 : 7) * delta,
        );
      break;
    }
    case "now":
      focusCalendar(today);
      if (view === 0 && calendarMode === "weekly") {
        render();
        return jumpToMeal(today - week);
      }
      break;
    case "reset":
      if (!confirm("Diese Woche zurücksetzen und ihre Häkchen entfernen?"))
        return;
      delete state[week];
      save();
      break;
  }
  render();
  window.scrollTo(0, 0);
};
const requestedDate = new URLSearchParams(location.search).get("datum");
if (
  /^\d{4}-\d{2}-\d{2}$/.test(requestedDate) &&
  Number.isFinite(Date.parse(requestedDate))
)
  focusCalendar(Date.parse(requestedDate) / DAY);
modal.addEventListener("close", () => {
  lunchTarget = null;
});
initGestures();
render();
