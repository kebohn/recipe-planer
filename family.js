// Device-only presentation settings and shared, date-specific meal slots.
const statusTitles = { out: "Auswärts", away: "Abwesend", left: "Resten" };
const off = (day) => pref("slots")[day + "-d"];
const lunch = (day) => pref("slots")[day + "-l"];
const titleFor = (item, list = recipes) =>
  statusTitles[item] || list[item]?.title || "";
const portionCount = () =>
  Math.max(
    0.5,
    (pref("portions").adults ?? 4) +
      (pref("portions").kids ?? 0) * (pref("portions").share ?? 0.5),
  );
const portionLabel = () => number(portionCount()) + " Portionen";
const scaled = (r) => ({
  ...r,
  items: r.items.map((x) => ({
    ...x,
    q: Math.round(x.q * portionCount() * 25) / 100,
  })),
});
const activeMin = (r) =>
  r.active ||
  Math.max(
    5,
    Math.round(
      r.min * (/Ofen|backen|köcheln/i.test(r.steps.join(" ")) ? 0.48 : 0.73),
    ),
  );
const mealTime = (r) =>
  '<p class="prep">' +
  icon("time") +
  " ca. " +
  activeMin(r) +
  " Min. aktiv · " +
  r.min +
  " Min. gesamt</p>";
const slotNote = (day) =>
  lunch(day) == null
    ? ""
    : '<span class="lunch-note">Mittag · ' + titleFor(lunch(day)) + "</span>";
const dateISO = (day) => new Date(day * DAY).toISOString().slice(0, 10);
let lunchTarget = null,
  movingFrom = null,
  selectedPrice = null;
