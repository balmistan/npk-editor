import { useState } from 'react';

const DESCRIPTION_FIELDS = [
  { key: 'be1', label: 'BE1 – Kategorie' },
  { key: 'be2', label: 'BE2 – Leistungsbereich' },
  { key: 'be3', label: 'BE3 – Aufgabenbeschreibung' },
  { key: 'be4', label: 'BE4 – Erwartetes Qualitätsziel' },
];

export default function ZielbildForm({ code, description, onChange, onCodeChange, onRemove }) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <section className="zielbild-form">
      <div className="zielbild-form-heading">
        <div>
          <p className="eyebrow">AUSGEWÄHLTES ZIELBILD</p>
          <h3>Zielbild {code} bearbeiten</h3>
        </div>
        <span className="selected-indicator">{code}</span>
      </div>

      <div className="zielbild-form-code field">
        <label htmlFor="zielbild-edit-code">Zielbild-Code</label>
        <input id="zielbild-edit-code" value={code} onChange={event => onCodeChange(event.target.value)} />
      </div>

      <div className="zielbild-form-fields">
        {DESCRIPTION_FIELDS.map(field => (
          <div className="field zielbild-form-field" key={field.key}>
            <label htmlFor={`zielbild-edit-${field.key}`}>{field.label}</label>
            <textarea
              id={`zielbild-edit-${field.key}`}
              rows={field.key === 'be4' ? 4 : 3}
              value={description[field.key]}
              onChange={event => onChange(field.key, event.target.value)}
            />
          </div>
        ))}
      </div>

      <div className="zielbild-form-footer">
        <button className="button button-delete" type="button" onClick={() => setConfirmDelete(true)}>
          Zielbild entfernen
        </button>
      </div>

      {confirmDelete && (
        <div className="dialog-backdrop" onMouseDown={event => {
          if (event.target === event.currentTarget) setConfirmDelete(false);
        }}>
          <section className="app-dialog" role="alertdialog" aria-modal="true" aria-labelledby="zielbild-delete-title">
            <div className="dialog-icon dialog-icon-warning" aria-hidden="true">?</div>
            <div className="dialog-content">
              <h2 id="zielbild-delete-title">Zielbild entfernen?</h2>
              <p>Der gesamte Eintrag mit dem Code „{code}“ einschließlich BE1 bis BE4 wird aus dem JSON entfernt. Zugeordnete Aufgaben behalten ihren Code.</p>
            </div>
            <div className="dialog-actions">
              <button className="button button-secondary" type="button" onClick={() => setConfirmDelete(false)}>Abbrechen</button>
              <button className="button button-delete" type="button" onClick={onRemove}>Zielbild entfernen</button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
