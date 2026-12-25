// The secret stays in the URL fragment and is sent only in the POST body.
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
const link = () =>
  location.origin + location.pathname + "#familie=" + familyKey;
function status(message) {
  $("#sharing").innerHTML =
    btn(
      "family",
      icon("people") + (familyKey ? "Familienplan" : "Plan teilen"),
    ) + '<span role="status"></span>';
  $("#sharing span").textContent = message;
  if (!familyKey) {
    $("footer").textContent =
      "Tischzeit · Änderungen bleiben in diesem Browser.";
    return;
  }
  $("footer").textContent =
    "Tischzeit · Alle mit dem Familienlink können diesen Plan bearbeiten.";
}
function remember() {
  try {
    localStorage.tischzeitFamily = familyKey;
  } catch {}
}
function familyMenu() {
  if (creating && !revision) return;
  if (!familyKey)
    return show(
      "<h2>Plan teilen</h2><p>Erstelle einen gemeinsamen Plan aus deinen bisherigen Wochen und Einkaufslisten. Dein lokaler Stand bleibt separat erhalten.</p><p>Alle mit dem Link können den Plan lesen und bearbeiten. Teile ihn nur mit deiner Familie.</p>" +
        btn("create", "Familienlink erstellen", "", "primary"),
    );
  show(
    "<h2>Familienplan</h2>" +
      (revision
        ? '<p>Alle mit diesem Link können den Plan und die Einkaufsliste bearbeiten. Bitte nur privat weitergeben.</p><input readonly aria-label="Familienlink" id="url" value="' +
          link() +
          '">' +
          btn("copy", "Link kopieren", "", "primary")
        : "<p>Verbindung wird hergestellt. Prüfe bei Problemen deinen Familienlink.</p>") +
      btn("leave", "Auf diesem Gerät zum lokalen Plan wechseln"),
  );
}
async function copyLink() {
  const field = $("#url");
  field.select();
  try {
    await navigator.clipboard.writeText(field.value);
    $('[data-a="copy"]').textContent = "Kopiert";
  } catch {
    $('[data-a="copy"]').textContent = "Markierten Link manuell kopieren";
  }
}
function leaveFamily() {
  if (dirty || creating)
    return alert("Bitte warte, bis deine Änderungen gespeichert sind.");
  try {
    localStorage.removeItem("tischzeitFamily");
  } catch {}
  location.replace(location.pathname + "?lokal");
}
async function request(payload) {
  const result = await fetch(endpoint, {
    method: "POST",
    body: JSON.stringify({ key: familyKey, ...payload }),
    credentials: "omit",
    cache: "no-store",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(12000),
  });
  if (!result.ok && result.status !== 409) throw new Error("sync");
  const answer = await result.json();
  if (!Number.isSafeInteger(answer.version) || answer.version < 1)
    throw new Error("version");
  return answer;
}
async function createFamily() {
  if (creating || familyKey) return;
  creating = true;
  familyKey = Array.from(crypto.getRandomValues(new Uint8Array(32)), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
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
  if (modal.open && !$("#url")) modal.close();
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
