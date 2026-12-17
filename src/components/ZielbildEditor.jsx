import { useMemo, useState } from 'react';
import ZielbildForm from './ZielbildForm';
import ZielbildPreviewTable from './ZielbildPreviewTable';

function normalizeDescription(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return {
      be1: String(value.be1 ?? ''),
      be2: String(value.be2 ?? ''),
      be3: String(value.be3 ?? ''),
      be4: String(value.be4 ?? ''),
    };
  }
  return { be1: '', be2: '', be3: String(value ?? ''), be4: '' };
}

export default function ZielbildEditor({ zielbild = {}, onChange }) {
  const [selectedCode, setSelectedCode] = useState(null);
  const [searchCode, setSearchCode] = useState('');
  const [error, setError] = useState('');
  const entries = Object.entries(zielbild);

  const filteredEntries = useMemo(() => {
    const query = searchCode.trim().toLocaleLowerCase();
    if (!query) return entries;
    return entries.filter(([code]) => code.toLocaleLowerCase().includes(query));
  }, [entries, searchCode]);

  const selectedEntry = selectedCode !== null && Object.hasOwn(zielbild, selectedCode)
    ? [selectedCode, zielbild[selectedCode]]
    : null;

  function updateEntry(oldCode, field, value) {
    const nextCode = field === 'code' ? String(value) : oldCode;
    if (field === 'code' && nextCode !== oldCode && Object.hasOwn(zielbild, nextCode)) {
      setError('Dieser Code ist bereits vorhanden.');
      return;
    }

    const next = {};
    for (const [code, description] of entries) {
      const codeToSave = code === oldCode ? nextCode : code;
      const normalized = normalizeDescription(description);
      if (code === oldCode && field !== 'code') normalized[field] = String(value);
      next[codeToSave] = normalized;
    }

    setError('');
    onChange(next);
    if (field === 'code') setSelectedCode(nextCode);
  }

  function addEntry() {
    const numericCodes = entries.map(([code]) => Number(code)).filter(Number.isFinite);
    let nextCode = String(Math.max(200, ...numericCodes) + 1);
    while (Object.hasOwn(zielbild, nextCode)) nextCode = String(Number(nextCode) + 1);

    onChange({ ...zielbild, [nextCode]: { be1: '', be2: '', be3: '', be4: '' } });
    setSearchCode('');
    setSelectedCode(nextCode);
    setError('');
  }

  function removeEntry() {
    if (selectedCode === null) return;
    const next = { ...zielbild };
    delete next[selectedCode];
    onChange(next);
    setSelectedCode(null);
    setError('');
  }

  function updateSelectedDescription(field, value) {
    if (selectedCode !== null) updateEntry(selectedCode, field, value);
  }

  return (
    <section className="panel zielbild-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">NPK-DATEN</p>
          <h2>Zielbilder bearbeiten</h2>
        </div>
        <span className="count-badge">{filteredEntries.length} / {entries.length} Codes</span>
      </div>

      <p className="zielbild-description">
        Die Tabelle zeigt eine Vorschau aller Zielbilder. Eine Zeile auswählen, um BE1 bis BE4 zu bearbeiten.
      </p>

      <ZielbildPreviewTable
        entries={filteredEntries}
        selectedCode={selectedCode}
        onSelect={code => {
          setSelectedCode(code);
          setError('');
        }}
        searchCode={searchCode}
        onSearchChange={value => setSearchCode(value)}
        onResetSearch={() => setSearchCode('')}
        onAdd={addEntry}
      />

      {error && <p className="zielbild-error" role="alert">{error}</p>}

      {selectedEntry ? (
        <ZielbildForm
          code={selectedEntry[0]}
          description={normalizeDescription(selectedEntry[1])}
          onChange={updateSelectedDescription}
          onCodeChange={value => updateEntry(selectedEntry[0], 'code', value)}
          onRemove={removeEntry}
        />
      ) : (
        <p className="empty-editor zielbild-no-selection">
          Ein Zielbild in der Tabelle auswählen, um das Bearbeitungsformular zu öffnen.
        </p>
      )}
    </section>
  );
}
