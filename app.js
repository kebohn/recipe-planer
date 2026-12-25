const $ = (s) => document.querySelector(s);
const paths = {
  calendar:
    "M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18M8 15h1m5 0h1",
  book: "M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15",
  bag: "M3 9h18l-2 12H5zM8 10V7a4 4 0 0 1 8 0v3",
  people:
    "M15 20v-1a6 5 0 0 0-12 0v1M9 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 1 0 0 7 M16 4q6 3 0 6m1 4q5 1 4 6",
  swap: "M3 8h17l-4-4M21 16H4l4 4",
  time: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2",
  prev: "M15 6l-6 6 6 6",
  next: "M9 6l6 6-6 6",
  close: "M6 6l12 12M6 18L18 6",
  print: "M6 8V3h12v5M6 17H2V9h20v8h-4M6 14h12v7H6z",
};
const icon = (k) =>
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
  paths[k] +
  '"/></svg>';
const btn = (action, body, label = "", cls = "") =>
  `<button data-a="${action}" class="${cls}" ${label ? 'aria-label="' + label + '" title="' + label + '"' : ""}>${body}</button>`;
const days =
  "Montag Dienstag Mittwoch Donnerstag Freitag Samstag Sonntag".split(" ");
const tabs = ["Wochenplan", "Rezepte", "Einkaufsliste"];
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
function save() {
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
  const n = id % 8;
  return `<span class="photo" style="background-image:url(food${Math.floor(id / 8)}.webp);background-position:${(n % 3) * 50}% ${Math.floor(n / 3) * 50}%"></span>`;
};
const meta = (r) =>
  `<small>${icon("time")}${r.min} Min. <i class="${r.type}">${r.type}</i></small>`;
