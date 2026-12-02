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

export default function ActivityEditor({ row, onChange }) {
  const time = Array.isArray(row[2]) ? row[2][0] ?? '' : '';
  const color = Array.isArray(row[2]) ? row[2][1] ?? '' : '';

  return (
    <div className="edit-grid">
      <div className="field">
        <label htmlFor="edit-location">Ort / Bereich</label>
        <input id="edit-location" value={row[0] ?? ''} onChange={event => onChange(0, event.target.value)} />
      </div>

      <div className="field field-wide">
        <label htmlFor="edit-description">Aktivität / Beschreibung</label>
        <input id="edit-description" value={row[1] ?? ''} onChange={event => onChange(1, event.target.value)} />
      </div>

      <div className="field">
        <label htmlFor="edit-time">Uhrzeit</label>
        <input
          id="edit-time"
          value={time}
          placeholder="06:00-07:00"
          onChange={event => onChange(2, { time: event.target.value, color })}
        />
      </div>

      <div className="field">
        <label htmlFor="edit-color">Farbe</label>
        <select id="edit-color" value={color} onChange={event => onChange(2, { time, color: event.target.value })}>
          {!COLORS.includes(color) && color && <option value={color}>{color}</option>}
          {COLORS.map(option => <option key={option} value={option}>{getColorLabel(option)}</option>)}
        </select>
      </div>

      <div className="field">
        <label htmlFor="edit-shift">Schicht (immer Text)</label>
        <input id="edit-shift" value={String(row[3] ?? '')} onChange={event => onChange(3, event.target.value)} />
      </div>

      <div className="field">
        <label htmlFor="edit-code">Tätigkeitscode (immer Text)</label>
        <input id="edit-code" value={String(row[4] ?? '')} onChange={event => onChange(4, event.target.value)} />
      </div>
    </div>
  );
}
