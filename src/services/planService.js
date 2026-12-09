export const DAYS = [
  { label: 'Montag', key: 'montagtabelle' },
  { label: 'Dienstag', key: 'dienstagtabelle' },
  { label: 'Mittwoch', key: 'mittwochtabelle' },
  { label: 'Donnerstag', key: 'donnerstagtabelle' },
  { label: 'Freitag', key: 'freitagtabelle' },
  { label: 'Samstag', key: 'samstagtabelle' },
  { label: 'Sonntag', key: 'sonntagtabelle' },
];

const COLOR_LABELS = {
  blue: 'Blau',
  green: 'Grün',
  orange: 'Orange',
  violet: 'Violett',
  black: 'Schwarz',
};

export function getColorLabel(color) {
  return COLOR_LABELS[String(color ?? '').toLowerCase()] ?? color ?? '–';
}

export function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function getInfoRowValue(row) {
  if (!Array.isArray(row)) return '';
  const firstCell = row[0];
  const value = Array.isArray(firstCell) ? firstCell[0] : firstCell;
  return typeof value === 'string' ? value.trim() : '';
}

export function isInfoRow(row) {
  return getInfoRowValue(row).toUpperCase().startsWith('INFO ');
}

export function getInfoText(row) {
  const value = getInfoRowValue(row);
  const colonIndex = value.indexOf(':');
  return colonIndex >= 0 ? value.slice(colonIndex + 1).trim() : '';
}

export function getTableLabel(table, index) {
  const descriptionRow = Array.isArray(table) ? table.find(isInfoRow) : null;
  const description = getInfoText(descriptionRow);
  return `Tabelle ${index + 1}${description ? `: ${description}` : ''}`;
}

export function normalizePlanData(source) {
  const data = cloneData(source);

  for (const day of DAYS) {
    const tables = data?.[day.key];
    if (!Array.isArray(tables)) continue;

    tables.forEach(table => {
      if (!Array.isArray(table)) return;

      table.forEach(row => {
        if (!Array.isArray(row) || isInfoRow(row) || row.length < 5) return;
        row[3] = String(row[3] ?? '');
        row[4] = String(row[4] ?? '');
      });
    });
  }

  return data;
}

export function validatePlanData(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Die JSON-Wurzel muss ein Objekt sein.');
  }

  const hasDay = DAYS.some(day => Array.isArray(data[day.key]));
  if (!hasDay) {
    throw new Error('Keine gültigen Tages-Tabellen gefunden.');
  }
}
