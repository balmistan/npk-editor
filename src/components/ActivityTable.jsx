export default function ActivityTable({ availableDays, selectedDay, selectedTable, infoRow, activities, selectedRow, onSelectRow, getInfoText, getColorLabel }) {
  return (
    <section className="panel activity-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">{availableDays.find(day => day.key === selectedDay)?.label}</p>
          <h2>Tabelle {selectedTable + 1}{infoRow ? `: ${getInfoText(infoRow)}` : ''}</h2>
        </div>
        <div className="activity-heading-actions">
          <span className="count-badge">{activities.length} Aktivitäten</span>
          <div className="row-move-actions" aria-label="Zeilen verschieben">
            <span className="action-group-label">Zeile verschieben</span>
            <button type="button" className="button button-secondary button-icon" disabled title="Funktion in Vorbereitung" aria-label="Zeile nach oben verschieben">
              <span aria-hidden="true">↑</span>
            </button>
            <button type="button" className="button button-secondary button-icon" disabled title="Funktion in Vorbereitung" aria-label="Zeile nach unten verschieben">
              <span aria-hidden="true">↓</span>
            </button>
          </div>
        </div>
      </div>

      {infoRow && (
        <div className="info-row">
          <span className="info-label">Schichtinformation</span>
          <strong>{getInfoText(infoRow)}</strong>
        </div>
      )}

      <div className="table-scroll">
        <table className="activity-table">
          <thead>
            <tr>
              <th>Ort</th>
              <th>Aktivität</th>
              <th>Uhrzeit</th>
              <th>Farbe</th>
              <th>Schicht</th>
              <th>Code</th>
            </tr>
          </thead>
          <tbody>
            {activities.map(({ row, index }) => (
              <tr
                key={index}
                className={selectedRow === index ? 'selected' : ''}
                onClick={() => onSelectRow(index)}
                tabIndex={0}
                onKeyDown={event => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelectRow(index);
                  }
                }}
              >
                <td>{row[0] || '–'}</td>
                <td className="activity-name">{row[1]}</td>
                <td className="nowrap">{Array.isArray(row[2]) ? row[2][0] : '–'}</td>
                <td>
                  <span className={`color-dot color-${String(row[2]?.[1] || '').toLowerCase()}`} />
                  {getColorLabel(row[2]?.[1])}
                </td>
                <td>{String(row[3] ?? '')}</td>
                <td>{String(row[4] ?? '')}</td>
              </tr>
            ))}
            {activities.length === 0 && (
              <tr><td colSpan="6" className="empty-state">Keine Aktivitäten in dieser Tabelle.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
