// Swissmilk Saisonkalender 2025, including stored Swiss produce.
// Months are inclusive. A reversed range wraps across New Year.
const windowsCH = {
  Rüebli: [1, 12],
  Kartoffeln: [1, 12],
  Zwiebel: [1, 12],
  Lauch: [1, 12],
  "Randen (gekocht)": [1, 12],
  "Äpfel (Gala)": [8, 6],
  "Kürbis (gewürfelt)": [8, 2],
  Pastinaken: [7, 3],
  Kohlrabi: [4, 11],
  Broccoli: [5, 11],
  Blumenkohl: [5, 11],
  Fenchel: [5, 11],
  Blattspinat: [3, 11],
  "Grüne Spargeln": [4, 6],
  Gurke: [4, 9],
  Tomaten: [4, 11],
  Zucchetti: [5, 10],
  Peperoni: [6, 10],
  Spitzkohl: [6, 2],
};
function available(name, m) {
  const w = windowsCH[name];
  if (!w) return false;
  const [a, b] = w;
  return a <= b ? m >= a && m <= b : m >= a || m <= b;
}
let recipes = baseRecipes,
  monthCH;
const monthName = (m) =>
  new Date(Date.UTC(2026, m - 1, 15)).toLocaleString("de-CH", {
    month: "long",
    timeZone: "UTC",
  });
const mark = (name) =>
  available(name, monthCH)
    ? '<span class="swiss" title="In der Schweiz saisonal erhältlich" aria-label="Schweizer Saison">CH</span>'
    : "";
