
import { useState, useEffect } from 'react';
import './App.css';

const DB_NAME = 'AppEditorDB';
const STORE_NAME = 'versionen';

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, {
          keyPath: 'id',
          autoIncrement: true
        });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveVersion(fileName, data) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');

    transaction.objectStore(STORE_NAME).add({
      fileName,
      data,
      updatedAt: new Date().toISOString()
    });

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

async function loadLatestVersion() {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const request = transaction.objectStore(STORE_NAME).openCursor(null, 'prev');

    request.onsuccess = () => {
      const cursor = request.result;

      if (cursor) {
        resolve(cursor.value);
      } else {
        resolve(null);
      }

      db.close();
    };

    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}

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
      const text = await file.text();
      const json = JSON.parse(text);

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
