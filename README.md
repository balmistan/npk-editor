# App Editor

Eine leichte React-Anwendung zur Verwaltung und Bearbeitung von JSON-Daten.

## Funktionen

- Eigene JSON-Dateien direkt im Browser öffnen.
- Beispieldaten für einen Wochen- und Schichtplan im Logistikzentrum laden.
- Aktivitäten und JSON-Inhalte bearbeiten.
- Daten lokal im Browser mit IndexedDB speichern.
- Gespeicherte Daten nach einem Neuladen wiederherstellen.
- JSON-Dateien herunterladen und extern sichern.

## Technologie

- React
- Vite
- JavaScript
- IndexedDB

## Installation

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

## Datenschutz und Datenspeicherung

Die ausgewählten JSON-Dateien werden clientseitig im Browser verarbeitet. Die Anwendung enthält keine Funktion, die die ausgewählten JSON-Dateien an einen App-Server hochlädt. Gespeicherte Versionen werden lokal im Browserspeicher (IndexedDB) abgelegt.

**Wichtiger Hinweis:** Wenn Browser- bzw. Website-Daten gelöscht werden, können lokal gespeicherte Daten und Versionen verloren gehen. Bei einem Wechsel des Browsers oder Geräts werden sie nicht automatisch übertragen. Wichtige Daten sollten deshalb regelmäßig über „JSON herunterladen“ exportiert und separat gesichert werden.

Der Webserver, der die Anwendung bereitstellt, kann unabhängig davon übliche technische Zugriffsdaten zu Seitenaufrufen verarbeiten. Diese Anwendungsaussage ersetzt keine Prüfung der Hosting- und Serverkonfiguration.

## Projektstatus

Das Projekt befindet sich in Entwicklung.

## Lizenz

Private Anwendung.
