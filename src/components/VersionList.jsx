export default function VersionList({
  versions,
  currentVersionId,
  hasUnsavedChanges,
  onOpen,
  onDelete,
}) {
  if (versions.length === 0) return null;

  return (
    <section className="panel versions-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">LOKALER SPEICHER</p>
          <h2>Meine Dateien</h2>
        </div>
        <span className="count-badge">{versions.length} Versionen</span>
      </div>
      <div className="versions-list">
        {versions.map(version => (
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
              <button className="button button-secondary" onClick={() => onOpen(version.id)}>
                Öffnen
              </button>
              <button className="button button-delete" onClick={() => onDelete(version.id, version.fileName)}>
                Löschen
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