function render() {
  monthCH = date(3).getUTCMonth() + 1;
  recipes = seasonalRecipes(monthCH);
  cycle = ((((week - Date.UTC(2026, 11, 21) / DAY) / 7) % 5) + 5) % 5;
  base = days.map((_, i) => 8 * cycle + i);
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
  $(".family").innerHTML = icon("people") + "4 Personen";
  const controls =
    btn("prev", icon("prev"), "Vorherige Woche") +
    "<b>" +
    range() +
    "</b>" +
    btn("next", icon("next"), "Nächste Woche") +
    (week !== monday ? btn("now", "Heute") : "");
  $("main").innerHTML =
    view === 1
      ? `<h1>Rezepte</h1>${seasonInfo(recipes.map((r) => r.id))}${search()}`
      : `<div class="heading"><div><div class="eyebrow">Woche ${cycle + 1} von 5 <span class="dots">${[0, 1, 2, 3, 4].map((i) => '<em class="' + (i === cycle ? "active" : "") + '"></em>').join("")}</span></div><h1>${tabs[view]}</h1></div><div class="dates">${controls}</div></div>
 ${seasonInfo(plan)}<div class="${view ? "full" : "layout"}">${view ? "" : "<section>" + plan.map(row).join("") + (plan.some((x, i) => x !== base[i]) ? btn("reset", "Standardwoche wiederherstellen") : "") + "</section>"}<aside></aside></div>`;
  if (view === 1) {
    target = -1;
    results();
  } else shopping();
}
function row(id, i) {
  const r = recipes[id],
    active = week + i === today;
  return `<article class="${active ? "today" : ""}">${btn("show:" + i, `<span class="day">${days[i]}<span>${active ? "Heute" : fmt(i, "short")}</span></span>${photo(id)}<span class="info">${r.title}${meta(r)}</span>`, "", "meal")}${btn("swap:" + i, icon("swap"), "Rezept tauschen für " + days[i], "swap")}</article>`;
}
function search() {
  return '<div class="filters"><input type="search" placeholder="Rezept oder Zutat suchen" aria-label="Rezept oder Zutat"><select aria-label="Kategorie"><option>Alle</option><option>Vegetarisch</option><option>Fisch</option><option>Fleisch</option><option>Bis 20 Min.</option></select></div><div class="results"></div>';
}
function results() {
  const root = modal.open ? modal : $("main");
  const q = root.querySelector("input").value.trim().toLowerCase(),
    f = root.querySelector("select").value;
  root.querySelector(".results").innerHTML =
    recipes
      .filter(
        (r) =>
          r.id !== plan[target] &&
          (f === "Alle" ||
            f === r.type ||
            (f === "Bis 20 Min." && r.min <= 20)) &&
          [r.title, ...r.items.map((x) => x.name)]
            .join(" ")
            .toLowerCase()
            .includes(q),
      )
      .map((r) => {
        const other = plan.indexOf(r.id);
        return btn(
          (target < 0 ? "detail:" : "choose:") + r.id,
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
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function detail(id, i) {
  const r = recipes[id];
  show(
    photo(id) +
      "<h2>" +
      r.title +
      "</h2>" +
      meta(r) +
      "<p>CH · In der Schweiz im " +
      monthName(monthCH) +
      " saisonal erhältlich. Das Foto zeigt das Grundrezept.</p>" +
      "<h3>Zutaten für 4 Personen</h3>" +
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
      "<p>Aus dem Vorrat nach Bedarf Rapsöl, wenig Salz und Wasser. Bei Konserven gilt das Abtropfgewicht.</p><h3>Zubereitung</h3><ol>" +
      r.steps.map((s) => "<li>" + s + "</li>").join("") +
      "</ol><p>Für kleine Kinder weich garen, passend klein schneiden und runde Hülsenfrüchte zerdrücken. Am Tisch individuell nachwürzen.</p>" +
      (i >= 0
        ? btn(
            "list:" + i,
            icon("bag") + "Einkauf für " + days[i],
            "",
            "primary",
          ) + btn("swap:" + i, icon("swap") + "Tauschen")
        : btn("assign:" + id, "In Wochenplan aufnehmen", "", "primary")),
  );
}
const groups = [
  "Gemüse & Kräuter",
  "Kühlregal & Eier",
  "Fleisch & Fisch",
  "Vorrat & Backwaren",
];
function group(n) {
  if (available(n, monthCH)) return 0;
  if (/Poulet|Rind|filet/.test(n)) return 2;
  if (
    /Käse|käse|Milch|Rahm|rahm|Ricotta|Mozzarella|Feta|Eier$|Joghurt|joghurt|Tofu|Hummus|frisch|Gnocchi/.test(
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
let rows = [];
function shopping() {
  const items = new Map(),
    checks = state[week]?.checks || {};
  plan.forEach((id, i) => {
    if (selected !== -1 && selected !== i) return;
    recipes[id].items.forEach(({ name, q, unit }) => {
      if (!items.has(name))
        items.set(name, { name, unit, parts: [], g: group(name) });
      const key = i + "-" + id + "-" + name;
      items.get(name).parts.push({ q, key, done: !!checks[key], i });
    });
  });
  rows = [...items.values()].sort(
    (a, b) => a.g - b.g || a.name.localeCompare(b.name, "de"),
  );
  const done = rows.filter((x) => x.parts.every((p) => p.done)).length;
  $("aside").innerHTML =
    `<div class="shophead"><h2>${icon("bag")} Einkaufsliste</h2>${btn("print", icon("print"), "Liste drucken")}</div>
 <div class="pills">${["Woche", ...days.map((d) => d.slice(0, 2))].map((s, i) => btn("day:" + (i - 1), s, "", i - 1 === selected ? "on" : "")).join("")}</div>
 <div class="summary">${selected < 0 ? "Ganze Woche" : days[selected] + " · " + recipes[plan[selected]].title}</div>
 <div class="progress"><progress value="${done}" max="${rows.length}"></progress>${done} / ${rows.length}</div><div class="scroll">${rows
   .map(({ name, unit, parts, g }, idx) => {
     const left = parts.filter((p) => !p.done),
       complete = !left.length;
     return (
       (rows[idx - 1]?.g !== g ? "<h4>" + groups[g] + "</h4>" : "") +
       `<label><input type="checkbox" data-index="${idx}" ${complete ? "checked" : ""}><span>${name}${mark(name)}${!complete && left.length !== parts.length ? " (Rest)" : ""}</span><b>${(complete ? parts : left).reduce((s, p) => s + p.q, 0)} ${unit}</b></label>`
     );
   })
   .join(
     "",
   )}<p>Vorrat prüfen · Rapsöl und Salz</p></div>${view ? "" : btn("tab:2", "Ganze Liste öffnen " + icon("next"), "", "primary")}`;
}
function choose(i, id) {
  const next = plan.slice(),
    other = next.indexOf(id);
  if (other >= 0) next[other] = next[i];
  next[i] = id;
  const checks = state[week]?.checks || {};
  for (const k of Object.keys(checks))
    if (next[+k[0]] !== plan[+k[0]]) delete checks[k];
  state[week] = { plan: next, checks };
  save();
  modal.close();
  view = 0;
  render();
}
document.oninput = (e) => {
  if (e.target.closest(".filters")) results();
};
document.onchange = (e) => {
  if (!e.target.matches("[data-index]")) return;
  const box = e.target,
    scroll = $(".scroll").scrollTop,
    idx = box.dataset.index;
  const data = (state[week] ??= { plan, checks: {} });
  for (const p of rows[idx].parts) data.checks[p.key] = box.checked;
  save();
  shopping();
  $(".scroll").scrollTop = scroll;
  $('[data-index="' + idx + '"]').focus({ preventScroll: true });
};
document.onclick = (e) => {
  const b = e.target.closest("button");
  if (!b?.dataset.a) return;
  const [action, value] = b.dataset.a.split(":"),
    n = +value;
  switch (action) {
    case "github":
      return beginGitHub();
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
      target = n;
      show(
        "<h2>" +
          days[n] +
          " tauschen</h2><p>Ersetzt «" +
          recipes[plan[n]].title +
          "» in dieser Woche.</p>" +
          search(),
      );
      return results();
    case "choose":
      return choose(target, n);
    case "day":
      selected = n;
      return shopping();
    case "print":
      return window.print();
    case "list":
      modal.close();
      selected = n;
      view = 2;
      break;
    case "tab":
      view = n;
      break;
    case "prev":
      week -= 7;
      break;
    case "next":
      week += 7;
      break;
    case "now":
      week = monday;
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
render();
