import CodeMirror from '@uiw/react-codemirror';
import { json } from '@codemirror/lang-json';

export default function JsonEditorPanel({ value, onChange, onSave }) {
  return (
    <section className="panel json-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">ERWEITERT</p>
          <h2>JSON direkt bearbeiten</h2>
        </div>
      </div>
      <div className="json-editor">
        <CodeMirror
          value={value}
          height="420px"
          extensions={[json()]}
          onChange={onChange}
          basicSetup={{
            lineNumbers: true,
            foldGutter: true,
            highlightActiveLine: true,
            bracketMatching: true,
            closeBrackets: true,
            autocompletion: true,
            indentOnInput: true,
            tabSize: 2,
          }}
          aria-label="JSON-Daten bearbeiten"
        />
      </div>
      <button className="button button-secondary" onClick={onSave}>
        JSON prüfen und übernehmen
      </button>
    </section>
  );
}
