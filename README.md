# Tischzeit

[Wochenplan öffnen](https://kebohn.github.io/recipe-planer/)

Eine deutschsprachige Familienküche für vier Personen. Pro Tag ist ein Hauptgericht vorgesehen. Die Garzeiten sind Schätzungen. Mengen nach Appetit anpassen. Bilder sind KI-generierte Serviervorschläge.

- Der Plan startet jeweils am Montag. Die fünf Wochen wiederholen sich unabhängig vom Jahreswechsel. Referenz für Woche 1 ist der 21. Dezember 2026.
- Die Pfeile am Gericht ersetzen ein Rezept oder tauschen zwei Tage. Eine Änderung gilt nur in der gewählten Kalenderwoche.
- Häkchen werden pro Tag und Rezept gespeichert. Die Wochenliste summiert die offenen Teilmengen. Beim Tauschen werden Häkchen der betroffenen Tage zurückgesetzt.
- Ohne Freigabe bleiben die Daten im Browser. Über **Plan teilen → Familienlink erstellen** wird eine separate Kopie aller lokalen Wochen und Einkaufslisten auf dem Server angelegt. Wer den Link hat, kann lesen und schreiben. Nur privat teilen. Es gibt keine Einzelberechtigungen.

## Entwicklung

Statische Dateien ohne Build. Lokal mit `python3 -m http.server 8000` starten. GitHub Pages veröffentlicht den Root des Branches `gh-pages`. Nach Änderungen an main den geprüften Stand auch nach gh-pages übertragen.

In recipes.js enthält jede Gruppe von acht Rezepten sieben geplante Gerichte und eine Alternative. Die Bilder food0.webp bis food4.webp enthalten jeweils ein Raster mit drei Spalten und drei Zeilen in derselben Reihenfolge. Die letzte Bildzelle ist ungenutzt. Für eine korrekte Summierung gleiche Zutaten immer mit identischem Namen und Einheit eintragen.

## Test

Im Projektverzeichnis mit Python und Playwright ausführen. Nach `pip install playwright` und `playwright install chromium` startet `python tests/smoke.py` die Tests für Wochenwechsel, schmale Displays, Tausch, Speicherung und Einkaufsmengen.

## Familienplan

Den kopierten Link einmal in jedem gewünschten Browser öffnen. Der Zugang wird dort gespeichert. Im Menü **Familienplan** lässt sich der Link erneut kopieren oder das Gerät zum lokalen Plan zurückschalten. Das trennt nur dieses Gerät und widerruft den Link nicht. Wer den Link verliert und alle Browserdaten löscht, verliert den Zugang.

Die aktive App prüft alle fünf Sekunden und beim Zurückkehren auf Änderungen. Bei Verbindungsproblemen die Seite bis zur Bestätigung «Synchronisiert» offen lassen. Die gemeinsame Datenbank enthält Wochen, Rezeptnummern und Einkaufshäkchen. Der Familienlink ist ein Bearbeitungsschlüssel. Die App sendet ihn über HTTPS im POST-Body. Die Datenbank speichert den Schlüssel als SHA-256-Hash und den Plan als JSON.

Der Datendienst läuft separat unter https://tischzeit-sync-kb.awareforge34.chatgpt.site mit Cloudflare D1. Unter backend/ liegen der Request-Handler und das SQL-Schema als Referenz. Der Worker übergibt POST /plan an sync(request, env.DB). Änderungen am Backend separat deployen. Ein Versionsvergleich schützt vor veralteten Schreibzugriffen. Die App führt unabhängige Änderungen zusammen. Bei einer erneuten Änderung desselben Tages hat der zuletzt gespeicherte Tausch Vorrang. Bei widersprüchlichen Doppelbelegungen erscheint eine Meldung.

## Schweizer Saison

Die 35 Planplätze und fünf Austauschgerichte behalten ihre IDs. Die Rezepte in season.js variieren je nach Monat des Donnerstags der angezeigten Woche. Beide Geräte verwenden dadurch dieselben Zutaten. Alte Häkchen bleiben bei identischen Zutaten erhalten. Ausgetauschte Zutaten starten offen.

Die Markierung CH beschreibt das saisonale Schweizer Angebot inklusive Lagerware gemäss [Saisonkalender Swissmilk 2025](https://api.swissmilk.ch/wp-content/uploads/2025/03/DE_SM_Saisonkalender2025_Final.pdf). Sie gibt keine Garantie für Herkunft, Freilandanbau oder Bestand im Laden. Die Bilder illustrieren die Grundrezepte. Mit `node tests/season.cjs` werden alle 40 Rezepte für jeden Monat geprüft.
