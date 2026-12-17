import { useState } from 'react';

const DESCRIPTION_FIELDS = [
  { key: 'be1', label: 'BE1 – Kategorie' },
  { key: 'be2', label: 'BE2 – Leistungsbereich' },
  { key: 'be3', label: 'BE3 – Aufgabenbeschreibung' },
  { key: 'be4', label: 'BE4 – Erwartetes Qualitätsziel' },
];

function normalizeDescription(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return {
      be1: String(value.be1 ?? ''),
      be2: String(value.be2 ?? ''),
      be3: String(value.be3 ?? ''),
      be4: String(value.be4 ?? ''),
    };
  }
  return { be1: '', be2: '', be3: String(value ?? ''), be4: '' };
}

export default function ZielbildEditor({ zielbild = {}, onChange }) {
  const [pendingDelete, setPendingDelete] = useState(null);
  const [error, setError] = useState('');
  const entries = Object.entries(zielbild);

  function updateEntry(oldCode, field, value) {
    const nextCode = field === 'code' ? String(value) : oldCode;
    if (field === 'code' && nextCode !== oldCode && Object.hasOwn(zielbild, nextCode)) {
      setError('Dieser Code ist bereits vorhanden.');
      return;
    }

    const next = {};
    for (const [code, description] of entries) {
      const codeToSave = code === oldCode ? nextCode : code;
      const normalized = normalizeDescription(description);
      if (code === oldCode && field !== 'code') normalized[field] = String(value);
      next[codeToSave] = normalized;
    }
    setError('');
    onChange(next);
  }

  function addEntry() {
    const numericCodes = entries.map(([code]) => Number(code)).filter(Number.isFinite);
    let nextCode = String(Math.max(200, ...numericCodes) + 1);
    while (Object.hasOwn(zielbild, nextCode)) nextCode = String(Number(nextCode) + 1);
    onChange({ ...zielbild, [nextCode]: { be1: '', be2: '', be3: '', be4: '' } });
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
        <div>
          <p className="eyebrow">NPK-DATEN</p>
          <h2>Zielbilder bearbeiten</h2>
        </div>
        <span className="count-badge">{entries.length} Einträge</span>
      </div>

      <p className="zielbild-description">
        Zielbild-Codes werden manuell in der jeweiligen Aufgabe eingetragen.
        Jedes Zielbild enthält die vier Beschreibungsfelder aus der offiziellen NPK-Datenstruktur.
      </p>

      <div className="zielbild-list">
        {entries.map(([code, value]) => {
          const description = normalizeDescription(value);
          return (
            <article className="zielbild-entry" key={code}>
              <div className="zielbild-entry-heading">
                <div className="field zielbild-code-field">
                  <label htmlFor={`zielbild-code-${code}`}>Zielbild-Code</label>
                  <input
                    id={`zielbild-code-${code}`}
                    value={code}
                    onChange={event => updateEntry(code, 'code', event.target.value)}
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

              <div className="zielbild-fields">
                {DESCRIPTION_FIELDS.map(field => (
                  <div className="field zielbild-description-field" key={field.key}>
                    <label htmlFor={`zielbild-${code}-${field.key}`}>{field.label}</label>
                    <textarea
                      id={`zielbild-${code}-${field.key}`}
                      rows={field.key === 'be4' ? 4 : 3}
                      value={description[field.key]}
                      onChange={event => updateEntry(code, field.key, event.target.value)}
                    />
                  </div>
                ))}
              </div>
            </article>
          );
        })}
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
