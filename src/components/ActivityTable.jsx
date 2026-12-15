export default function ActivityTable({ availableDays, selectedDay, selectedTable, infoRow, activities, selectedRow, onSelectRow, getInfoText }) {
  const weekday = availableDays.find(day => day.key === selectedDay)?.label ?? '';
  const shortDay = weekday.slice(0, 2);

  let rowCountDown = 0;

  return (
    <section className="panel activity-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">{weekday}</p>
          <h2>Tabelle {selectedTable + 1}{infoRow ? `: ${getInfoText(infoRow)}` : ''}</h2>
        </div>
      </div>

      {infoRow && (
        <div className="info-row">
          <span className="info-label">Schichtinformation</span>
          <strong>{getInfoText(infoRow)}</strong>
        </div>
      )}

      <div className="table-wrapper">
        <table className="db-plan">
          <thead>
            <tr>
              <th colSpan={2}><span>Auftrag</span></th>
              <th><span>Zeitfenster</span></th>
              <th><span>{shortDay}</span></th>
              <th><span>Zielbild</span></th>
            </tr>
          </thead>
          <tbody>
            {activities.map(({ row, index }) => {
              if (rowCountDown > 0) rowCountDown--;

              const cells = [];
              const firstCell = String(row[0] ?? '');
              const hasNoMarker = !firstCell.includes('*');
              const hasMarkerOne = /\*1$/.test(firstCell);
              const combineFirstCell = hasNoMarker || hasMarkerOne;
              const firstCellText = (
                combineFirstCell ? firstCell.replace(/\*1$/, '') : firstCell.split('*')[0]
              ).trim();

              let normalizedCell = firstCell;
              if (firstCell !== '' && hasNoMarker) normalizedCell += '*1';

              const [firstText, rowSpanText = '1'] = normalizedCell.split('*');
              const rowSpan = Number.parseInt(rowSpanText, 10);

              if (Number.isInteger(rowSpan) && rowSpan > 1 && rowSpan <= 100) {
                cells.push(
                  <td key="place" rowSpan={rowSpan}>{firstText.trim()}</td>
                );
                // Tracks the remaining row span for the following table rows.
                // eslint-disable-next-line react-hooks/immutability
                rowCountDown = rowSpan;
              }

              if (
                rowSpanText !== '1' &&
                rowSpanText !== '' &&
                !Number.isInteger(rowSpan)
              ) {
                throw new Error(`Ungültiger Zeilenabstand in ${weekday}.`);
              }

              for (let cellIndex = 1; cellIndex < row.length; cellIndex++) {
                const cell = row[cellIndex];
                const cellKey = `cell-${cellIndex}`;

                if (cellIndex === 1) {
                  let cellText = cell === null || cell === undefined
                    ? ''
                    : typeof cell === 'object' ? JSON.stringify(cell) : String(cell);

                  if (combineFirstCell) {
                    cellText = `${firstCellText} ${cellText}`.trim();
                  }

                  cells.push(
                    <td key={cellKey} colSpan={rowCountDown === 0 ? 2 : undefined}>
                      {cellText}
                    </td>
                  );
                } else if (cellIndex === 2) {
                  const intervalText = String(cell?.[0] ?? '');
                  const color = String(cell?.[1] ?? '');
                  const match = intervalText.match(/^([\s\S]*?)([-–])([\s\S]*)$/);
                  cells.push(
                    <td key={cellKey} className="db-plan-centered" style={{
                      color: ['green', 'blue', 'orange', 'violet', 'black'].includes(color) ? color : 'black'
                    }}>
                      {match ? <>{match[1]}<br />{match[3]}</> : intervalText}
                    </td>
                  );
                } else {
                  const cellText = cell === null || cell === undefined
                    ? ''
                    : typeof cell === 'object' ? JSON.stringify(cell) : String(cell);

                  cells.push(
                    <td
                      key={cellKey}
                      className={cellIndex === 3 || cellIndex === 4 ? 'db-plan-centered' : undefined}
                      data-code={cellIndex === 4 ? String(cell ?? '') : undefined}
                      style={cellIndex === 4 ? {
                        color: 'blue',
                        textDecoration: 'underline',
                        cursor: 'pointer',
                        fontWeight: 700
                      } : undefined}
                    >
                      {cellText}
                    </td>
                  );
                }
              }

              return (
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
                  {cells}
                </tr>
              );
            })}
            {activities.length === 0 && (
              <tr><td colSpan={5} className="empty-state">Keine Aktivitäten in dieser Tabelle.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
