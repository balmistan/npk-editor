import DaySelector from './components/DaySelector';
import TableSelector from './components/TableSelector';
import ActivityTable from './components/ActivityTable';
import ActivityEditor from './components/ActivityEditor';
import { useEffect, useMemo, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { json } from '@codemirror/lang-json';
import './App.css';

import { saveVersion, loadLatestVersion, loadVersions, loadVersion, deleteVersion } from './database/versionDatabase';
import { readJsonFile } from './services/jsonService';
import lagerData from './data/lager.json';

const DAYS = [
  { label: 'Montag', key: 'montagtabelle' },
  { label: 'Dienstag', key: 'dienstagtabelle' },
  { label: 'Mittwoch', key: 'mittwochtabelle' },
  { label: 'Donnerstag', key: 'donnerstagtabelle' },
  { label: 'Freitag', key: 'freitagtabelle' },
  { label: 'Samstag', key: 'samstagtabelle' },
  { label: 'Sonntag', key: 'sonntagtabelle' },
];

const COLORS = ['blue', 'green', 'orange', 'violet', 'black'];

const COLOR_LABELS = {
  blue: 'Blau',
  green: 'Grün',
  orange: 'Orange',
  violet: 'Violett',
  black: 'Schwarz',
};

function getColorLabel(color) {
  return COLOR_LABELS[String(color ?? '').toLowerCase()] ?? color ?? '–';
}

function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function isInfoRow(row) {
  if (!Array.isArray(row)) return false;

  // INFO rows currently use the following structure:
  // [["INFO FREITAG TABELLA 1 : F2"]]
  if (
    row.length === 1 &&
    Array.isArray(row[0]) &&
    row[0].length === 1 &&
    typeof row[0][0] === 'string' &&
    row[0][0].startsWith('INFO ')
  ) {
    return true;
  }

  // Also support a possible non-nested variant.
  return row.length === 1 &&
    typeof row[0] === 'string' &&
    row[0].startsWith('INFO ');
}

function getTableLabel(table, index) {
  const descriptionRow = Array.isArray(table) ? table.find(isInfoRow) : null;
  const description = getInfoText(descriptionRow);
  return `Tabelle ${index + 1}${description ? `: ${description}` : ''}`;
}

function getInfoText(row) {
  if (!Array.isArray(row)) return '';
  const value = Array.isArray(row[0]) ? row[0][0] : row[0];
  if (typeof value !== 'string') return '';
  const colonIndex = value.indexOf(':');
  return colonIndex >= 0 ? value.slice(colonIndex + 1).trim() : value;
}

function normalizePlanData(source) {
  const data = cloneData(source);

  for (const day of DAYS) {
    const tables = data?.[day.key];
    if (!Array.isArray(tables)) continue;

    tables.forEach((table) => {
      if (!Array.isArray(table)) return;

      table.forEach((row) => {
        if (!Array.isArray(row) || isInfoRow(row) || row.length < 5) return;

        // Index 3 stores the shift identifier. Index 4 stores the activity code.
        row[3] = String(row[3] ?? '');
        row[4] = String(row[4] ?? '');
      });
    });
  }

  return data;
}

function validatePlanData(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Die JSON-Wurzel muss ein Objekt sein.');
  }

  const hasDay = DAYS.some(day => Array.isArray(data[day.key]));
  if (!hasDay) {
    throw new Error('Keine gültigen Tages-Tabellen gefunden.');
  }
}

