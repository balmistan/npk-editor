
import { useState, useEffect } from 'react';
import './App.css';

import {
  saveVersion,
  loadLatestVersion
} from './database/versionDatabase';

import { readJsonFile } from './services/jsonService';

function App() {
  const [fileName, setFileName] = useState('');
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('Daten werden geladen ...');

  useEffect(() => {
    loadLatestVersion()
      .then(version => {
        if (version) {
          setFileName(version.fileName);
          setData(version.data);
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
      setData(json);
      setStatus('JSON-Datei erfolgreich gespeichert!');
    } catch (error) {
      console.error(error);
      setStatus('Fehler beim Laden oder Speichern der Datei.');
    }

    event.target.value = '';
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
    </main>
  );
}

export default App;
