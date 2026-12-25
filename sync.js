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
  const normal = message === "Synchronisiert";
  const familyLabel = message ? "Familienplan · " + message : "Familienplan";
  if (!$("#sharing button"))
    $("#sharing").innerHTML = btn("family", icon("people"), "Familienplan");
  const trigger = $("#sharing button");
  trigger.title = familyLabel;
  trigger.setAttribute("aria-label", familyLabel);
  trigger.classList.toggle("connected", normal);
  $("#connection").textContent =
    normal || message === "Speichert …" ? "" : message;
  const notice = $("#pendingPlan p");
  if (notice)
    notice.textContent =
      message === "Lädt …"
        ? "Der Familienplan wird geladen …"
        : message +
          ". Auf diesem Gerät ist noch keine Offline-Kopie verfügbar. Sobald die Verbindung steht, erscheint dein Kalender automatisch.";
  if (!familyKey) {
    $("footer").textContent =
      "Tischzeit · Änderungen bleiben in diesem Browser.";
    return;
  }
  $("footer").textContent =
    "Tischzeit · Verbundene Geräte teilen Plan und Einkaufsliste.";
}
function awaitFamily() {
  const main = $("main");
  main.inert = false;
  $("nav").inert = true;
  main.innerHTML =
    '<section class="daily-hero" id="pendingPlan"><h1>Kalender</h1><p role="status">Der Familienplan wird geladen …</p>' +
    btn("retrySync", "Erneut versuchen", "", "primary") +
    btn("family", "Familienplan öffnen") +
    "</section>";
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
        btn("loginKey", "Mit Passkey anmelden") +
        githubButton() +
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
          btn("registerKey", "Persönlichen Passkey erstellen") +
          btn("pair", "Gerät hinzufügen", "", "primary") +
          '<div id="pairResult" role="status"></div>'
        : "<p>Verbindung wird hergestellt. Prüfe bei Problemen die Internetverbindung.</p>") +
      githubButton() +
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
    awaitFamily();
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
    localStorage.removeItem(cacheKey());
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
    persist();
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
    if (w === "meta") {
      const fields = new Set([
        ...Object.keys(before.meta || {}),
        ...Object.keys(mine.meta || {}),
      ]);
      for (const field of fields) {
        const prev = before.meta?.[field] || {},
          local = mine.meta?.[field] || {};
        const dest = ((output.meta ??= {})[field] ??= {});
        for (const k of new Set([
          ...Object.keys(prev),
          ...Object.keys(local),
        ])) {
          if (!same(prev[k], local[k])) {
            if (local[k] === undefined) delete dest[k];
            else dest[k] = structuredClone(local[k]);
          }
        }
      }
      continue;
    }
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
    const start = weekDefaults(+w, before.meta?.ratings);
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
      if (
        !/^\d-\d+-L:/.test(k) &&
        !k.startsWith(k[0] + "-" + next[+k[0]] + "-")
      )
        delete checks[k];
    output[w] = { plan: next, checks };
  }
  return output;
}
function refreshFamily() {
  const scroll = $(".scroll")?.scrollTop || 0;
  const query = $("main .filters input")?.value,
    filter = $("main .filters select")?.value;
  if (
    modal.open &&
    !modal.querySelector("form,#devicePanel,.cook") &&
    !modal.querySelector("#clocks")
  )
    modal.close();
  if (view === 1 && modal.open) {
    recipes = Object.fromEntries(
      [
        ...seasonalRecipes(monthCH),
        ...Object.values(pref("custom")).map(customRecipe),
      ].map((r) => [r.id, scaled(r)]),
    );
    plan = state[week]?.plan || base;
    return;
  }
  render();
  if (view === 1 && query !== undefined) {
    $("main .filters input").value = query;
    $("main .filters select").value = filter;
    results();
  }
  if ($(".scroll")) $(".scroll").scrollTop = scroll;
}
function cacheKey() {
  return "tischzeitOffline:" + familyKey;
}
function persist() {
  if (!familyKey || !revision) return false;
  try {
    localStorage.setItem(
      cacheKey(),
      JSON.stringify({ revision, baseline, changes: dirty ? state : null }),
    );
    return true;
  } catch {
    status("Speicher voll · bitte online bleiben");
    return false;
  }
}
function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(cacheKey()));
    if (!saved?.revision) return false;
    revision = saved.revision;
    baseline = saved.baseline;
    dirty = !!saved.changes;
    state = saved.changes || structuredClone(baseline);
    historyInit();
    render();
    return true;
  } catch {
    return false;
  }
}
async function reconcile() {
  if (!familyKey || busy || creating) return;
  if (!navigator.onLine) {
    status(dirty ? "Offline · lokal vorgemerkt" : "Offline");
    return;
  }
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
      if (!combined) {
        if (
          !confirm(
            "Zwei Pläne widersprechen sich. Deinen Plan für die betroffenen Wochen behalten? Abbrechen übernimmt diese Wochen vom Server.",
          )
        ) {
          for (const w of Object.keys(state))
            if (
              w !== "meta" &&
              !same(state[w], baseline[w]) &&
              !same(answer.data[w], baseline[w])
            )
              state[w] = answer.data[w];
        } else {
          for (const w of Object.keys(state))
            if (
              w !== "meta" &&
              !same(state[w], baseline[w]) &&
              !same(answer.data[w], baseline[w])
            )
              baseline[w] = answer.data[w];
        }
      }
      state = combined || merge(baseline, state, answer.data) || answer.data;
      baseline = structuredClone(answer.data);
      dirty = !same(state, baseline);

      if (!revision) {
        remember();
        $("main").inert = false;
        $("nav").inert = false;
        if (invite) history.replaceState(null, "", location.pathname);
      }
      lastSaved = structuredClone(state);
      refreshFamily();
    } else if (writing) {
      baseline = sent;
      dirty = !same(sent, state);
    }
    revision = answer.version;
    retry = dirty;
    if (persist()) status(dirty ? "Speichert …" : "Synchronisiert");
  } catch {
    status(
      dirty
        ? persist()
          ? "Offline · lokal vorgemerkt"
          : "Nicht gespeichert · offen lassen"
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
    if (persist())
      status(navigator.onLine ? "Speichert …" : "Offline · lokal vorgemerkt");
    reconcile();
    return true;
  },
};
if (new URLSearchParams(location.search).has("state")) {
  finishGitHub();
} else if (familyKey) {
  if (!restore()) {
    awaitFamily();
    status("Lädt …");
  } else status(dirty ? "Lokal vorgemerkt" : "Gespeicherter Stand");
  reconcile();
} else status("");
setInterval(() => {
  if (!document.hidden || dirty) reconcile();
}, 5000);
addEventListener("focus", reconcile);
addEventListener("online", reconcile);
addEventListener("hashchange", () => location.reload());
addEventListener("beforeunload", (event) => {
  if ((dirty && !persist()) || creating) {
    event.preventDefault();
    event.returnValue = true;
  }
});