function App() {
  const [data, setData] = useState(null);
  const [fileName, setFileName] = useState('');
  const [status, setStatus] = useState('Bitte eine JSON-Datei laden oder die Beispieldaten öffnen.');
  const [selectedDay, setSelectedDay] = useState('montagtabelle');
  const [showDayMenu, setShowDayMenu] = useState(false);
  const [selectedTable, setSelectedTable] = useState(0);
  const [showTableMenu, setShowTableMenu] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [editorText, setEditorText] = useState('');
  const [showJsonEditor, setShowJsonEditor] = useState(false);
  const [savedVersions, setSavedVersions] = useState([]);
  const [currentVersionId, setCurrentVersionId] = useState(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  useEffect(() => {
    let openedFromViewer = false;

    if (new URLSearchParams(window.location.search).get('from') === 'npk') {
      try {
        const savedData = window.localStorage.getItem('npkDatenV1');

        if (savedData) {
          const parsed = JSON.parse(savedData);
          validatePlanData(parsed);

          const normalized = normalizePlanData(parsed);
          setData(normalized);
          setFileName('npk-daten.json');
          setCurrentVersionId(null);
          setHasUnsavedChanges(false);
          setEditorText(JSON.stringify(normalized, null, 2));
          setStatus('Die Daten aus dem NPK-Viewer wurden geöffnet.');
          openedFromViewer = true;
        }
      } catch (error) {
        console.error(error);
        setStatus('Die Daten aus dem NPK-Viewer konnten nicht gelesen werden.');
      }
    }

    Promise.all([loadLatestVersion(), loadVersions()])
      .then(([version, versions]) => {
        setSavedVersions(versions);

        if (openedFromViewer || !version) {
          if (!openedFromViewer) {
            setStatus('Keine lokal gespeicherten Daten vorhanden.');
          }
          return;
        }

        const normalized = normalizePlanData(version.data);
        setData(normalized);
        setFileName(version.fileName || 'daten.json');
        setCurrentVersionId(version.id);
        setHasUnsavedChanges(false);
        setEditorText(JSON.stringify(normalized, null, 2));
        setStatus(`Letzte lokale Version #${version.id} wurde geladen.`);
      })
      .catch(error => {
        console.error(error);
        if (!openedFromViewer) {
          setStatus('Lokaler Speicher konnte nicht geöffnet werden.');
        }
      });
  }, []);

  const availableDays = useMemo(
    () => DAYS.filter(day => Array.isArray(data?.[day.key])),
    [data]
  );

  const tables = data?.[selectedDay] ?? [];
  const currentTable = tables[selectedTable] ?? [];

  const activities = useMemo(() => {
    return currentTable
      .map((row, index) => ({ row, index }))
      .filter(item => Array.isArray(item.row) && !isInfoRow(item.row) && item.row.length >= 5);
  }, [currentTable]);

  const infoRow = currentTable.find(isInfoRow);

  const selectedActivity = selectedRow === null
    ? null
    : activities.find(item => item.index === selectedRow) ?? null;

  useEffect(() => {
    if (!data || availableDays.length === 0) return;

    if (!availableDays.some(day => day.key === selectedDay)) {
      setSelectedDay(availableDays[0].key);
      setSelectedTable(0);
      setSelectedRow(null);
    }
  }, [data, availableDays, selectedDay]);

  useEffect(() => {
    if (selectedTable >= tables.length) {
      setSelectedTable(0);
      setSelectedRow(null);
    }
  }, [selectedTable, tables.length]);

  function updateJsonText(nextData) {
    setEditorText(JSON.stringify(nextData, null, 2));
  }

  async function refreshSavedVersions() {
    setSavedVersions(await loadVersions());
  }

  async function handleOpenVersion(id) {
    try {
      const version = await loadVersion(id);
      if (!version) {
        setStatus('Diese lokale Version wurde nicht gefunden.');
        return;
      }

      const normalized = normalizePlanData(version.data);
      setData(normalized);
      setFileName(version.fileName || 'daten.json');
      setCurrentVersionId(version.id);
      setHasUnsavedChanges(false);
      setSelectedDay(DAYS.find(day => Array.isArray(normalized[day.key]))?.key ?? 'montagtabelle');
      setSelectedTable(0);
      setSelectedRow(null);
      updateJsonText(normalized);
      setShowJsonEditor(false);
      setStatus(`Version #${version.id} – „${version.fileName || 'daten.json'}“ wurde geöffnet.`);
    } catch (error) {
      console.error(error);
      setStatus('Die lokale Version konnte nicht geöffnet werden.');
    }
  }


  async function handleDeleteVersion(id, fileName) {
    const confirmed = window.confirm(`Möchtest du die gespeicherte Version „${fileName || 'daten.json'}“ wirklich löschen? Dieser Vorgang kann nicht rückgängig gemacht werden.`);
    if (!confirmed) return;

    try {
      await deleteVersion(id);
      await refreshSavedVersions();

      if (Number(id) === Number(currentVersionId)) {
        setCurrentVersionId(null);
        setHasUnsavedChanges(true);
      }

      setStatus(`Die gespeicherte Version „${fileName || 'daten.json'}“ wurde gelöscht. Die aktuell geöffneten Daten bleiben unverändert und sind jetzt nicht gespeichert.`);
    } catch (error) {
      console.error(error);
      setStatus('Die gespeicherte Version konnte nicht gelöscht werden.');
    }
  }


  async function handleExampleLoad() {
    try {
      const normalized = normalizePlanData(lagerData);
      validatePlanData(normalized);
      const versionId = await saveVersion('lager-beispiel.json', normalized);
      await refreshSavedVersions();
      setData(normalized);
      setFileName('lager-beispiel.json');
      setCurrentVersionId(versionId);
      setHasUnsavedChanges(false);
      setSelectedDay('montagtabelle');
      setSelectedTable(0);
      setSelectedRow(null);
      updateJsonText(normalized);
      setStatus(`Beispieldaten wurden als Version #${versionId} erfolgreich gespeichert.`);
    } catch (error) {
      console.error(error);
      setStatus('Beispieldaten konnten nicht geladen werden.');
    }
  }

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const parsed = await readJsonFile(file);
      validatePlanData(parsed);
      const normalized = normalizePlanData(parsed);

      const versionId = await saveVersion(file.name, normalized);
      await refreshSavedVersions();

      setData(normalized);
      setFileName(file.name);
      setCurrentVersionId(versionId);
      setHasUnsavedChanges(false);
      setSelectedDay(DAYS.find(day => Array.isArray(normalized[day.key]))?.key ?? 'montagtabelle');
      setSelectedTable(0);
      setSelectedRow(null);
      updateJsonText(normalized);
      setStatus(`„${file.name}“ wurde als Version #${versionId} erfolgreich gespeichert.`);
    } catch (error) {
      console.error(error);
      setStatus(`Fehler beim Laden: ${error.message || 'Ungültige JSON-Datei.'}`);
    }

    event.target.value = '';
  }

  function handleDayChange(event) {
    setSelectedDay(event.target.value);
    setSelectedTable(0);
    setSelectedRow(null);
  }

  function handleTableChange(event) {
    setSelectedTable(Number(event.target.value));
    setSelectedRow(null);
  }

  function updateSelectedActivity(fieldIndex, value) {
    if (!selectedActivity || !data) return;

    const nextData = cloneData(data);
    const row = nextData[selectedDay][selectedTable][selectedActivity.index];

    if (fieldIndex === 2) {
      row[2] = [value.time, value.color];
    } else {
      row[fieldIndex] = value;
    }

    if (fieldIndex === 3 || fieldIndex === 4) {
      row[fieldIndex] = String(value);
    }

    setData(nextData);
    updateJsonText(nextData);
    setHasUnsavedChanges(true);
    setStatus('Änderung übernommen. Noch nicht gespeichert.');
  }

  async function handleSave() {
    if (!data) return;

    try {
      const normalized = normalizePlanData(data);
      const versionId = await saveVersion(fileName || 'daten.json', normalized);
      await refreshSavedVersions();
      setData(normalized);
      setCurrentVersionId(versionId);
      setHasUnsavedChanges(false);
      updateJsonText(normalized);
      setStatus(`✓ Erfolgreich gespeichert: ${fileName || 'daten.json'} – Version #${versionId}.`);
    } catch (error) {
      console.error(error);
      setStatus('Fehler beim Speichern im lokalen Speicher.');
    }
  }

  function handleDeleteSelectedActivity() {
    if (!selectedActivity || !data) return;

    const confirmed = window.confirm('Möchtest du die ausgewählte Aktivität wirklich löschen?');
    if (!confirmed) return;

    const nextData = cloneData(data);
    nextData[selectedDay][selectedTable].splice(selectedActivity.index, 1);

    setData(nextData);
    updateJsonText(nextData);
    setSelectedRow(null);
    setHasUnsavedChanges(true);
    setStatus('Aktivität gelöscht. Änderung noch nicht lokal gespeichert.');
  }

  function handleAddActivityAfterSelected() {
    if (!selectedActivity || !data) return;

    const nextData = cloneData(data);
    const newRow = ['', '', ['', 'blue'], '', ''];
    const newIndex = selectedActivity.index + 1;

    nextData[selectedDay][selectedTable].splice(newIndex, 0, newRow);

    setData(nextData);
    updateJsonText(nextData);
    setSelectedRow(newIndex);
    setHasUnsavedChanges(true);
    setStatus('Neue Aktivität wurde direkt unter der ausgewählten Zeile eingefügt. Bitte ausfüllen und lokal speichern.');
  }

  function handleJsonSave() {
    try {
      const parsed = JSON.parse(editorText);
      validatePlanData(parsed);
      const normalized = normalizePlanData(parsed);

      setData(normalized);
      updateJsonText(normalized);
      setSelectedRow(null);
      setSelectedTable(0);
      setHasUnsavedChanges(true);
      setStatus('JSON geprüft und übernommen. Noch nicht lokal gespeichert.');
    } catch (error) {
      setStatus(`JSON-Fehler: ${error.message || 'Bitte Inhalt überprüfen.'}`);
    }
  }

  function handleOpenViewer() {
    if (!data) return;

    try {
      window.localStorage.setItem('npkDatenV1', JSON.stringify(data));
      window.location.href = './NPK.html';
    } catch (error) {
      console.error(error);
      setStatus('Die Daten konnten nicht an den NPK-Viewer übergeben werden.');
    }
  }

  function handleDownload() {
    if (!data) return;

    try {
      const normalized = normalizePlanData(data);
      const blob = new Blob(
        [JSON.stringify(normalized, null, 2)],
        { type: 'application/json;charset=utf-8' }
      );
      const url = URL.createObjectURL(blob);
      const originalName = (fileName || 'daten.json').replace(/\.json$/i, '');
      const versionSuffix = currentVersionId
        ? `_v${currentVersionId}${hasUnsavedChanges ? '_ungespeichert' : ''}`
        : '_ungespeichert';
      const downloadName = `${originalName}${versionSuffix}.json`;
      const link = document.createElement('a');

      link.href = url;
      link.download = downloadName;
      document.body.appendChild(link);
      link.click();
      link.remove();

      // Delay revocation so the browser can start the download.
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatus(`Download vorbereitet: ${downloadName}${hasUnsavedChanges ? ' (enthält nicht gespeicherte Änderungen)' : ''}.`);
    } catch (error) {
      console.error(error);
      setStatus('Fehler beim Erstellen des JSON-Downloads.');
    }
  }

  return (
    <main className="app">
      <header className="app-header">
        <div>
          <p className="eyebrow">BALMISTAN</p>
          <h1>App Editor</h1>
          <p className="subtitle">JSON-Daten lokal verwalten und bearbeiten</p>
        </div>
      </header>

      <div className="editor-page-actions">
        <span className="page-label">BEARBEITEN</span>
        <button
          className="button button-secondary"
          type="button"
          onClick={handleOpenViewer}
          disabled={!data}
        >
          Visualisieren
        </button>
      </div>

      <div className="status-bar" role="status">{status}</div>

      <section className="panel file-actions-panel">
        <div className="file-actions-heading">
          <div>
            <p className="eyebrow">DATEIVERWALTUNG</p>
            <h2>Datei öffnen</h2>
            <p>Wähle eine eigene JSON-Datei oder lade die Beispieldaten.</p>
          </div>
        </div>
        <div className="file-actions">
          <label className="button button-primary upload-button">
            JSON-Datei auswählen
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              hidden
            />
          </label>
          <button className="button button-example" onClick={handleExampleLoad}>
            Beispieldaten laden
          </button>
        </div>
      </section>

      {savedVersions.length > 0 && (
        <section className="panel versions-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">LOKALER SPEICHER</p>
              <h2>Meine Dateien</h2>
            </div>
            <span className="count-badge">{savedVersions.length} Versionen</span>
          </div>
          <div className="versions-list">
            {savedVersions.map(version => (
              <div className="version-item" key={version.id}>
                <div className="version-details">
                  <strong>{version.fileName || 'daten.json'} – Version #{version.id}</strong>
                  <span>{version.updatedAt ? new Date(version.updatedAt).toLocaleString('de-DE') : 'Datum unbekannt'}</span>
                  {currentVersionId === version.id && (
                    <span className="current-version-label">
                      {hasUnsavedChanges ? 'Geöffnet – Änderungen noch nicht gespeichert' : 'Aktuell geöffnet'}
                    </span>
                  )}
                </div>
                <div className="version-actions">
                  <button
                    className="button button-secondary"
                    onClick={() => handleOpenVersion(version.id)}
                  >
                    Öffnen
                  </button>
                  <button
                    className="button button-delete"
                    onClick={() => handleDeleteVersion(version.id, version.fileName)}
                  >
                    Löschen
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="privacy-panel" aria-labelledby="privacy-title">
        <div>
          <p className="eyebrow">DATENSCHUTZ</p>
          <h2 id="privacy-title">Deine Daten bleiben lokal</h2>
          <p>Deine JSON-Dateien werden direkt in deinem Browser verarbeitet. Die Anwendung überträgt die ausgewählten JSON-Dateien nicht an einen App-Server. Gespeicherte Versionen liegen im lokalen Browserspeicher (IndexedDB).</p>
          <p><strong>Wichtiger Hinweis:</strong> Wenn du Browserdaten bzw. Website-Daten löschst, können gespeicherte Daten und Versionen verloren gehen. Bei einem Browser- oder Gerätewechsel werden sie nicht automatisch übertragen.</p>
          <p>Bitte lade wichtige Änderungen regelmäßig über <strong>„JSON herunterladen“</strong> herunter und bewahre eine Sicherungskopie auf.</p>
        </div>
      </section>


      {data && (
        <>
          <section className="toolbar panel">
            <DaySelector
              availableDays={availableDays}
              selectedDay={selectedDay}
              onChange={{
                isOpen: showDayMenu,
                toggle: () => setShowDayMenu(value => !value),
                select: dayKey => {
                  setSelectedDay(dayKey);
                  setSelectedTable(0);
                  setSelectedRow(null);
                  setShowDayMenu(false);
                },
              }}
            />

            <TableSelector
              tables={tables}
              selectedTable={selectedTable}
              getTableLabel={getTableLabel}
              onChange={{
                isOpen: showTableMenu,
                toggle: () => setShowTableMenu(value => !value),
                select: index => {
                  setSelectedTable(index);
                  setSelectedRow(null);
                  setShowTableMenu(false);
                },
              }}
            />

            <div className="file-indicator">
              <span className="muted-label">Datei</span>
              <strong>{fileName}</strong>
              <span className="version-state">
                {currentVersionId ? `Version #${currentVersionId}` : 'Noch nicht gespeichert'}
                {hasUnsavedChanges ? ' · Änderungen nicht gespeichert' : ''}
              </span>
            </div>
          </section>

          <ActivityTable
            availableDays={availableDays}
            selectedDay={selectedDay}
            selectedTable={selectedTable}
            infoRow={infoRow}
            activities={activities}
            selectedRow={selectedRow}
            onSelectRow={setSelectedRow}
            getInfoText={getInfoText}
            getColorLabel={getColorLabel}
          />

          <section className="panel edit-panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">BEARBEITUNG</p>
                <h2>Aktivität ändern</h2>
              </div>
              {selectedActivity && <span className="selected-indicator">Zeile ausgewählt</span>}
            </div>

            {selectedActivity && (
              <div className="row-edit-actions">
                <button className="button button-delete" onClick={handleDeleteSelectedActivity}>
                  Zeile entfernen
                </button>
                <button className="button button-secondary" onClick={handleAddActivityAfterSelected}>
                  Neue Zeile darunter einfügen
                </button>
              </div>
            )}

            {!selectedActivity ? (
              <p className="empty-editor">Wähle oben eine Aktivität aus, um sie hier zu bearbeiten.</p>
            ) : (
              <ActivityEditor
                key={`${selectedDay}-${selectedTable}-${selectedActivity.index}`}
                row={selectedActivity.row}
                onChange={updateSelectedActivity}
              />
            )}
          </section>

          <section className="bottom-actions">
            <button className="button button-secondary" onClick={() => setShowJsonEditor(value => !value)}>
              {showJsonEditor ? 'JSON-Editor schließen' : 'JSON-Editor anzeigen'}
            </button>
            <div className="primary-actions">
              <button className="button button-secondary" onClick={handleDownload}>
                JSON herunterladen
              </button>
              <button className="button button-primary" onClick={handleSave}>
                Lokal speichern
              </button>
            </div>
          </section>

          {showJsonEditor && (
            <section className="panel json-panel">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">ERWEITERT</p>
                  <h2>JSON direkt bearbeiten</h2>
                </div>
              </div>
              <div className="json-editor">
                <CodeMirror
                  value={editorText}
                  height="420px"
                  extensions={[json()]}
                  onChange={value => setEditorText(value)}
                  basicSetup={{
                    lineNumbers: true,
                    foldGutter: true,
                    highlightActiveLine: true,
                    bracketMatching: true,
                    closeBrackets: true,
                    autocompletion: true,
                    indentOnInput: true,
                    tabSize: 2,
                  }}
                  aria-label="JSON-Daten bearbeiten"
                />
              </div>
              <button className="button button-secondary" onClick={handleJsonSave}>
                JSON prüfen und übernehmen
              </button>
            </section>
          )}
        </>
      )}

      {!data && (
        <section className="welcome-panel panel">
          <div className="welcome-icon">JSON</div>
          <h2>Planungsdaten laden</h2>
          <p>Nutze oben die Dateiverwaltung, um eine eigene JSON-Datei zu öffnen oder die Beispieldaten auszuprobieren.</p>
        </section>
      )}
    </main>
  );
}

export default App;
