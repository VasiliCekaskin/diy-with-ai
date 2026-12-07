import { tr } from '@/lib/i18n';
import type { Locale } from '@/lib/types';
import type { WorkflowId } from '@/lib/workflow-guides';

export function WorkflowOverview({ locale }: { locale: Locale }) {
  const l = (de: string, en: string) => tr(locale, de, en);
  return <details className="workflow-overview">
    <summary>{l('Warum diese Anleitungen anders funktionieren', 'Why these guides work differently')}</summary>
    <p>{l(
      'Kalender, CRM und Fachsoftware unterscheiden sich je nach Anbieter, Tarif und Einrichtung. Deshalb geben wir dir einen festen Ablauf und passende Prompts. Deine KI prüft die aktuellen Möglichkeiten deiner Werkzeuge und übersetzt sie in konkrete nächste Schritte.',
      'Calendars, CRMs and specialist software differ by provider, plan and setup. These guides give you a consistent process and focused prompts. Your AI checks what your tools currently support and turns that into concrete next steps.')}</p>
    <ol>
      <li>{l('Du beschreibst das Ergebnis und zeigst, wo du heute arbeitest.', 'You describe the outcome and show where you work today.')}</li>
      <li>{l('Deine KI klärt offene Fragen und schlägt die einfachste unterstützte Verbindung vor.', 'Your AI clarifies open questions and proposes the simplest supported connection.')}</li>
      <li>{l('Ihr baut einen kleinen Durchlauf mit erfundenen Daten und prüft das Ergebnis im Zielsystem.', 'Together you build one small flow with fictional data and check the result in the destination.')}</li>
      <li>{l('Du klärst rechtliche Fragen, gibst Änderungen frei und legst fest, wer den Betrieb überwacht.', 'You resolve legal questions, approve changes and decide who oversees operation.')}</li>
    </ol>
    <p>{l(
      'Auch bei einem komplizierten System bleibt die Aufgabe überschaubar: ein Schritt, ein überprüfbares Ergebnis, dann weiter. Bei fehlenden Zugängen oder unklaren Schnittstellen holst du den Anbieter oder eure IT dazu. Entscheidungen und offene Punkte bleiben im Projekt- und Betriebshandbuch festgehalten.',
      'Even with a complicated system, the task stays manageable: one step, one result you can check, then move on. For missing access or unclear interfaces, involve the provider or your IT team. Decisions and open questions stay recorded in the project notes and operations handbook.')}</p>
  </details>;
}

export function WorkflowExamples({ locale, id }: { locale: Locale; id: WorkflowId }) {
  const l = (de: string, en: string) => tr(locale, de, en);
  const examples = {
    bookings: [
      l('Beratungstermin auf der Website → vorhandener Outlook- oder Google-Kalender', 'Consultation on your website → existing Outlook or Google calendar'),
      l('Besichtigung anfragen → Kalender der zuständigen Person', 'Request a viewing → the responsible person’s calendar'),
      l('Termin verschieben → bestehenden Kalendereintrag aktualisieren', 'Reschedule an appointment → update the existing calendar entry'),
    ],
    'lead-handoff': [
      l('Angebot anfragen → Kontakt und Aufgabe in eurem CRM', 'Request a quote → contact and task in your CRM'),
      l('Supportformular → Ticket in eurem Helpdesk', 'Support form → ticket in your helpdesk'),
      l('Neue Anfrage → Eintrag in eurer gemeinsamen Arbeitsliste und Hinweis im Teamkanal', 'New inquiry → entry in your shared work list and an alert in your team channel'),
    ],
    'self-disclosure': [
      l('Eigene Finanzierungsfragen → Angaben im bestehenden Beratungsvorgang', 'Your financing questionnaire → information in the existing advisory case'),
      l('Kundenaufnahme → strukturierter Entwurf in eurer Fachsoftware', 'Client intake → structured draft in your specialist software'),
      l('Fehlende Angaben nachreichen → vorhandenen Vorgang zur Prüfung ergänzen', 'Submit missing information → supplement the existing case for review'),
    ],
  };
  return <div className="workflow-examples">
    <strong>{l('Mögliche Abläufe', 'Example workflows')}</strong>
    <ul>{examples[id].map(example => <li key={example}>{example}</li>)}</ul>
    <small>{l('Ob und wie das bei dir möglich ist, prüft ihr anhand deines Anbieters, Tarifs und deiner Berechtigungen.', 'Check whether and how each example is possible with your provider, plan and permissions.')}</small>
  </div>;
}
