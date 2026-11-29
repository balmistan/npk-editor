
import { useState, useEffect } from 'react';
import './App.css';

import {
  saveVersion,
  loadLatestVersion
} from './database/versionDatabase';

import { readJsonFile } from './services/jsonService';

function App() {
  const [fileName, setFileName] = useState('');
  const [editorText, setEditorText] = useState('');
  const [status, setStatus] = useState('Daten werden geladen ...');

  useEffect(() => {
    loadLatestVersion()
      .then(version => {
        if (version) {
          setFileName(version.fileName);
          setEditorText(JSON.stringify(version.data, null, 2));
          setStatus('Gespeicherte Daten geladen.');
        } else {
          setStatus('Keine gespeicherten Daten vorhanden.');
        }
      })
      .catch(() => {
        setStatus('Datenbank konnte nicht geöffnet werden.');
      });
  }, []);

  async function handleFileChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      const json = await readJsonFile(file);

      await saveVersion(file.name, json);

      setFileName(file.name);
      setEditorText(JSON.stringify(json, null, 2));
      setStatus('JSON-Datei erfolgreich geladen und gespeichert!');
    } catch (error) {
      console.error(error);
      setStatus('Fehler: Ungültige JSON-Datei oder Speicherfehler.');
    }

    event.target.value = '';
  }

  async function handleSave() {
    try {
      const json = JSON.parse(editorText);

      await saveVersion(fileName, json);

      setStatus('Änderungen erfolgreich gespeichert!');
    } catch (error) {
      if (error instanceof SyntaxError) {
        setStatus('Ungültiges JSON. Bitte überprüfe den Inhalt.');
      } else {
        console.error(error);
        setStatus('Fehler beim Speichern der Änderungen.');
      }
    }
  }
  function handleDownload() {
    try {
      const json = JSON.parse(editorText);

      const blob = new Blob(
        [JSON.stringify(json, null, 2)],
        { type: 'application/json' }
      );

      const url = URL.createObjectURL(blob);

      const originalName = fileName.replace(/\.json$/i, '');
      const downloadName = `${originalName}_bearbeitet.json`;

      const link = document.createElement('a');
      link.href = url;
      link.download = downloadName;

      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setStatus('JSON-Datei erfolgreich heruntergeladen!');
    } catch (error) {
      if (error instanceof SyntaxError) {
        setStatus('Ungültiges JSON. Bitte überprüfe den Inhalt.');
      } else {
        console.error(error);
        setStatus('Fehler beim Herunterladen.');
      }
    }
  }

  return (
    <main className="app">
      <header className="header">
        <h1>App Editor</h1>
        <p>Daten verwalten und bearbeiten</p>
      </header>

      <section className="upload-section">
        <h2>Daten laden</h2>

        <label className="upload-button">
          JSON-Datei auswählen
          <input
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            hidden
          />
        </label>

        {fileName && (
          <p className="file-name">
            Datei: {fileName}
          </p>
        )}

        <p>{status}</p>
      </section>

      {fileName && (
        <section className="editor-section">
          <h2>JSON-Daten bearbeiten</h2>

          <textarea
            className="json-editor"
            value={editorText}
            onChange={event => setEditorText(event.target.value)}
            spellCheck={false}
            aria-label="JSON-Daten bearbeiten"
          />

          <button
            className="save-button"
            onClick={handleSave}
          >
            Änderungen speichern
          </button>
          <button
            className="download-button"
            onClick={handleDownload}
          >
            JSON herunterladen
          </button>
        </section>
      )}
    </main>
  );
}

export default App;
