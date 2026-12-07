import Link from 'next/link';
import { WorkflowOverview, WorkflowExamples } from './WorkflowOverview';
import type { Locale } from '@/lib/types';
import { tr } from '@/lib/i18n';
import { workflowIds, workflowNames, workflowGoals, workflowPath, wording } from '@/lib/workflow-guides';

export function WorkflowLibrary({ locale }: { locale: Locale }) {
  return <section className="workflow-library" aria-labelledby="workflow-library-title">
    <p className="eyebrow">{tr(locale, "Fortgeschritten · Verbindungen & Verantwortung", "Advanced · Connections & responsibility")}</p>
    <h2 id="workflow-library-title">{tr(locale, 'Verbinde deine Website mit deiner Arbeit', 'Connect your website to your work')}</h2>
    <p>{tr(locale, 'Wähle den Ablauf, den du verbessern möchtest. Für deine DIY-Website oder eine Website, die du schon hast.', 'Choose the process you want to improve. For your DIY website or a website you already have.')}</p>
    <p>{tr(locale, 'Hier arbeitest du mit echten Geschäftsabläufen. Du beschreibst, prüfst und entscheidest; deine KI hilft bei der technischen Umsetzung. Plane Zeit für Tests, Freigaben und die laufende Betreuung ein.', 'Here you work with real business processes. You describe, check and decide; your AI helps with implementation. Allow time for testing, approvals and ongoing oversight.')}</p>
    <WorkflowOverview locale={locale} />
    <div className="workflow-cards">{workflowIds.map((id, i) => <article key={id}>
      <div className="workflow-symbol" aria-hidden="true">{['▦', '↳', '☷'][i]}</div>
      <h3>{wording(locale, workflowNames[id])}</h3>
      <p>{wording(locale, workflowGoals[id])}</p>
      <WorkflowExamples locale={locale} id={id} />
      <Link className="button primary" href={workflowPath(locale, id)}>{tr(locale, 'Anleitung öffnen', 'Open guide')} →</Link>
    </article>)}</div>
  </section>;
}
