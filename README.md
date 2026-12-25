# Tischzeit

[Wochenplan öffnen](https://kebohn.github.io/recipe-planer/) · [Tagesansicht](https://kebohn.github.io/recipe-planer/tag.html) · [Monatsansicht](https://kebohn.github.io/recipe-planer/monat.html)

Eine deutschsprachige Familienküche für vier Personen. Pro Tag ist ein Hauptgericht vorgesehen, ein Mittagessen kann ergänzt werden. Die Garzeiten sind Schätzungen. Mengen nach Appetit anpassen. Bilder sind KI-generierte Serviervorschläge.

- Im **Kalender** zwischen Tag, Woche und Monat wechseln. In der Tagesansicht führen die Pfeile zum vorigen und nächsten Tag. Einkauf öffnet die Liste für das gewählte Datum. Das Datum zwischen den Pfeilen öffnet die Datumsauswahl. Ein Tagesfoto im Monat öffnet das Gericht und wählt dessen Woche für Planung und Einkauf aus.
- Der Plan startet jeweils am Montag. Die fünf Wochen wiederholen sich unabhängig vom Jahreswechsel. Referenz für Woche 1 ist der 21. Dezember 2026.
- Die Pfeile am Gericht ersetzen ein Rezept oder tauschen zwei Tage. Eine Änderung gilt nur in der gewählten Kalenderwoche.
- Häkchen werden pro Tag und Rezept gespeichert. Die Wochenliste summiert die offenen Teilmengen. Beim Tauschen werden Häkchen der betroffenen Tage zurückgesetzt.
- Unter **Familienplan → Familienplan starten** wird eine separate Kopie aller lokalen Wochen und Einkaufslisten auf dem Server angelegt.

## Entwicklung

Die statische App enthält das fertig kompilierte Tailwind CSS 4. Für Designänderungen `npm ci` ausführen, ui.css oder die Klassen in HTML und JS bearbeiten und mit `npm run build` style.css neu erzeugen. Beide CSS-Dateien einchecken. Die variablen Schriften DM Sans und Fraunces werden lokal aus fonts geladen. Lokal mit `python3 -m http.server 8000` starten. GitHub Pages veröffentlicht den Root des Branches `gh-pages`. Nach Änderungen an main den geprüften Stand auch nach gh-pages übertragen.

In recipes.js enthält bei den ersten 40 Rezepten jede Gruppe von acht Rezepten sieben geplante Gerichte und eine Alternative. Die Bilder food0.webp bis food4.webp enthalten jeweils ein Raster mit drei Spalten und drei Zeilen in derselben Reihenfolge. Die letzte Bildzelle ist ungenutzt. Für eine korrekte Summierung gleiche Zutaten immer mit identischem Namen und Einheit eintragen.

## Test

Im Projektverzeichnis mit Python und Playwright ausführen. Nach `pip install playwright` und `playwright install chromium` startet `python tests/smoke.py` die Tests für Wochenwechsel, schmale Displays, Tausch, Speicherung und Einkaufsmengen.

## Familienplan

Auf einem verbundenen Gerät **Familienplan → Gerät hinzufügen** wählen. Auf dem zweiten Gerät unter **Familienplan** den zehnstelligen Einmalcode eingeben. Er gilt zehn Minuten und wird durch einen neuen Code ersetzt. Nur privat weitergeben. Der Browser speichert den Zugang. Alte Familienlinks bleiben gültig. Zum lokalen Plan wechseln trennt nur diesen Browser. Wenn alle Browserdaten gelöscht werden, geht ohne alten Link der Zugang verloren.

Die aktive App prüft alle fünf Sekunden und beim Zurückkehren auf Änderungen. Offline vorgemerkte Änderungen werden beim nächsten Öffnen mit Verbindung nachgereicht. Bis zur Bestätigung «Synchronisiert» die Browserdaten behalten. Die gemeinsame Datenbank enthält Wochen, Einkaufshäkchen, Bewertungen, Preise, Vorräte, fixierte Tage und eigene Rezepte samt hochgeladenen Fotos. Jedes neu gekoppelte Gerät hat einen eigenen Bearbeitungsschlüssel. Die App sendet ihn über HTTPS im POST-Body. Die Datenbank speichert den Schlüssel als SHA-256-Hash und den Plan als JSON.

Der Datendienst läuft separat unter https://tischzeit-sync-kb.awareforge34.chatgpt.site mit Cloudflare D1. Unter backend/ liegen der Request-Handler und das SQL-Schema als Referenz. Der Worker übergibt POST /plan an sync(request, env.DB). Änderungen am Backend separat deployen. Ein Versionsvergleich schützt vor veralteten Schreibzugriffen. Die App führt unabhängige Änderungen zusammen. Bei einer erneuten Änderung desselben Tages hat der zuletzt gespeicherte Tausch Vorrang. Bei widersprüchlichen Doppelbelegungen erscheint eine Meldung.

## Schweizer Saison

Die 35 Planplätze und fünf Austauschgerichte behalten ihre IDs. Die Rezepte in season.js variieren je nach Monat des Donnerstags der angezeigten Woche. Beide Geräte verwenden dadurch dieselben Zutaten. Alte Häkchen bleiben bei identischen Zutaten erhalten. Ausgetauschte Zutaten starten offen.

Die Markierung CH beschreibt das saisonale Schweizer Angebot inklusive Lagerware gemäss [Saisonkalender Swissmilk 2025](https://api.swissmilk.ch/wp-content/uploads/2025/03/DE_SM_Saisonkalender2025_Final.pdf). Sie gibt keine Garantie für Herkunft, Freilandanbau oder Bestand im Laden. Die Bilder illustrieren die Grundrezepte. Mit `node tests/season.cjs` werden alle 43 Rezepte für jeden Monat geprüft.

## GitHub-Wiederherstellung für kebohn

[GitHub-Anmeldung öffnen](https://kebohn.github.io/recipe-planer/anmelden.html). Die Webhook-Zustellung bleibt ausgeschaltet. Der Test `python tests/github_manifest.py` prüft das ausgehende Formular einschliesslich beider URL-Felder, ohne GitHub zu kontaktieren.

Auf dem Gerät mit dem gewünschten Plan unter **Familienplan → Mit GitHub anmelden · kebohn** starten. Beim ersten Mal die private GitHub-App erstellen und die GitHub-Anmeldung autorisieren. Die Verknüpfung bezieht sich auf den in diesem Browser aktiven Plan. Bei lokalem Start wird dessen Stand als gemeinsamer Plan angelegt. Spätere Anmeldungen laden den zuerst verknüpften Plan. Die Kopplung weiterer Geräte per Einmalcode bleibt verfügbar.

Der Server prüft die numerische GitHub-Konto-ID. Er speichert die Client-ID und das mit AES-GCM verschlüsselte Client-Secret in D1. Der dafür benötigte Schlüssel TISCHZEIT_CONFIG_KEY ist ein separates Server-Secret und muss bei späteren Deployments erhalten bleiben. Das GitHub-Zugriffstoken wird nur zur Identitätsprüfung verwendet. Die GitHub-Anmeldung stellt den Zugang wieder her und sichert keine Kopie der Daten auf GitHub. Eine Abmeldung bei GitHub trennt bereits verbundene Tischzeit-Geräte nicht.

Für eine eigene Installation die Konto-ID und die URLs anpassen, backend/github.sql anwenden und die Serverfunktion sync mit dem separaten Konfigurationsschlüssel als drittem Argument aufrufen. Mit Node 24 prüft node tests/github.mjs die Anmeldung mit simulierten GitHub-Antworten.

## Drei weitere Familiengerichte

Die Rezepte 40–42 nutzen food5.webp mit drei nebeneinanderliegenden Bildern. In noch nicht gespeicherten Wochen plant weekDefaults den [Süsskartoffel-Linsensalat nach die Essperten](https://www.dieessperten.at/essperten/header/blog/unser-rezepttipp-des-monats:-suesskartoffel-linsensalat) in Woche 2 am Sonntag zur Fenchelsaison ein. In Woche 3 folgt sonntags die Spinatquiche und in Woche 4 samstags die Kürbissuppe während der Kürbissaison. Alle drei lassen sich ganzjährig auswählen.

## Planen, einkaufen und kochen

Die Bibliothek hat 250 Gerichte. Der bisherige Fünfwochenplan bleibt als Ausgangspunkt erhalten. Das Funkensymbol neben dem Datum oder **… → Woche planen** zeigt einen Vorschlag für die angezeigte Woche. Er berücksichtigt die vier Wochen davor und danach, fixierte Tage, Bewertungen, Schweizer Saison, Beilagen und angebrochene Packungen. Erst die Übernahme ersetzt die Woche. Eigene Rezepte mit Saisonangabe werden für passende Monate vorgeschlagen.

Im Einkauf lassen sich mehrere Tage auswählen, Zusatzartikel eintragen und Vorräte ausblenden. Die CHF-Beträge sind veränderbare Schätzwerte pro Packung ohne Anbindung an Händler. Der Kochmodus zeigt die angepassten Mengen und bietet Timer. Für den Alarm die App im Vordergrund lassen.

Der Linkimport liest öffentliche strukturierte Rezeptdaten von unterstützten Websites. Mengen, Einheiten, Schritte und Portionen vor dem Speichern kontrollieren. Für den Essperten-Linsensalat wird die bereits hinterlegte Vierpersonenfassung geladen.

Das Download-Symbol in der Kopfzeile öffnet die Installation oder eine Anleitung. Nach dem Ausblenden bleibt die Funktion über **… → Einstellungen** erreichbar. Im App-Modus oder bei erkannter Installation entfällt der Hinweis. Der Test `python tests/install.py` simuliert die Browserereignisse.

Nach dem ersten vollständigen Laden über HTTPS lässt sich Tischzeit offline verwenden. In den Einstellungen den Offline-Status prüfen. Installation und Bildschirm-Wachfunktion hängen vom Browser ab. Darstellung und Verlauf bleiben auf dem Gerät. Rückgängig gilt für bis zu 20 Änderungen der laufenden Sitzung.

Bei einer Veröffentlichung die Cache-Version in sw.js und plus.js gemeinsam erhöhen. Für den Test mit zwei Browserprofilen und simuliertem Sync-Server nach der Playwright-Installation zusätzlich `python tests/offline.py` ausführen.

Die statischen Seiten für Tag und Monat sowie die versionierten Dateien für JavaScript und CSS entstehen mit `npm run pages`. Nach Änderungen an HTML, CSS oder JavaScript erneut ausführen und die erzeugten Dateien mit einchecken. Bei einem Versionswechsel die Namen der beiden Dateien in index.html und sw.js an die Cache-Version anpassen. Die Direktlinks und den Offline-Wechsel prüft `python tests/calendar_routes.py`.

## Familienplanung ab Version 14

- Unter **… → Familie, Zeiten & Budget** die Startansicht dieses Geräts, Portionen, Zeit pro Abend, Wochenbudget und Ferien einstellen. Standard sind vier volle Portionen. Bei zwei Erwachsenen und zwei Kindern mit je einer halben Portion ergibt das drei volle Portionen.
- In der Tagesansicht **Mahlzeiten** öffnen. Mittagessen ergänzen, auswärts essen, Resten einplanen oder abwesend melden. Abwesenheit pausiert beide Mahlzeiten. Auswärts und Resten ersetzen nur das Abendessen. Zum Tauschen in der Woche einen Tag gedrückt halten oder das Menü verwenden.
- Mengen im Vorrat werden innerhalb der angezeigten Woche ab Montag in Reihenfolge der Mahlzeiten verrechnet. Der gespeicherte Bestand wird dabei nicht dauerhaft reduziert. Nach dem Kochen bei Bedarf nachführen.
- Das Budget optimiert die Auswahl und ist keine Preisgarantie. Für eine Preisabfrage wird der Barcode über den Dienst an [Open Prices](https://prices.openfoodfacts.org/) gesendet. Gemeldete Preise können fehlen oder älter sein. Packungsgrösse und Datum vor der Übernahme prüfen.
- 150 der 250 Einträge kombinieren 15 Grundlagen mit zehn Varianten. Aktive Zeiten und Gesamtzeiten sind Richtwerte. Kinder und Erwachsene können getrennt bewerten.
- Der Kalenderexport erzeugt eine einmalige Kopie als ICS oder öffnet ein einzelnes Ereignis in Google Kalender. Spätere Änderungen werden nur zwischen Tischzeit-Geräten synchronisiert.
- Im verbundenen Familienplan einen persönlichen Passkey erstellen. Auf einem weiteren Gerät **Mit Passkey anmelden** wählen, sofern der Passkey dort verfügbar ist. Jedes verbundene Gerät kann den gemeinsamen Plan ändern. Es gibt keine Rollen oder zentrale Passkey-Verwaltung.
- Für eigene Server zusätzlich backend/passkeys.sql einspielen, @simplewebauthn/server 14.2.1 installieren und die Domain in backend/passkeys.ts anpassen. Browserbibliothek und Icons sind lokal eingebunden, siehe PASSKEY-LICENSE.md und LUCIDE-LICENSE. Nach Änderungen node build-pages.mjs ausführen.
