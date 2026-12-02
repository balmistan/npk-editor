export default function DaySelector({ availableDays, selectedDay, onChange }) {
  const selectedLabel = availableDays.find(day => day.key === selectedDay)?.label ?? 'Wochentag wählen';

  return (
    <div className="field day-picker">
      <label id="day-select-label">Wochentag</label>
      <button
        type="button"
        className="table-picker-trigger"
        aria-labelledby="day-select-label"
        aria-expanded={onChange.isOpen}
        onClick={onChange.toggle}
      >
        <span>{selectedLabel}</span>
        <span className="table-picker-arrow" aria-hidden="true">▾</span>
      </button>
      {onChange.isOpen && (
        <div className="table-picker-menu" role="listbox" aria-label="Wochentag auswählen">
          {availableDays.map(day => (
            <button
              type="button"
              key={day.key}
              className={`table-picker-option ${selectedDay === day.key ? 'active' : ''}`}
              role="option"
              aria-selected={selectedDay === day.key}
              onClick={() => onChange.select(day.key)}
            >
              {day.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
