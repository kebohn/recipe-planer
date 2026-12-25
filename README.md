# Tischzeit

[Wochenplan öffnen](https://kebohn.github.io/recipe-planer/)

Eine deutschsprachige Familienküche für vier Personen. Pro Tag ist ein Hauptgericht vorgesehen. Die Garzeiten sind Schätzungen. Mengen nach Appetit anpassen. Bilder sind KI-generierte Serviervorschläge.

- Der Plan startet jeweils am Montag. Die fünf Wochen wiederholen sich unabhängig vom Jahreswechsel. Referenz für Woche 1 ist der 21. Dezember 2026.
- Die Pfeile am Gericht ersetzen ein Rezept oder tauschen zwei Tage. Eine Änderung gilt nur in der gewählten Kalenderwoche.
- Häkchen werden pro Tag und Rezept gespeichert. Die Wochenliste summiert die offenen Teilmengen. Beim Tauschen werden Häkchen der betroffenen Tage zurückgesetzt.
- Lokaler Speicher im Browser, kein Benutzerkonto, keine Synchronisierung. Ein Löschen der Websitedaten setzt den Plan zurück.

## Entwicklung

Statische Dateien ohne Build. Lokal mit `python3 -m http.server 8000` starten. GitHub Pages veröffentlicht den Root des Branches `gh-pages`. Nach Änderungen an main den geprüften Stand auch nach gh-pages übertragen.

In recipes.js enthält jede Gruppe von acht Rezepten sieben geplante Gerichte und eine Alternative. Die Bilder food0.webp bis food4.webp enthalten jeweils ein Raster mit drei Spalten und drei Zeilen in derselben Reihenfolge. Die letzte Bildzelle ist ungenutzt. Für eine korrekte Summierung gleiche Zutaten immer mit identischem Namen und Einheit eintragen.

## Test

Im Projektverzeichnis mit Python und Playwright ausführen. Nach `pip install playwright` und `playwright install chromium` startet `python tests/smoke.py` die Tests für Wochenwechsel, schmale Displays, Tausch, Speicherung und Einkaufsmengen.
