import test from 'node:test';
import assert from 'node:assert/strict';
import { validatePlanData, normalizePlanData } from '../src/services/planService.js';
import { MAX_JSON_FILE_SIZE, readJsonFile } from '../src/services/jsonService.js';

const validPlan = {
  montagtabelle: [
    [
      [['INFO MONTAG TABELLE 1 : Test']],
      ['1', 'Aktivität', ['07:00-08:00', 'blue'], 'Team', '101'],
    ],
  ],
};

test('accepts a valid plan with an information row and activity', () => {
  assert.doesNotThrow(() => validatePlanData(validPlan));
});

test('rejects a non-object JSON root', () => {
  assert.throws(() => validatePlanData([]), /JSON-Wurzel/);
});

test('rejects a day whose table list is not an array', () => {
  assert.throws(() => validatePlanData({ montagtabelle: {} }), /Tabellenliste/);
});

test('rejects a malformed activity row', () => {
  const malformed = { montagtabelle: [[['1', 'Aktivität', '07:00', 'Team', '101']]] };
  assert.throws(() => validatePlanData(malformed), /Ungültige Aktivität/);
});

test('normalizes activity fields without changing the source object', () => {
  const source = {
    montagtabelle: [[['1', 'Aktivität', ['07:00', 'blue'], 12, 34]]],
  };
  const normalized = normalizePlanData(source);
  assert.equal(normalized.montagtabelle[0][0][3], '12');
  assert.equal(normalized.montagtabelle[0][0][4], '34');
  assert.equal(source.montagtabelle[0][0][3], 12);
});

test('reads valid JSON files', async () => {
  const file = { size: 2, text: async () => '{"ok":true}' };
  assert.deepEqual(await readJsonFile(file), { ok: true });
});

test('rejects files larger than 2 MB before reading them', async () => {
  let wasRead = false;
  const file = {
    size: MAX_JSON_FILE_SIZE + 1,
    text: async () => { wasRead = true; return '{}'; },
  };
  await assert.rejects(readJsonFile(file), /maximal 2 MB/);
  assert.equal(wasRead, false);
});