function seasonalRecipes(m) {
  const spring = m >= 4 && m <= 6,
    pumpkin = available("Kürbis (gewürfelt)", m);
  const dishes = structuredClone(baseRecipes);
  function change(id, from, to, title, steps = {}, amount) {
    const r = dishes[id],
      item = r.items.find((x) => x.name === from);
    if (!item) throw Error(from + " fehlt in " + id);
    item.name = to;
    if (amount) item.q = amount;
    if (title) r.title = title;
    Object.assign(r.steps, steps);
  }
  const beet = "Randen (gekocht)",
    apple = "Äpfel (Gala)",
    squash = "Kürbis (gewürfelt)",
    asparagus = "Grüne Spargeln";
  if (!available("Broccoli", m)) {
    const veg = m === 4 ? "Kohlrabi" : m === 3 ? "Pastinaken" : squash;
    const root = veg === squash ? "Kürbis" : veg;
    change(1, "Broccoli", veg, "Poulet mit " + root + " und Reis", {
      0:
        "Reis nach Packung garen. " +
        root +
        " in kleine Würfel und Rüebli in dünne Scheiben schneiden.",
    });
    change(13, "Broccoli", "Lauch", "Udon mit Lauch und Tofu", {
      1: "Lauch längs aufschneiden, waschen und in feine Streifen schneiden. Mit dünnen Rüeblistreifen und 100 ml Wasser zugedeckt 7 Minuten dünsten.",
    });
    change(15, "Broccoli", veg, "Penne mit " + root + " und weissen Bohnen", {
      0:
        "Penne nach Packung kochen. " +
        root +
        " in 1 cm kleinen Würfeln die letzten 9 Minuten mitgaren.",
      2: "Penne und Gemüse abgiessen und mit der Bohnencreme erhitzen.",
    });
    change(21, "Blumenkohl", veg, "Kichererbsen-Curry mit " + root, {
      0:
        "Reis nach Packung kochen. " +
        root +
        " klein würfeln und Rüebli fein schneiden.",
    });
    change(26, "Blumenkohl", veg, root + "-Makkaroni", {
      0: root + " klein würfeln, 12 Minuten weich kochen und abgiessen.",
      2:
        root +
        " mit Milch pürieren, Käse darin schmelzen und mit den Erbsen-Makkaroni mischen.",
    });
    change(
      32,
      "Broccoli",
      "Lauch",
      "Lauch-Kartoffel-Pfanne",
      {
        0: "Kartoffeln klein würfeln und 12 Minuten kochen. Lauch gut waschen und in feinen Ringen die letzten 6 Minuten mitgaren.",
      },
      350,
    );
  }
  if (!available("Blattspinat", m)) {
    change(6, "Blattspinat", "Champignons", "Pilzgnocchi mit Ricotta");
    dishes[6].min = 20;
    for (const id of [2, 19, 22, 24]) {
      const r = dishes[id];
      change(id, "Blattspinat", "Lauch", r.title.replace("Spinat", "Lauch"));
      r.min = Math.min(30, r.min + 5);
      r.steps = r.steps.map((s) =>
        s
          .replace("Spinat", "Fein geschnittenen Lauch")
          .replace("zusammenfallen lassen", "6 Minuten weich dünsten")
          .replace(
            "Fein geschnittenen Lauch in einer Pfanne dünsten",
            "Fein geschnittenen Lauch in einer Pfanne 6 Minuten weich dünsten",
          )
          .replace("Mit Spinat", "Mit Lauch"),
      );
    }
  }
  if (!available("Tomaten", m)) {
    change(2, "Tomaten", beet, null, {
      2: "Eier mit Käse verquirlen und darübergiessen. Zugedeckt 12–15 Minuten vollständig stocken lassen. Mit fein geschnittenen gekochten Randen servieren.",
    });
    change(4, "Tomaten", apple, "Quesadillas mit Apfel-Joghurt", {
      2: "In Dreiecke schneiden. Äpfel fein raffeln und mit Joghurt als Dip dazu reichen.",
    });
    change(6, "Tomaten", "Passata", null, {
      1:
        "Passata in einer Pfanne erwärmen. " +
        (m === 3
          ? "Spinat darin zusammenfallen lassen."
          : "Champignons in dünnen Scheiben darin 8 Minuten garen."),
    });
    change(8, "Tomaten", "Champignons", "Pita-Pizza mit Pilzen", {
      1: "Pitas mit Passata bestreichen. Mit geraffeltem Gemüse, fein geschnittenen Champignons, Mozzarella und Oregano belegen.",
    });
    change(24, "Tomaten", beet, null, {
      2: "Mit der Gemüsecreme füllen, aufrollen und mit gewürfelten gekochten Randen servieren.",
    });
    change(30, "Tomaten", "Lauch", "Gnocchi mit Lauch und Mozzarella", {
      0: "Gnocchi nach Packung garen. Lauch waschen und in feine Ringe schneiden.",
      1: "Lauch kurz in Öl andünsten. Oregano und Passata dazugeben und 7 Minuten köcheln.",
    });
    change(38, "Tomaten", beet, null, {
      1: "Äpfel fein raffeln und gekochte Randen klein würfeln. Pitas erwärmen und aufschneiden.",
    });
  }
  if (!available("Gurke", m)) {
    change(14, "Gurke", beet, "Kartoffelsalat mit Ei und Randen", {
      2: "Gekochte Randen würfeln. Joghurt mit Zitronensaft und gehacktem Schnittlauch mischen. Alles lauwarm vermengen.",
    });
    change(17, "Gurke", apple, null, {
      2: "Tortillas erwärmen, mit Joghurt bestreichen und mit fein geraffeltem Apfel und Pouletgemüse einrollen.",
    });
    change(
      35,
      "Gurke",
      apple,
      "Lachs mit Apfel-Kartoffel-Salat",
      {
        1: "Entgräteten Lachs in kleinen Stücken in Öl vollständig durchbraten. Äpfel fein raffeln.",
        2: "Joghurt mit gehacktem Dill und Zitronensaft mischen. Kartoffeln abgiessen, mit Apfel und Dressing vermengen und Lachs darauf anrichten.",
      },
      250,
    );
    change(
      38,
      "Gurke",
      apple,
      null,
      available("Tomaten", m)
        ? {
            1: "Äpfel raffeln und Tomaten fein würfeln. Pitas erwärmen und aufschneiden.",
          }
        : {},
    );
  }
  if (!available("Zucchetti", m)) {
    const veg = m === 4 ? "Kohlrabi" : "Pastinaken";
    change(3, "Zucchetti", veg, null, {
      1:
        veg +
        " fein raffeln und in Öl andünsten. Entgräteten Lachs würfeln und 7–9 Minuten mitbraten, bis der Fisch durch ist.",
    });
    change(8, "Zucchetti", "Rüebli", "Pita-Pizza mit Gemüse", {
      0: "Ofen auf 220 °C Ober- und Unterhitze vorheizen. Rüebli fein raffeln.",
      ...(available("Tomaten", m)
        ? {
            1: "Pitas mit Passata bestreichen. Mit Rüebli, dünnen Tomatenscheiben, Mozzarella und Oregano belegen.",
          }
        : {}),
    });
    change(9, "Zucchetti", veg, "Poulet-Spaghetti mit " + veg, {
      1:
        "Poulet in feinen Streifen in Öl durchbraten. " +
        veg +
        " fein raffeln und 6 Minuten mitdünsten.",
    });
    change(20, "Zucchetti", "Kartoffeln", "Kartoffel-Rüebli-Tätschli", {
      0: "Kartoffeln und Rüebli sehr fein raffeln und gut ausdrücken.",
      2: "Flach drücken und in zwei geölten Pfannen je Seite 6–7 Minuten vollständig durchbraten. Mit Schnittlauchjoghurt servieren.",
    });
    change(25, "Zucchetti", veg, null);
    change(29, "Zucchetti", veg, veg + "-Suppe mit Croûtons", {
      0:
        "Kartoffeln und " +
        veg +
        " klein würfeln. Mit Bouillon in 700 ml Wasser 15 Minuten weich kochen.",
    });
    change(34, "Zucchetti", "Lauch", null, {
      0: "Rüebli klein würfeln und Lauch in schmale Ringe schneiden. In Öl andünsten.",
    });
    change(37, "Zucchetti", veg, null);
  }
  if (!available("Peperoni", m)) {
    for (const id of [11, 17, 18, 23, 25, 36]) {
      const r = dishes[id],
        veg =
          id === 11 || id === 23
            ? "Lauch"
            : id === 36 && pumpkin
              ? "Kürbis"
              : "Rüebli";
      change(
        id,
        "Peperoni",
        veg === "Kürbis" ? squash : veg,
        r.title.replace("Peperoni", veg),
      );
      r.steps = r.steps.map((s) =>
        s
          .replaceAll("Peperoni", veg)
          .replace("schmale Streifen", "sehr feine Streifen")
          .replace(
            "klein würfeln und in Öl 6 Minuten dünsten",
            "fein raffeln und in Öl 7 Minuten dünsten",
          ),
      );
      if (veg === "Kürbis")
        r.steps[1] =
          "Kürbis in kleinen Würfeln mit etwas Wasser 10 Minuten weich dünsten. Passata und abgespülte Bohnen 5 Minuten mitköcheln.";
    }
  }
  if (m >= 9 && m <= 11) {
    change(10, "Süsskartoffeln", squash, "Kürbis-Linsen-Suppe", {
      0: "Rüebli schälen, klein würfeln und mit Kürbis und Curry in Öl andünsten.",
    });
  }
  if (!pumpkin) {
    const veg = spring ? asparagus : m === 7 ? "Zucchetti" : "Pastinaken";
    change(16, squash, veg, (spring ? "Spargel" : veg) + "-Couscous mit Feta", {
      0: spring
        ? "Holzige Enden entfernen. Grüne Spargeln in kurzen Stücken mit wenig Wasser und Öl 7–9 Minuten weich dünsten."
        : veg +
          " klein würfeln und mit Öl und etwas Wasser 10 Minuten weich dünsten.",
      1: "Couscous nach Packung quellen lassen. Abgespülte Kichererbsen mit dem Gemüse erwärmen.",
    });
  }
  if (spring)
    change(12, "Zucchetti", asparagus, "Spargelrisotto mit Erbsen", {
      1: "Holzige Enden der Spargeln entfernen und Stangen klein schneiden. Reis unter Rühren nach und nach mit Bouillon aufgiessen. Nach 12 Minuten Erbsen und Spargelstücke zugeben.",
    });
  else if (m >= 9 && m <= 11)
    change(12, "Zucchetti", squash, "Kürbisrisotto mit Erbsen", {
      1: "Kürbis fein würfeln und mit dem Reis anschwitzen. Unter Rühren nach und nach Bouillon zugeben. Nach 12 Minuten Erbsen einrühren.",
    });
  else if (!available("Zucchetti", m))
    change(12, "Zucchetti", "Lauch", "Lauchrisotto mit Erbsen", {
      1: "Lauch in feinen Ringen zum Reis geben. Bouillon nach und nach unter Rühren zugiessen. Nach 12 Minuten Erbsen einrühren.",
    });
  if (!available("Spitzkohl", m))
    change(
      27,
      "Rotkohl",
      m === 3 ? "Pastinaken" : "Kohlrabi",
      "Fisch-Tacos mit Gemüse",
      {
        0: "Beide Gemüsesorten schälen, fein raffeln und in Öl mit wenig Wasser 8 Minuten weich dünsten.",
      },
    );
  else
    change(27, "Rotkohl", "Spitzkohl", "Fisch-Tacos mit Spitzkohl", {
      0: "Spitzkohl sehr fein hobeln, Rüebli raffeln. Beides in Öl mit etwas Wasser 8 Minuten weich dünsten.",
    });

  // Warm-weather alternatives for recurring family favourites.
  if (m >= 6 && m <= 8) {
    change(5, "Rüebli", "Gurke", "Sommer-Couscous mit Gurke und Kichererbsen", {
      1: "Gurke fein würfeln. Kichererbsen abspülen, leicht zerdrücken und mit der Gurke zum lauwarmen Couscous geben.",
      2: "Joghurt mit Zitronensaft verrühren und als Dressing unterheben.",
    });
    change(10, "Süsskartoffeln", "Tomaten", "Tomaten-Linsen-Suppe", {
      0: "Rüebli fein raffeln und mit Curry in Öl andünsten. Tomaten klein schneiden und zugeben.",
      1: "Gewaschene Linsen und 600 ml Wasser zugeben und 20 Minuten weich kochen.",
    });
    change(33, "Erbsen (TK)", "Tomaten", "Poulet-Orzo mit Sommertomaten", {
      1: "Rüebli raffeln und mit Orzo und 650 ml Wasser aufkochen. Nach Packungszeit unter Rühren garen. Die letzten 5 Minuten fein gewürfelte Tomaten zugeben.",
    });
  }
  if (!available("Kürbis (gewürfelt)", m)) {
    change(41, squash, "Kürbis (TK, gewürfelt)", null, {
      0: "Zwiebel hacken, Kartoffeln und Rüebli schälen und in kleine Würfel schneiden. Die Zwiebel in Rapsöl glasig dünsten. Kartoffeln und Rüebli 2 Minuten mitdünsten und tiefgekühlten Kürbis zugeben.",
    });
  }
  if (!available("Blattspinat", m)) {
    change(42, "Blattspinat", "Blattspinat (TK)", null, {
      0: "Ofen auf 200 °C Ober- und Unterhitze vorheizen. Zwiebel fein hacken und in Öl andünsten. Tiefgekühlten Spinat dazugeben und nach Packungsangabe vollständig erhitzen. Abtropfen lassen und gut ausdrücken.",
    });
    dishes[42].min = 55;
  }
  return dishes;
}

function seasonInfo(ids) {
  const options = [
    ...new Set(ids.flatMap((i) => recipes[i].items.map((x) => x.name))),
  ].filter((n) => available(n, monthCH));
  const names = options
    .sort(
      (a, b) =>
        windowsCH[a][1] - windowsCH[a][0] - (windowsCH[b][1] - windowsCH[b][0]),
    )
    .slice(0, 4)
    .map((n) => n.split(" (")[0]);
  return `<details class="season"><summary>${icon("leaf")}<span>Schweizer Saison im ${monthName(monthCH)}</span>${icon("down")}</summary><p><b>${names.join(", ")}</b></p><p>CH markiert Zutaten, die in diesem Monat in der Schweiz Saison haben, einschliesslich Lagerware. Achte beim Einkauf zusätzlich auf die Herkunft aus deiner Region. Für die ganze Woche zählt der Donnerstag. Die Fotos zeigen die Grundrezepte.</p><a href="https://api.swissmilk.ch/wp-content/uploads/2025/03/DE_SM_Saisonkalender2025_Final.pdf" target="_blank" rel="noopener noreferrer">Saisonkalender von Swissmilk (PDF)</a></details>`;
}
