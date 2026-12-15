export const MAX_JSON_FILE_SIZE = 2 * 1024 * 1024;

export async function readJsonFile(file) {
  if (!file || typeof file.text !== 'function') {
    throw new Error('Keine gültige Datei ausgewählt.');
  }

  if (Number.isFinite(file.size) && file.size > MAX_JSON_FILE_SIZE) {
    throw new Error('Die JSON-Datei ist zu groß. Erlaubt sind maximal 2 MB.');
  }

  const text = await file.text();
  return JSON.parse(text);
}