function githubButton() {
  return btn("github", "Mit GitHub anmelden · kebohn", "", "github");
}
function githubURL() {
  return "https://kebohn.github.io/recipe-planer/";
}
async function beginGitHub() {
  if (dirty || creating || (familyKey && !revision))
    return alert("Bitte warte, bis dein Plan synchronisiert ist.");
  const button = $('[data-a="github"]');
  button.disabled = true;
  button.textContent = "GitHub wird vorbereitet …";
  try {
    const key = familyKey || deviceKey();
    const { client, linked } = await request(
      { action: "github", step: "start" },
      key,
    );
    if (!linked) {
      const which = familyKey
        ? "den aktuell verbundenen Familienplan"
        : "den lokalen Plan dieses Browsers";
      if (
        !confirm(
          "Du verknüpfst " +
            which +
            " mit kebohn. Falls dein Familienplan auf einem anderen Gerät liegt, brich ab und starte dort. " +
            (!client
              ? "GitHub bittet dich einmalig, eine private App ohne zusätzliche Repository-Berechtigungen zu erstellen. "
              : "") +
            "Fortfahren?",
        )
      )
        return;
    }
    const flow = {
      key,
      state: deviceKey(),
      started: Date.now(),
      bind: !linked,
      local: !familyKey,
    };
    if (client) return await authorizeGitHub(client, flow);
    sessionStorage.tischzeitLogin = JSON.stringify({ ...flow, register: true });
    const form = document.createElement("form");
    form.method = "post";
    form.action = "https://github.com/settings/apps/new?state=" + flow.state;
    const manifest = document.createElement("input");
    manifest.type = "hidden";
    manifest.name = "manifest";
    manifest.value = JSON.stringify({
      name: "Tischzeit-kebohn-" + flow.state.slice(0, 6),
      url: githubURL(),
      redirect_url: githubURL(),
      callback_urls: [githubURL()],
      public: false,
      // GitHub requires hook_attributes.url when the object is present,
      // including when deliveries are disabled.
      hook_attributes: { url: endpoint, active: false },
      default_permissions: {},
      default_events: [],
    });
    form.append(manifest);
    document.body.append(form);
    form.submit();
  } catch {
    alert(
      "GitHub konnte nicht gestartet werden. Prüfe Verbindung und Browserspeicher.",
    );
  } finally {
    button.disabled = false;
    button.textContent = "Mit GitHub anmelden · kebohn";
  }
}
async function authorizeGitHub(client, flow) {
  const verifier = deviceKey();
  const challenge = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(verifier),
  );
  const state = deviceKey();
  sessionStorage.tischzeitLogin = JSON.stringify({
    ...flow,
    register: false,
    state,
    verifier,
  });
  const query = new URLSearchParams({
    client_id: client,
    redirect_uri: githubURL(),
    login: "kebohn",
    state,
    code_challenge_method: "S256",
    code_challenge: btoa(String.fromCharCode(...new Uint8Array(challenge)))
      .replaceAll("+", "-")
      .replaceAll("/", "_")
      .replace(/=+$/, ""),
  });
  location.assign("https://github.com/login/oauth/authorize?" + query);
}
async function finishGitHub() {
  const params = new URLSearchParams(location.search);
  history.replaceState(null, "", location.pathname);
  creating = true;
  $("main").inert = true;
  status("GitHub-Anmeldung wird geprüft …");
  try {
    const flow = JSON.parse(sessionStorage.tischzeitLogin || "null");
    sessionStorage.removeItem("tischzeitLogin");
    const code = params.get("code");
    if (
      !flow ||
      !code ||
      flow.state !== params.get("state") ||
      Date.now() - flow.started > 900000
    )
      throw Error();
    if (flow.register) {
      const { client } = await request(
        { action: "github", step: "register", code },
        flow.key,
      );
      if (!client) throw Error();
      return await authorizeGitHub(client, flow);
    }
    const answer = await request(
      {
        action: "github",
        step: "login",
        code,
        verifier: flow.verifier,
        bind: flow.bind,
        data: flow.bind && flow.local ? state : undefined,
      },
      flow.key,
    );
    if (!/^[a-f0-9]{64}$/.test(answer.deviceKey)) throw Error();
    localStorage.tischzeitFamily = answer.deviceKey;
    location.replace(location.pathname);
  } catch {
    creating = false;
    $("main").inert = false;
    status("GitHub-Anmeldung fehlgeschlagen oder abgebrochen.");
    if (familyKey) reconcile();
    show(
      "<h2>Anmeldung fehlgeschlagen</h2><p>Verwende das GitHub-Konto kebohn und bleibe im selben Browserfenster. Du kannst es unter «Familienplan» erneut versuchen.</p>",
    );
  }
}

// The direct sign-in page loads the current bundle even from a legacy PWA.
// Registration still requires the user's explicit click and confirmation.
if (location.pathname.endsWith("/anmelden.html") && !creating && !invite) {
  history.replaceState(null, "", "./");
  familyMenu();
}
