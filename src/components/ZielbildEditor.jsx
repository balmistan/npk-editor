import { useState } from 'react';

export default function ZielbildEditor({ zielbild = {}, onChange }) {
  const [pendingDelete, setPendingDelete] = useState(null);
  const [error, setError] = useState('');

  const entries = Object.entries(zielbild);

  function updateEntry(oldCode, field, value) {
    const next = {};
    for (const [code, description] of entries) {
      const nextCode = field === 'code' && code === oldCode ? String(value) : code;
      if (field === 'description' && code === oldCode) {
        next[nextCode] = String(value);
      } else {
        next[nextCode] = description;
      }
    }

    if (field === 'code' && value !== oldCode && Object.hasOwn(zielbild, String(value))) {
      setError('Dieser Code ist bereits vorhanden.');
      return;
    }

    setError('');
    onChange(next);
  }

  function addEntry() {
    const numericCodes = entries.map(([code]) => Number(code)).filter(Number.isFinite);
    let nextCode = String(Math.max(200, ...numericCodes) + 1);
    while (Object.hasOwn(zielbild, nextCode)) {
      nextCode = String(Number(nextCode) + 1);
    }
    onChange({ ...zielbild, [nextCode]: '' });
    setError('');
  }

  function removeEntry(code) {
    const next = { ...zielbild };
    delete next[code];
    onChange(next);
    setPendingDelete(null);
  }

  return (
    <section className="panel zielbild-panel">
      <div className="section-heading">
        <h2>Zielbild bearbeiten</h2>
        <span className="count-badge">{entries.length} Einträge</span>
      </div>

      <p className="zielbild-description">
        Codes und Beschreibungen manuell bearbeiten. Der Code wird in der jeweiligen Aufgabe eingetragen.
      </p>

      <div className="zielbild-list">
        {entries.map(([code, description], index) => (
          <div className="zielbild-entry" key={index}>
            <div className="field zielbild-code-field">
              <label htmlFor={`zielbild-code-${index}`}>Code</label>
              <input
                id={`zielbild-code-${index}`}
                value={code}
                onChange={event => updateEntry(code, 'code', event.target.value)}
              />
            </div>
            <div className="field zielbild-text-field">
              <label htmlFor={`zielbild-text-${index}`}>Beschreibung</label>
              <input
                id={`zielbild-text-${index}`}
                value={String(description ?? '')}
                onChange={event => updateEntry(code, 'description', event.target.value)}
              />
            </div>
            <button
              className="button button-delete zielbild-delete"
              type="button"
              aria-label={`Zielbild ${code} entfernen`}
              onClick={() => setPendingDelete(code)}
            >
              Entfernen
            </button>
          </div>
        ))}
      </div>

      {entries.length === 0 && <p className="empty-editor">Noch keine Zielbilder vorhanden.</p>}
      {error && <p className="zielbild-error" role="alert">{error}</p>}

      <button className="button button-secondary" type="button" onClick={addEntry}>
        + Zielbild hinzufügen
      </button>

      {pendingDelete !== null && (
        <div className="dialog-backdrop" onMouseDown={event => {
          if (event.target === event.currentTarget) setPendingDelete(null);
        }}>
          <section className="app-dialog" role="alertdialog" aria-modal="true">
            <div className="dialog-icon dialog-icon-warning" aria-hidden="true">?</div>
            <div className="dialog-content">
              <h2>Zielbild entfernen?</h2>
              <p>Der Eintrag mit dem Code „{pendingDelete}“ wird aus dem JSON entfernt. Zugeordnete Aufgaben behalten ihren Code.</p>
            </div>
            <div className="dialog-actions">
              <button className="button button-secondary" type="button" onClick={() => setPendingDelete(null)}>Abbrechen</button>
              <button className="button button-delete" type="button" onClick={() => removeEntry(pendingDelete)}>Entfernen</button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
