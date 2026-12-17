const PREVIEW_FIELDS = [
  { key: 'be1', label: 'BE1' },
  { key: 'be2', label: 'BE2' },
  { key: 'be3', label: 'BE3' },
  { key: 'be4', label: 'BE4' },
];

export default function ZielbildPreviewTable({
  entries,
  selectedCode,
  onSelect,
  searchCode,
  onSearchChange,
  onResetSearch,
  onAdd,
}) {
  return (
    <>
      <div className="zielbild-search">
        <label htmlFor="zielbild-code-search">Code suchen</label>
        <div className="zielbild-search-control">
          <input
            id="zielbild-code-search"
            type="search"
            value={searchCode}
            placeholder="Code eingeben, z. B. F2"
            onChange={event => onSearchChange(event.target.value)}
          />
          {searchCode && (
            <button className="button button-secondary" type="button" onClick={onResetSearch}>
              Zurücksetzen
            </button>
          )}
        </div>
      </div>

      <div className="zielbild-preview-scroll">
        <table className="zielbild-preview-table">
          <thead>
            <tr>
              <th scope="col">Code</th>
              {PREVIEW_FIELDS.map(field => <th scope="col" key={field.key}>{field.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {entries.map(([code, value]) => {
              const description = value && typeof value === 'object'
                ? value
                : { be1: '', be2: '', be3: value ?? '', be4: '' };
              return (
                <tr
                  key={code}
                  className={selectedCode === code ? 'selected' : ''}
                  onClick={() => onSelect(code)}
                  onKeyDown={event => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onSelect(code);
                    }
                  }}
                  tabIndex={0}
                  aria-selected={selectedCode === code}
                  title={`Zielbild ${code} bearbeiten`}
                >
                  <th scope="row">{code}</th>
                  {PREVIEW_FIELDS.map(field => (
                    <td key={field.key} title={String(description[field.key] ?? '')}>
                      <span className="zielbild-preview-cell">
                        {String(description[field.key] ?? '') || <span className="zielbild-preview-empty">–</span>}
                      </span>
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {entries.length === 0 && (
        <p className="empty-editor">Kein Zielbild-Code für diese Suche gefunden.</p>
      )}

      <div className="zielbild-preview-actions">
        <span className="zielbild-preview-hint">Eine Zeile auswählen, um das Zielbild zu bearbeiten.</span>
        <button className="button button-secondary" type="button" onClick={onAdd}>
          + Zielbild hinzufügen
        </button>
      </div>
    </>
  );
}
