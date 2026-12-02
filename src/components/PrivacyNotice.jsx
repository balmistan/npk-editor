export default function PrivacyNotice() {
  return (
    <section className="privacy-panel" aria-labelledby="privacy-title">
      <div>
        <p className="eyebrow">DATENSCHUTZ</p>
        <h2 id="privacy-title">Deine Daten bleiben lokal</h2>
        <p>Deine JSON-Dateien werden direkt in deinem Browser verarbeitet. Die Anwendung überträgt die ausgewählten JSON-Dateien nicht an einen App-Server. Gespeicherte Versionen liegen im lokalen Browserspeicher (IndexedDB).</p>
        <p><strong>Wichtiger Hinweis:</strong> Wenn du Browserdaten bzw. Website-Daten löschst, können gespeicherte Daten und Versionen verloren gehen. Bei einem Browser- oder Gerätewechsel werden sie nicht automatisch übertragen.</p>
        <p>Bitte lade wichtige Änderungen regelmäßig über <strong>„JSON herunterladen“</strong> herunter und bewahre eine Sicherungskopie auf.</p>
      </div>
    </section>
  );
}
