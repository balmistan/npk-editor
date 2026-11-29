export async function readJsonFile(file) {
  const text = await file.text();
  return JSON.parse(text);
}
