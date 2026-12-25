// Existing family links still work. New devices use one-time pairing codes.
const endpoint = "https://tischzeit-sync-kb.awareforge34.chatgpt.site/plan";
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let familyKey = "",
  revision = 0,
  baseline = {},
  busy = false,
  dirty = false,
  creating = false;
try {
  familyKey = localStorage.tischzeitFamily || "";
} catch {}
const invite = location.hash.match(/^#familie=([a-f0-9]{64})$/)?.[1];
if (invite) familyKey = invite;

function status(message) {
  $("#sharing").innerHTML =
    btn("family", icon("people") + "Familienplan") +
    '<span role="status"></span>';
  $("#sharing span").textContent = message;
  if (!familyKey) {
    $("footer").textContent =
      "Tischzeit · Änderungen bleiben in diesem Browser.";
    return;
  }
  $("footer").textContent =
    "Tischzeit · Verbundene Geräte teilen Plan und Einkaufsliste.";
}
function remember() {
  try {
    localStorage.tischzeitFamily = familyKey;
  } catch {}
}
function familyMenu() {
  if (creating && !revision) return;
  if (!familyKey) {
    show(
      "<h2>Familienplan</h2><p>Auf dem ersten Gerät startest du den Familienplan mit deinen aktuellen Wochen und Einkaufslisten. Der lokale Stand bleibt separat erhalten.</p>" +
        btn("create", "Familienplan starten", "", "primary") +
        "<h3>Schon einen Familienplan?</h3><p>Öffne auf dem verbundenen Gerät «Familienplan» und wähle «Gerät hinzufügen».</p>" +
        '<form id="pairing"><label for="paircode">Einmalcode</label><input id="paircode" type="text" autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" maxlength="16" placeholder="XXXXX XXXXX" required><button class="primary" type="submit">Gerät verbinden</button><p role="alert"></p></form>',
    );
    $("#pairing").onsubmit = joinDevice;
    return;
  }
  show(
    '<section id="devicePanel"><h2>Familienplan</h2>' +
      (revision
        ? "<p>Verbinde weitere Geräte einmalig per Code. Sie können den Wochenplan und die Einkaufsliste lesen und bearbeiten.</p>" +
          btn("pair", "Gerät hinzufügen", "", "primary") +
          '<div id="pairResult" role="status"></div>'
        : "<p>Verbindung wird hergestellt. Prüfe bei Problemen die Internetverbindung.</p>") +
      btn("leave", "Auf diesem Gerät zum lokalen Plan wechseln") +
      "</section>",
  );
}
async function issueCode() {
  const area = $("#pairResult"),
    button = $('[data-a="pair"]');
  if (!area || button.disabled) return;
  button.disabled = true;
  area.textContent = "Code wird erstellt …";
  try {
    const { code, expires } = await request({ action: "pair" });
    if (!/^[A-HJ-NP-Z2-9]{10}$/.test(code) || !expires) throw Error();
    area.innerHTML =
      '<output id="pairDisplay"></output><p>Gib diesen Code auf dem anderen Gerät unter «Familienplan» ein. Nur einmal verwendbar und 10 Minuten gültig. Ein neuer Code ersetzt den bisherigen.</p>';
    area.querySelector("output").textContent =
      code.slice(0, 5) + " " + code.slice(5);
    button.textContent = "Neuen Code erstellen";
    const output = area.querySelector("output");
    setTimeout(() => {
      if (output.isConnected)
        area.textContent = "Code abgelaufen. Bitte einen neuen erstellen.";
    }, 600000);
  } catch {
    area.textContent =
      "Code konnte nicht erstellt werden. Bitte erneut versuchen.";
  } finally {
    button.disabled = false;
  }
}
function deviceKey() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
}
async function joinDevice(event) {
  event.preventDefault();
  const form = event.currentTarget,
    button = form.querySelector("button"),
    note = form.querySelector("p");
  if (button.disabled || familyKey || creating) return;
  const code = form
    .querySelector("input")
    .value.toUpperCase()
    .replace(/[\s-]/g, "");
  if (!/^[A-HJ-NP-Z2-9]{10}$/.test(code)) {
    note.textContent = "Bitte alle zehn Zeichen eingeben.";
    return;
  }
  const key = deviceKey();
  button.disabled = true;
  note.textContent = "Verbindung wird hergestellt …";
  creating = true;
  try {
    const answer = await request({ action: "join", code }, key);
    if (!answer.joined) throw Error();
    familyKey = key;
    remember();
    modal.close();
    $("main").inert = true;
    $("main").innerHTML = "";
    status("Lädt …");
  } catch {
    note.textContent =
      "Verbindung fehlgeschlagen. Prüfe Internet und Code. Bei abgelaufenem oder bereits verwendetem Code bitte einen neuen erstellen.";
  } finally {
    creating = false;
    button.disabled = false;
  }
  if (familyKey) reconcile();
}
function leaveFamily() {
  if (dirty || creating)
    return alert("Bitte warte, bis deine Änderungen gespeichert sind.");
  try {
    localStorage.removeItem("tischzeitFamily");
  } catch {}
  location.replace(location.pathname + "?lokal");
}
async function request(payload, key = familyKey) {
  const result = await fetch(endpoint, {
    method: "POST",
    body: JSON.stringify({ key, ...payload }),
    credentials: "omit",
    cache: "no-store",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(25000),
  });
  if (!result.ok && result.status !== 409) throw new Error("sync");
  const answer = await result.json();
  if (payload.action) return answer;
  if (!Number.isSafeInteger(answer.version) || answer.version < 1)
    throw new Error("version");
  return answer;
}
async function createFamily() {
  if (creating || familyKey) return;
  creating = true;
  familyKey = deviceKey();
  modal.close();
  $("main").inert = true;
  status("Familienplan wird erstellt …");
  try {
    const result = await request({ version: 0, data: state });
    if (result.data) throw new Error();
    revision = result.version;
    baseline = structuredClone(state);
    remember();
    status("Synchronisiert");
    familyMenu();
    issueCode();
  } catch {
    familyKey = "";
    status(
      "Erstellen fehlgeschlagen. Dein Plan bleibt lokal. Bitte erneut versuchen.",
    );
  } finally {
    creating = false;
    $("main").inert = false;
  }
}
// Reapply independent edits after another device won the version check.
function merge(before, mine, remote) {
  const output = structuredClone(remote);
  for (const w of new Set([...Object.keys(before), ...Object.keys(mine)])) {
    const a = before[w],
      b = mine[w],
      c = remote[w];
    if (same(a, b)) continue;
    if (same(a, c)) {
      if (b) output[w] = structuredClone(b);
      else delete output[w];
      continue;
    }
    if (!b) {
      delete output[w];
      continue;
    }
    const start = Array.from(
      { length: 7 },
      (_, i) =>
        (((((+w - Date.UTC(2026, 11, 21) / DAY) / 7) % 5) + 5) % 5) * 8 + i,
    );
    const old = a?.plan || start;
    const next = (c?.plan || start).slice();
    b.plan.forEach((id, i) => {
      if (id !== old[i]) next[i] = id;
    });
    if (new Set(next).size !== 7) return null;
    const checks = { ...c?.checks };
    for (const k of Object.keys(b.checks))
      if (b.checks[k] !== a?.checks[k]) checks[k] = b.checks[k];
    for (const k of Object.keys(checks))
      if (!k.startsWith(k[0] + "-" + next[+k[0]] + "-")) delete checks[k];
    output[w] = { plan: next, checks };
  }
  return output;
}
function refreshFamily() {
  if (view === 1 && !modal.open) {
    plan = state[week]?.plan || base;
    return;
  }
  const scroll = $(".scroll")?.scrollTop || 0;
  if (modal.open && !$("#devicePanel")) modal.close();
  if (view !== 1) render();
  else plan = state[week]?.plan || base;
  if ($(".scroll")) $(".scroll").scrollTop = scroll;
}
async function reconcile() {
  if (!familyKey || busy || creating) return;
  busy = true;
  const writing = dirty;
  const sent = writing ? structuredClone(state) : undefined;
  let retry = false;
  try {
    const answer = await request({ version: revision, data: sent });
    if (answer.data) {
      const combined = dirty
        ? merge(baseline, state, answer.data)
        : answer.data;
      state = combined || answer.data;
      baseline = structuredClone(answer.data);
      dirty = !same(state, baseline);
      if (!combined)
        alert(
          "Zwei Änderungen widersprechen sich. Der gemeinsame Stand wurde geladen. Bitte tausche noch einmal.",
        );
      if (!revision) {
        remember();
        $("main").inert = false;
        if (invite) history.replaceState(null, "", location.pathname);
      }
      refreshFamily();
    } else if (writing) {
      baseline = sent;
      dirty = !same(sent, state);
    }
    revision = answer.version;
    retry = dirty;
    status(dirty ? "Speichert …" : "Synchronisiert");
  } catch {
    status(
      dirty
        ? "Änderungen noch nicht gespeichert. Bitte offen lassen."
        : revision
          ? "Verbindung unterbrochen · Neuer Versuch folgt"
          : "Verbindung fehlgeschlagen · Link und Internet prüfen",
    );
  } finally {
    busy = false;
    if (retry) setTimeout(reconcile, 100);
  }
}
window.familySync = {
  save() {
    if (!familyKey) return false;
    dirty = true;
    status("Speichert …");
    reconcile();
    return true;
  },
};
if (familyKey) {
  $("main").inert = true;
  $("main").innerHTML = "";
  status("Lädt …");
  reconcile();
} else status("");
setInterval(() => {
  if (!document.hidden || dirty) reconcile();
}, 5000);
addEventListener("focus", reconcile);
addEventListener("online", reconcile);
addEventListener("hashchange", () => location.reload());
addEventListener("beforeunload", (event) => {
  if (dirty || creating) {
    event.preventDefault();
    event.returnValue = true;
  }
});
