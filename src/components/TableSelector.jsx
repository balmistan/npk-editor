export default function TableSelector({ tables, selectedTable, getTableLabel, onChange }) {
  return (
    <div className="field table-picker">
      <label id="table-select-label">Tabelle</label>
      <button
        type="button"
        className="table-picker-trigger"
        aria-labelledby="table-select-label"
        aria-expanded={onChange.isOpen}
        onClick={onChange.toggle}
      >
        <span>{getTableLabel(tables[selectedTable], selectedTable)}</span>
        <span className="table-picker-arrow" aria-hidden="true">▾</span>
      </button>
      {onChange.isOpen && (
        <div className="table-picker-menu" role="listbox" aria-label="Tabelle auswählen">
          {tables.map((table, index) => (
            <button
              type="button"
              key={index}
              className={`table-picker-option ${selectedTable === index ? 'active' : ''}`}
              role="option"
              aria-selected={selectedTable === index}
              onClick={() => onChange.select(index)}
            >
              {getTableLabel(table, index)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
