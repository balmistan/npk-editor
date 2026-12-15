# Wochenplan – Viewer und Editor

Eine browserbasierte Anwendung zum Anzeigen und Bearbeiten von Wochen- und Einsatzplänen im JSON-Format. Die Oberfläche und die Beispieldaten sind derzeit auf Deutsch ausgelegt.

## Funktionen

- Wochenpläne im Viewer anzeigen.
- Eigene JSON-Dateien im Editor öffnen und bearbeiten.
- Tage, Tabellen und Aktivitäten verwalten.
- Tabelleninformationen und Aktivitäten direkt oder im JSON-Editor ändern.
- Lokale Versionsstände im Browser speichern, öffnen und löschen.
- JSON-Dateien herunterladen und extern sichern.
- Als Progressive Web App (PWA) installieren und – nach dem ersten erfolgreichen Laden – grundlegende App-Ressourcen offline verwenden.

## Anwendung verwenden

Der Viewer wird direkt über die Startseite unter `/` geöffnet. Die Viewer-Oberfläche wird beim Build in die `index.html` integriert.

Der Editor wird über den Anwendungsstart mit dem URL-Parameter `?edit=1` geöffnet, beispielsweise:

```text
https://example.com/?edit=1
```

Im Editor kannst du eine eigene JSON-Datei auswählen oder die Beispieldaten laden. Änderungen werden zunächst im geöffneten Dokument vorgenommen. Mit **„Lokal speichern“** wird eine neue Version im Browserspeicher angelegt. Über **„JSON herunterladen“** kannst du eine separate Datei als Sicherung exportieren.

Der Viewer kann die Daten an den Editor übergeben. Die Übergabe erfolgt lokal im selben Browser über den Web Storage.

## JSON-Datenformat

Die Daten werden als JSON-Objekt gespeichert. Die Wochentage verwenden diese Schlüssel:

- `montagtabelle`
- `dienstagtabelle`
- `mittwochtabelle`
- `donnerstagtabelle`
- `freitagtabelle`
- `samstagtabelle`
- `sonntagtabelle`

Das optionale Feld `arbeit-ort` enthält die allgemeine Bezeichnung des Arbeitsortes oder Einsatzbereichs. Es ersetzt den früheren Schlüssel `bahnhof_ort`. Ältere JSON-Dateien mit `bahnhof_ort` werden weiterhin gelesen und beim Normalisieren auf `arbeit-ort` umgestellt.

Jeder vorhandene Wochentag enthält eine Liste von Tabellen. Eine Tabelle enthält Zeilen. Aktivitätszeilen verwenden mindestens fünf Felder; das dritte Feld enthält ein Array mit Zeitangabe und Farbe. Informationszeilen können mit `INFO ` beginnen.

## Lokal entwickeln

Voraussetzungen: eine aktuelle Node.js-Version und npm.

Abhängigkeiten installieren:

```bash
npm install
```

Entwicklungsserver starten:

```bash
npm run dev
```

Produktionsversion erstellen:

```bash
npm run build
```

Lint-Prüfung ausführen:

```bash
npm run lint
```

Tests ausführen:

```bash
npm test
```

## Automatische Prüfungen und Build

GitHub Actions führt bei Pull Requests gegen `main` sowie bei Pushes auf `main` und `maintenance` folgende Schritte aus:

1. Abhängigkeiten mit `npm ci` installieren.
2. Abhängigkeiten mit `npm audit --audit-level=high` auf bekannte Sicherheitslücken prüfen.
3. Tests mit `npm test` ausführen.
4. Code mit `npm run lint` prüfen.
5. Die Produktionsversion mit `npm run build` erzeugen.

Bei erfolgreichem Build wird der Inhalt von `dist/` als GitHub-Actions-Artefakt `wochenplan-editor-dist` für 14 Tage gespeichert. Das Build-Verzeichnis wird nicht in das Git-Repository eingecheckt. Das Artefakt kann im jeweiligen Actions-Lauf heruntergeladen werden.

Dependabot prüft npm-Abhängigkeiten und GitHub-Actions-Versionen wöchentlich und kann Aktualisierungs-Pull-Requests erstellen. Sicherheitswarnungen und automatische Sicherheitsupdates müssen zusätzlich in den Repository-Einstellungen unter **Settings → Code security and analysis** aktiviert sein.

## Datenschutz und Datenspeicherung

Die ausgewählten JSON-Dateien werden clientseitig im Browser verarbeitet. Die Anwendung enthält keine Funktion, die ausgewählte JSON-Dateien an einen App-Server hochlädt. Gespeicherte Versionen liegen lokal in IndexedDB; die Übergabe zwischen Viewer und Editor verwendet lokalen Web Storage.

**Wichtig:** Browser- bzw. Website-Daten können gelöscht werden. Dadurch können lokal gespeicherte Daten und Versionen verloren gehen. Sie werden bei einem Browser- oder Gerätewechsel nicht automatisch übertragen. IndexedDB ist kein Ersatz für ein externes Backup. Exportiere wichtige Daten deshalb regelmäßig über **„JSON herunterladen“** und bewahre die Sicherung getrennt auf.

Der Webserver, der die Anwendung bereitstellt, kann unabhängig davon übliche technische Zugriffsdaten zu Seitenaufrufen verarbeiten. Diese Anwendungsaussage ersetzt keine Prüfung der Hosting- und Serverkonfiguration.

## PWA und Offline-Nutzung

Die Anwendung enthält ein Web-App-Manifest und einen Service Worker. Der Service Worker speichert App-Ressourcen für die Offline-Nutzung zwischen. Die Offline-Funktion sollte nach jeder Bereitstellung auf den tatsächlich verwendeten Geräten getestet werden; insbesondere können Browser- und Hosting-Konfigurationen das Verhalten beeinflussen.

## Lizenz

Der Projektcode einschließlich der im Repository enthaltenen PWA- und Favicon-SVG-Icons wird unter der MIT-Lizenz veröffentlicht. Siehe [LICENSE](./LICENSE).

Die MIT-Lizenz gilt für die eigenen Projektdateien. Externe Bibliotheken und Abhängigkeiten unterliegen weiterhin ihren jeweiligen Lizenzen.
