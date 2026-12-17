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

export function getTableLabel(table) {
  const descriptionRow = Array.isArray(table) ? table.find(isInfoRow) : null;
  const description = getInfoText(descriptionRow);
  return description;
}

export function normalizePlanData(source) {
  const data = cloneData(source);

  // Migrate the former station-specific key while keeping older JSON files compatible.
  if (!Object.hasOwn(data, 'arbeit-ort') && Object.hasOwn(data, 'bahnhof_ort')) {
    data['arbeit-ort'] = data.bahnhof_ort;
  }
  delete data.bahnhof_ort;

  // Migrate legacy single-string Zielbilder to the official four-field NPK structure.
  if (data.zielbild && typeof data.zielbild === 'object' && !Array.isArray(data.zielbild)) {
    data.zielbild = Object.fromEntries(
      Object.entries(data.zielbild).map(([code, value]) => {
        if (value && typeof value === 'object' && !Array.isArray(value)) {
          return [code, {
            be1: String(value.be1 ?? ''),
            be2: String(value.be2 ?? ''),
            be3: String(value.be3 ?? ''),
            be4: String(value.be4 ?? ''),
          }];
        }

        return [code, {
          be1: '',
          be2: '',
          be3: String(value ?? ''),
          be4: '',
        }];
      })
    );
  }

  for (const day of DAYS) {
    const tables = data?.[day.key];
    if (!Array.isArray(tables)) continue;

    tables.forEach(table => {
      if (!Array.isArray(table)) return;

      table.forEach(row => {
        if (!Array.isArray(row) || isInfoRow(row) || row.length < 5) return;
        row[0] = String(row[0] ?? '');
        row[1] = String(row[1] ?? '');
        row[2] = [
          String(row[2]?.[0] ?? ''),
          String(row[2]?.[1] ?? ''),
        ];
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

  const presentDays = DAYS.filter(day => Object.hasOwn(data, day.key));
  if (presentDays.length === 0) {
    throw new Error('Keine gültigen Tages-Tabellen gefunden.');
  }

  for (const day of presentDays) {
    const tables = data[day.key];

    if (!Array.isArray(tables) || tables.length === 0) {
      throw new Error(`Die Daten für ${day.label} müssen eine nicht leere Tabellenliste sein.`);
    }

    tables.forEach((table, tableIndex) => {
      if (!Array.isArray(table)) {
        throw new Error(`Tabelle ${tableIndex + 1} am ${day.label} muss ein Array sein.`);
      }

      table.forEach((row, rowIndex) => {
        if (!Array.isArray(row)) {
          throw new Error(`Zeile ${rowIndex + 1} in Tabelle ${tableIndex + 1} am ${day.label} muss ein Array sein.`);
        }

        if (isInfoRow(row)) return;

        if (row.length < 5 || !Array.isArray(row[2]) || row[2].length < 2) {
          throw new Error(`Ungültige Aktivität in Zeile ${rowIndex + 1}, Tabelle ${tableIndex + 1} am ${day.label}. Erwartet werden mindestens fünf Felder und ein Zeit/Farb-Array.`);
        }
      });
    });
  }
}
