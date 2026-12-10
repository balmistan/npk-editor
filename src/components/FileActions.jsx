export default function FileActions({ onFileChange, onExampleLoad }) {
  return (
    <section className="panel file-actions-panel">
      <div className="file-actions-heading">
        <div>
          <p className="eyebrow">DATEIVERWALTUNG</p>
          <h2>Datei öffnen</h2>
          <p>Wähle eine eigene JSON-Datei oder eines der Beispiele.</p>
        </div>
      </div>
      <div className="file-actions">
        <label className="button button-primary upload-button">
          JSON-Datei auswählen
          <input
            type="file"
            accept=".json,application/json"
            onChange={onFileChange}
            hidden
          />
        </label>
        <button className="button button-example" type="button" onClick={() => onExampleLoad('cleaning')}>
          Reinigungsplan laden
        </button>
        <button className="button button-example" type="button" onClick={() => onExampleLoad('warehouse')}>
          Lagerverwaltung laden
        </button>
      </div>
    </section>
  );
}