function clearChecks(i, midday = false) {
  const checks = state[week]?.checks || {};
  for (const k in checks)
    if (+k[0] === i && /^\d-\d+-L:/.test(k) === midday) delete checks[k];
}
function slotSet(i, val, midday = false, commit = true) {
  const k = week + i + (midday ? "-l" : "-d");
  if (val == null) delete write("slots")[k];
  else write("slots")[k] = val;
  clearChecks(i, midday);
  if (commit) {
    focusDate = week + i;
    save("Mahlzeit");
    modal.close();
    render();
  }
}
function slotPanel(i) {
  const day = week + i,
    l = lunch(day);
  show(
    "<h2>" +
      calendarLabel(day) +
      "</h2><h3>Mittagessen</h3>" +
      (typeof l === "number"
        ? btn("lunchView:" + i, titleFor(l), "", "primary")
        : "") +
      btn("lunch:" + i, l == null ? "+ Mittagessen" : "Mittagessen ändern") +
      (l != null ? btn("removeLunch:" + i, "Mittagessen entfernen") : "") +
      "<h3>Abendessen</h3>" +
      btn("swap:" + i, icon("swap") + " Gericht wechseln") +
      (off(day)
        ? btn("restoreMeal:" + i, "Zurück zu " + recipes[plan[i]].title)
        : "") +
      '<div class="duo">' +
      btn("left:" + i, "Resten") +
      btn("out:" + i, "Auswärts") +
      "</div>" +
      btn("away:" + i, "Ganzer Tag abwesend") +
      btn("move:" + i, "Mit einem anderen Tag tauschen") +
      btn("exportDay:" + i, icon("calendar") + " In Kalender übernehmen"),
  );
}
function swapDays(a, b) {
  if (a === b || ![a, b].every((i) => Number.isInteger(i) && i >= 0 && i < 7))
    return;
  const ids = plan.slice();
  [ids[a], ids[b]] = [ids[b], ids[a]];
  for (const read of [off, lunch]) {
    const x = read(week + a),
      y = read(week + b);
    slotSet(a, y, read === lunch, false);
    slotSet(b, x, read === lunch, false);
  }
  state[week] = { plan: ids, checks: state[week]?.checks || {} };
  focusDate = week + b;
  save("Tage getauscht");
  modal.close();
  render();
}
function familyOptions() {
  const p = pref("portions");
  const num = (key, label, value, max = 12, step = 1) =>
    input(
      key,
      label,
      value,
      'type="number" step="' + step + '" min="0" max="' + max + '" required',
    );
  const start = localStorage.tischStart || "weekly";
  show(
    '<h2>Familie & Planung</h2><form id="plannerOptions"><label>Start auf diesem Gerät<select name="start">' +
      [
        ["daily", "Heute"],
        ["weekly", "Woche"],
        ["monthly", "Monat"],
      ]
        .map(
          ([key, title]) =>
            '<option value="' +
            key +
            '" ' +
            (start === key ? "selected" : "") +
            ">" +
            title +
            "</option>",
        )
        .join("") +
      "</select></label>" +
      '<h3>Portionen</h3><div class="duo">' +
      num("adults", "Erwachsene", p.adults ?? 4) +
      num("kids", "Kinder", p.kids ?? 0) +
      "</div>" +
      num("share", "Portion pro Kind", p.share ?? 0.5, 2, 0.25) +
      "<p>Nach Appetit einstellen. Bruchteile bei Stückangaben nach Bedarf runden.</p>" +
      num(
        "budget",
        "Wochenbudget in CHF · 0 = offen",
        pref("budget").max || 0,
        99999,
        0.01,
      ) +
      '<h3>Maximale Kochzeit</h3><p>Minuten pro Abend, 0 bedeutet freie Wahl.</p><div class="limit-grid">' +
      days
        .map((d, i) =>
          num("limit" + i, d, pref("limits")[i] ?? (i < 5 ? 30 : 0), 240),
        )
        .join("") +
      "</div>" +
      "<h3>Ferien</h3><p>Optional bis zu 90 Tage inklusive markieren. Der bisherige Plan bleibt hinterlegt.</p>" +
      input("from", "Von", "", "type=date") +
      input("until", "Bis", "", "type=date") +
      '<label><select name="holiday"><option value="away">Abwesend</option><option value="reset">Abwesenheit aufheben</option></select></label>' +
      submit("Speichern") +
      "</form>",
  );
  $("#plannerOptions").onsubmit = (e) => {
    e.preventDefault();
    const f = e.target,
      v = (k) => Number(val(f, k));
    if (v("adults") + v("kids") * v("share") < 0.5)
      return alert("Mindestens eine halbe Portion wählen.");
    const a = f.elements.from.valueAsNumber / DAY,
      b = f.elements.until.valueAsNumber / DAY;
    if ((isFinite(a) || isFinite(b)) && !(b >= a && b - a < 90))
      return alert("Bitte beide Daten und maximal 90 Tage wählen.");
    for (let d = a; d <= b; d++) {
      const k = d + "-d";
      if (val(f, "holiday") === "away") write("slots")[k] = "away";
      else if (off(d) === "away") delete write("slots")[k];
    }
    localStorage.tischStart = val(f, "start");
    for (const k of ["adults", "kids", "share"]) write("portions")[k] = v(k);
    write("budget").max = v("budget");
    days.forEach((_, i) => (write("limits")[i] = v("limit" + i)));
    save("Familieneinstellungen");
    modal.close();
    render();
  };
}
function tips(r) {
  const swaps = [
    ["Broccoli", "Blumenkohl"],
    ["Spinat", "Krautstiel"],
    ["Kürbis", "Süsskartoffeln"],
    ["Zucchetti", "Rüebli"],
    ["Rüebli", "Pastinaken"],
    ["Erbsen", "Broccoli"],
    ["Tomaten", "Peperoni"],
    ["Champignons", "Zucchetti"],
    ["Lauch", "Fenchel"],
    ["Randen", "Rüebli"],
  ];
  const hint = swaps.find(([a]) => r.items.some((x) => x.name.includes(a)));
  return (
    '<details class="kitchen"><summary>Familientipps & Alternativen</summary><p><b>Kleinkinder</b> Harte Zutaten weich garen, runde Stücke zerkleinern und Kerne fein mahlen. Fisch sorgfältig entgräten.</p><p><b>Vorschulkinder</b> Gemüse und Beilagen separat anbieten und gemeinsam anrichten.</p>' +
    (hint
      ? "<p>" +
        hint[0] +
        " lässt sich durch " +
        hint[1] +
        " ersetzen. Garzeit anpassen.</p>"
      : "") +
    "<p>CH markiert die Schweizer Saison inklusive Lagerware. Bilder sind Serviervorschläge.</p></details>"
  );
}
function kidPanel(id) {
  const count = pref("kids")[id] || 0;
  return (
    '<details class="kitchen kids"><summary>Kinderbewertung · ' +
    (count ? count + " von 5" : "offen") +
    '</summary><div class="star-picker">' +
    starValues
      .map((n) => btn("kid:" + n, starIcon(n <= count), n + " von 5 Sternen"))
      .join("") +
    "</div>" +
    btn("kid:0", "Zurücksetzen") +
    "</details>"
  );
}
function quantityForm() {
  const choices = new Map();
  for (const r of allRecipes())
    for (const x of r.items) choices.set(priceKey(x.name, x.unit), x);
  const list = [...choices.values()].sort((a, b) =>
    a.name.localeCompare(b.name, "de"),
  );
  show(
    '<h2>Vorratsmengen</h2><p>Vom Wochenbedarf abgezogen, zuerst am frühesten Tag. Nach Verbrauch aktualisieren. Dauerhafte Vorräte haben Vorrang.</p><form id="amountForm"><label>Zutat<select name="ingredient">' +
      list
        .map(
          (x, i) =>
            '<option value="' +
            i +
            '">' +
            x.name +
            " (" +
            x.unit +
            ")</option>",
        )
        .join("") +
      "</select></label>" +
      input(
        "qty",
        "Vorhandene Menge",
        1,
        "type=number min=0.01 max=100000 step=any required",
      ) +
      submit("Menge setzen") +
      '</form><div id="amounts"></div>',
  );
  const pairs = Object.entries(pref("inventory"));
  $("#amounts").innerHTML = pairs
    .map(([k, x], i) =>
      btn(
        "dropQty:" + i,
        esc(x.name) + " · " + number(x.q) + " " + esc(x.unit) + " ×",
      ),
    )
    .join("");
  $("#amountForm").onsubmit = (e) => {
    e.preventDefault();
    const x = list[+val(e.target, "ingredient")],
      q = +val(e.target, "qty");
    if (x.name.length > 100) return alert("Name zu lang.");
    write("inventory")[priceKey(x.name, x.unit)] = {
      name: x.name,
      unit: x.unit,
      q,
    };
    save("Vorratsmenge");
    render();
    quantityForm();
  };
}
function needs(ids, visit) {
  const used = new Map();
  ids.forEach((id, i) => {
    const day = week + i;
    if (off(day) === "away") return;
    for (const [recipe, midday] of [
      [lunch(day), true],
      [off(day) ? null : id, false],
    ]) {
      if (typeof recipe !== "number" || !recipes[recipe]) continue;
      for (const { name, unit, q } of recipes[recipe].items) {
        if (stockMatch(name)) continue;
        const key = priceKey(name, unit);
        const remaining = Math.max(
          0,
          (pref("inventory")[key]?.q || 0) - (used.get(key) || 0),
        );
        used.set(key, (used.get(key) || 0) + q);
        const amount = +(q - Math.min(remaining, q)).toFixed(2);
        if (amount > 0) visit(name, unit, amount, i, recipe, midday);
      }
    }
  });
}
function estimate(ids) {
  const totals = new Map();
  needs(ids, (name, unit, q) => {
    const key = priceKey(name, unit);
    const x = totals.get(key) || { ...pack(name, unit), q: 0 };
    x.q += q;
    totals.set(key, x);
  });
  let cost = entries().reduce((s, [, x]) => s + x.price, 0),
    waste = 0;
  for (const x of totals.values()) {
    const count = Math.ceil(x.q / x.size);
    cost += count * x.cost;
    waste += (count - x.q / x.size) * x.cost;
  }
  return { cost, waste };
}
const limitFor = (i) => pref("limits")[i] ?? (i < 5 ? 30 : 0);
function nearMeals(a, b) {
  if (!a || !b) return false;
  return (
    starch(a) === starch(b) ||
    (a.variation &&
      b.variation &&
      (a.id % 10 === b.id % 10 ||
        Math.floor(a.id / 10) === Math.floor(b.id / 10)))
  );
}
function planPreview() {
  let best = null,
    low = Infinity;
  for (let k = 0; k < 8; k++) {
    const ids = suggest();
    if (!ids) break;
    const { cost, waste } = estimate(ids),
      max = pref("budget").max;
    const score =
      (max ? Math.max(0, cost - max) * 10 : 0) +
      waste * 0.4 +
      cost * 0.02 +
      ids.reduce(
        (v, id, i) =>
          v + (i && nearMeals(recipes[id], recipes[ids[i - 1]]) ? 5 : 0),
        0,
      );
    if (score < low) {
      best = ids;
      low = score;
    }
  }
  return best;
}
function priceHint(ids) {
  const max = pref("budget").max,
    price = estimate(ids).cost;
  return (
    '<p class="quote">Woche ≈ CHF ' +
    price.toFixed(2) +
    (max
      ? " / " + number(max) + (price > max ? " · über Budget" : " · im Budget")
      : "") +
    "</p>"
  );
}
function calendarExport(i = -1) {
  const events = [];
  plan.forEach((id, j) => {
    if (i >= 0 && i !== j) return;
    const day = week + j;
    if (off(day) === "away") return;
    for (const [slot, recipe] of [
      ["Mittag", lunch(day)],
      ["Abend", off(day) || id],
    ]) {
      if (recipe == null) continue;
      const start = dateISO(day).replaceAll("-", ""),
        end = dateISO(day + 1).replaceAll("-", "");
      const text = slot + " · " + titleFor(recipe),
        url = new URL("https://kebohn.github.io/recipe-planer/tag.html");
      url.searchParams.set("datum", dateISO(day));
      const g = new URLSearchParams({
        action: "TEMPLATE",
        text,
        dates: start + "/" + end,
        details: url.href,
      });
      events.push({
        start,
        end,
        text,
        url: url.href,
        link: "https://calendar.google.com/calendar/render?" + g,
        slot,
      });
    }
  });
  show(
    "<h2>Kalenderexport</h2><p>" +
      (i < 0 ? range() : calendarLabel(week + i)) +
      " · Einmalige Kopie. Änderungen in Tischzeit werden nicht nachgetragen.</p>" +
      (events.length
        ? btn(
            "download",
            "Apple / Google · .ics herunterladen",
            "",
            "primary",
          ) +
          "<h3>Einzeln in Google Kalender öffnen</h3>" +
          events
            .map(
              (x) =>
                '<a class="event-link" target="_blank" rel="noopener noreferrer" href="' +
                esc(x.link) +
                '">' +
                x.start.slice(-2) +
                ". " +
                x.text +
                icon("next") +
                "</a>",
            )
            .join("")
        : "Keine Mahlzeiten geplant."),
  );
  if (!events.length) return;
  const plain = (s) => {
    const t = document.createElement("textarea");
    t.innerHTML = s;
    return t.value
      .replace(/\\/g, "\\\\")
      .replace(/[,;]/g, (c) => "\\" + c)
      .replace(/[\r\n]+/g, "\\n");
  };
  $('[data-a="download"]').onclick = () => {
    const stamp =
      new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Tischzeit//Familie//DE",
      ...events.flatMap((x) => [
        "BEGIN:VEVENT",
        "UID:" + x.slot + x.start + "@kebohn.github.io",
        "DTSTAMP:" + stamp,
        "DTSTART;VALUE=DATE:" + x.start,
        "DTEND;VALUE=DATE:" + x.end,
        "SUMMARY:" + plain(x.text),
        "URL:" + x.url,
        "END:VEVENT",
      ]),
      "END:VCALENDAR",
      "",
    ];
    const body = lines
      .map((line) => line.match(/.{1,18}/gu)?.join("\r\n ") || "")
      .join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([body], { type: "text/calendar;charset=utf-8" }),
    );
    a.download = "Tischzeit-" + events[0].start + ".ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
}
async function usePasskey(reg) {
  if (!window.PublicKeyCredential || !window.SimpleWebAuthnBrowser)
    return alert(
      "Passkeys sind hier nicht verfügbar. Verwende GitHub oder einen Einmalcode.",
    );
  const name = reg
    ? prompt(
        "Name für deinen persönlichen Passkey im gemeinsamen Haushalt",
      )?.trim()
    : "";
  if (reg && !name) return;
  if (reg && !/^[\p{L}\p{N} ._-]{1,36}$/u.test(name))
    return alert("Bitte einen Namen mit maximal 36 Zeichen wählen.");
  const key = reg ? familyKey : deviceKey(),
    data = { action: "passkey", step: reg ? "register" : "login", name };
  try {
    const { options } = await request(data, key);
    const response = await (
      reg
        ? SimpleWebAuthnBrowser.startRegistration
        : SimpleWebAuthnBrowser.startAuthentication
    )({ optionsJSON: options });
    const answer = await request(
      { ...data, challenge: options.challenge, response },
      key,
    );
    if (reg && answer.ok) {
      familyMenu();
      return alert("Passkey für " + name + " gespeichert.");
    }
    if (!/^[0-9a-f]{64}$/.test(answer.deviceKey)) throw Error();
    localStorage.tischzeitFamily = answer.deviceKey;
    location.reload();
  } catch {
    alert(
      "Passkey nicht verfügbar oder abgebrochen. Alternativ GitHub oder Gerätecode verwenden.",
    );
  }
}
async function getOffers(index) {
  const box = $("#offers"),
    code = $("#barcode").value.trim();
  if (!/^\d{8,14}$/.test(code))
    return (box.textContent = "Barcode mit 8 bis 14 Ziffern eintragen.");
  box.textContent = "Suche …";
  try {
    const { offers } = await request({ action: "barcode", code }, deviceKey());
    box.textContent = "";
    if (!offers.length)
      return (box.textContent =
        "Keine Meldung für Coop oder Migros verfügbar.");
    for (const x of offers) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "put";
      const description = [x.store, x.place, x.date]
        .filter(Boolean)
        .join(" · ");
      b.textContent = [
        description,
        x.name,
        (x.q || "") + " " + (x.unit || ""),
        "CHF " + x.price,
      ].join(" · ");
      b.onclick = () => {
        const f = $("#pricing"),
          unit = String(x.unit).toLowerCase(),
          target = rows[index].unit;
        const factor =
          unit === target
            ? 1
            : unit === "kg" && target === "g"
              ? 1000
              : unit === "l" && target === "ml"
                ? 1000
                : 0;
        if (factor && x.q > 0) f.elements.size.value = x.q * factor;
        f.elements.cost.value = x.price;
        selectedPrice = cleanText(description).slice(0, 140);
        box.textContent = "Packungsgrösse und Preis prüfen, dann speichern.";
      };
      box.append(b);
    }
  } catch {
    box.textContent = "Preisdienst nicht erreichbar.";
  }
}
function extraAction(action, n) {
  switch (action) {
    case "enlarge":
      show(
        "<h2>" +
          recipes[n].title +
          '</h2><div class="enlarged">' +
          photo(n) +
          "</div>",
      );
      break;
    case "nextWeek":
      focusCalendar(monday + 7);
      view = 0;
      calendarMode = "weekly";
      render();
      generateWeek();
      break;
    case "options":
      familyOptions();
      break;
    case "slot":
      slotPanel(n);
      break;
    case "lunch":
      lunchTarget = n;
      target = -1;
      show("<h2>Mittag · " + days[n] + "</h2>" + search());
      results();
      break;
    case "lunchPick":
      slotSet(lunchTarget, n, true);
      lunchTarget = null;
      break;
    case "lunchView":
      detail(lunch(week + n), -1);
      break;
    case "removeLunch":
      slotSet(n, null, true);
      break;
    case "restoreMeal":
      slotSet(n, null);
      break;
    case "out":
    case "away":
    case "left":
      slotSet(n, action);
      break;
    case "move":
      movingFrom = n;
      show(
        "<h2>Tag tauschen</h2>" +
          days
            .map((d, i) =>
              i === n
                ? ""
                : btn(
                    "moveTo:" + i,
                    d + " · " + titleFor(off(week + i) || plan[i]),
                    "",
                    "put",
                  ),
            )
            .join(""),
      );
      break;
    case "moveTo":
      swapDays(movingFrom, n);
      break;
    case "exportDay":
      calendarExport(n);
      break;
    case "export":
      calendarExport();
      break;
    case "qty":
      quantityForm();
      break;
    case "dropQty":
      delete write("inventory")[Object.keys(pref("inventory"))[n]];
      save("Vorratsmenge");
      render();
      quantityForm();
      break;
    case "offers":
      getOffers(n);
      break;
    case "kid":
      write("kids")[currentRecipe] = n;
      save("Kinderbewertung");
      modal.querySelector(".kitchen.kids")?.remove();
      modal
        .querySelector(".rating")
        .insertAdjacentHTML("afterend", kidPanel(currentRecipe));
      modal.querySelector(".kitchen.kids").open = true;
      break;
    case "registerKey":
      usePasskey(true);
      break;
    case "loginKey":
      usePasskey(false);
      break;
    default:
      return false;
  }
  return true;
}
function dayActions(i) {
  return (
    '<div class="slot-line">' +
    (lunch(week + i) != null && off(week + i) !== "away"
      ? btn("slot:" + i, slotNote(week + i))
      : "") +
    btn("slot:" + i, icon("calendar") + " Mahlzeiten") +
    "</div>"
  );
}
function initGestures() {
  let drag = null,
    hold,
    suppress = 0;
  const clear = () => {
    clearTimeout(hold);
    drag = null;
    document
      .querySelectorAll(".lifting,.landing")
      .forEach((x) => x.classList.remove("lifting", "landing"));
  };
  const hit = (x, y) =>
    document.elementFromPoint(x, y)?.closest("article[data-index-day]");
  document.addEventListener("pointerdown", (e) => {
    clear();
    if (
      view !== 0 ||
      modal.open ||
      !e.isPrimary ||
      e.button !== 0 ||
      !e.target.closest("main") ||
      e.target.closest("input,select,textarea,details,.swap")
    )
      return;
    const card = e.target.closest("article[data-index-day]");
    if (!card && e.pointerType === "mouse") return;
    drag = { x: e.clientX, y: e.clientY, card, id: e.pointerId };
    if (card)
      hold = setTimeout(() => {
        if (drag) {
          drag.active = true;
          card.classList.add("lifting");
        }
      }, 450);
  });
  document.addEventListener("pointermove", (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 10) {
      clearTimeout(hold);
      if (drag.card && (e.pointerType === "mouse" || drag.active)) {
        drag.active = true;
        drag.card.classList.add("lifting");
        document.querySelector(".landing")?.classList.remove("landing");
        hit(e.clientX, e.clientY)?.classList.add("landing");
      }
    }
  });
  document.addEventListener(
    "touchmove",
    (e) => {
      if (drag?.active && e.cancelable) e.preventDefault();
    },
    { passive: false },
  );
  document.addEventListener("pointercancel", clear);
  document.addEventListener("pointerup", (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const { card, x, y, active } = drag,
      dx = e.clientX - x,
      dy = e.clientY - y,
      end = hit(e.clientX, e.clientY);
    clear();
    if (active) {
      suppress = Date.now() + 380;
      const i = +card.dataset.indexDay;
      if (end && end !== card) swapDays(i, +end.dataset.indexDay);
      else slotPanel(i);
    } else if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.7) {
      suppress = Date.now() + 380;
      document
        .querySelector('.dates [data-a="' + (dx < 0 ? "next" : "prev") + '"]')
        ?.click();
    }
  });
  document.addEventListener(
    "click",
    (e) => {
      if (e.isTrusted && Date.now() < suppress) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true,
  );
  document.addEventListener("contextmenu", (e) => {
    if (e.target.closest("[data-index-day]")) e.preventDefault();
  });
}
