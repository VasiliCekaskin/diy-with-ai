'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { tr } from '@/lib/i18n';
import type { Locale } from '@/lib/types';
import { legalReviewLevel, initialWorkflow, parseWorkflow, workflowKey, workflowSteps, workflowNames, workflowGoals, workflowPath, workflowIds, stepNames, stepActions, checks, wording, workflowPrompt, type WorkflowId, type WorkflowState, type WorkflowStep } from '@/lib/workflow-guides';
import { WorkflowOverview, WorkflowExamples } from './WorkflowOverview';
import { TutorialLayout } from './TutorialLayout';
import { AgentStep, CopyBlock, SkipAiSetup } from './guide-ui';
import { StepDemo } from './StepDemo';
import { demoPrompt } from '@/lib/demos';

export function WorkflowGuide({ locale, id }: { locale: Locale; id: WorkflowId }) {
  const [state, setState] = useState<WorkflowState>(initialWorkflow);
  const [loaded, setLoaded] = useState(false);
  const [storageFailed, setStorageFailed] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [legalConfirmed, setLegalConfirmed] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const l = (de: string, en: string) => tr(locale, de, en);
  useEffect(() => {
    try { setState(parseWorkflow(JSON.parse(localStorage.getItem(workflowKey(id)) ?? 'null'))); }
    catch { setState(initialWorkflow()); }
    setLoaded(true);
  }, [id]);
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(workflowKey(id), JSON.stringify(state)); }
    catch { setStorageFailed(true); }
  }, [id, state, loaded]);
  const index = workflowSteps.indexOf(state.step);
  const complete = workflowSteps.every(s => state.done.includes(s));
  const next = workflowSteps[index + 1];
  function go(step: WorkflowStep) {
    setState(s => ({ ...s, step }));
    setConfirmed(false);
    setLegalConfirmed(false);
    requestAnimationFrame(() => { heading.current?.focus(); heading.current?.scrollIntoView({ block: 'start' }); });
  }
  function finishStep() {
    if (state.step === 'launch' && !legalConfirmed) return;
    setState(s => ({ ...s, done: s.done.includes(s.step) ? s.done : [...s.done, s.step] }));
    if (next) go(next);
  }
  function changeSetup(patch: Partial<WorkflowState>) {
    setState(s => ({ ...s, ...patch, done: [] }));
    setConfirmed(false);
    setLegalConfirmed(false);
  }
  const prompt = state.step === 'prepare' ? '' : workflowPrompt(locale, id, state.step, state);
  const reviewLevel = legalReviewLevel(id, state.step);
  const requiresLegalConfirmation = state.step === 'launch';
  const label = wording(locale, stepNames[state.step]);

  return <main id="main" className="guide page-width">
    <div className="guide-top">
      <Link href={'/' + locale + '/guides'}>← {l('Alle Anleitungen', 'All guides')}</Link>
      <p className="eyebrow">{l('Fortgeschritten · Website & Arbeitsabläufe', 'Advanced · Website & workflows')}</p>
      <h1>{wording(locale, workflowNames[id])}</h1>
      <p>{wording(locale, workflowGoals[id])}</p>
    </div>
    {!loaded ? <p role="status">{l('Fortschritt wird geladen …', 'Loading progress…')}</p> : <>
      {storageFailed && <p role="status">{l('Dein Fortschritt kann in diesem Browser gerade nicht gespeichert werden. Sichere dein Handbuch bei deinen Projektdateien.', 'This browser cannot currently save progress. Keep your handbook with your project files.')}</p>}
      <TutorialLayout locale={locale} steps={<nav className="stepper" aria-label={l('Schritte', 'Steps')}><ol>
        {workflowSteps.map((step, i) => <li key={step}><button type="button" className={state.step === step ? 'current' : ''} aria-current={state.step === step ? 'step' : undefined}
          disabled={i > 0 && !workflowSteps.slice(0, i).every(s => state.done.includes(s))}
          onClick={() => go(step)}><span className="step-dot" aria-hidden="true">{state.done.includes(step) ? '✓' : i + 1}</span><span className="step-label">{wording(locale, stepNames[step])}</span></button></li>)}
      </ol></nav>} information={<>
        <WorkflowOverview locale={locale} />
        <details><summary>{l('Was könnte ich verbinden?', 'What could I connect?')}</summary><WorkflowExamples locale={locale} id={id} /></details>
        <details><summary>{l('Was brauche ich?', 'What do I need?')}</summary>
          <p>{l('Eine Website, Zugang zum bestehenden Arbeitswerkzeug und eine Person, die Verbindungen und Änderungen freigeben darf. Die Verbindung kann je nach Anbieter ein kostenpflichtiges Konto oder Hilfe durch eure IT benötigen.', 'A website, access to the existing work tool, and someone authorized to approve connections and changes. Depending on the provider, the connection may require a paid plan or help from your IT team.')}</p>
          <Link href={'/' + locale + '/guides/ai-crash-course'}>{l('KI-Grundkurs öffnen', 'Open the AI basics course')}</Link>
        </details>
        <details><summary>{l('Wenn die Verbindung fehlt', 'If a connection is unavailable')}</summary><p>{l('Bleib beim Schritt „Verbindung wählen“. Lass dir einen manuellen Übergabeweg zeigen oder hole den Anbieter bzw. eure IT dazu. Erst fortfahren, wenn der gewählte Weg dein Problem löst.', 'Stay at “Choose the connection”. Ask for a manual handoff or involve the provider or your IT team. Continue once the chosen approach solves your problem.')}</p></details>
        <details><summary>{l('Quellen für die rechtliche Recherche', 'Sources for regulatory research')}</summary>
          <p>{l('EU-Ausgangspunkte, geprüft am 7. Dezember 2026. Deine KI muss die Anwendbarkeit und weitere Länder- und Branchenregeln aktuell recherchieren.', 'EU starting points, checked December 7, 2026. Your AI must research applicability and additional country and sector rules using current sources.')}</p>
          <ul><li><a href="https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/legal-grounds-processing-data_en">{l('EU-Kommission – Rechtsgrundlagen', 'European Commission – legal grounds')}</a></li><li><a href="https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/obligations_en">{l('EU-Kommission – Pflichten', 'European Commission – obligations')}</a></li></ul>
        </details>
        <details><summary>{l('Offizielle technische Grundlagen' , 'Official technical references')}</summary>
          <p>{l('Geprüft am 7. Dezember 2026. Die KI prüft zusätzlich die Dokumentation deines konkreten Werkzeugs.', 'Checked December 7, 2026. Your AI also checks the documentation for your specific tool.')}</p>
          <ul><li><a href="https://developers.google.com/workspace/calendar/api/guides/overview">Google Calendar API</a></li><li><a href="https://learn.microsoft.com/en-us/graph/api/resources/calendar?view=graph-rest-1.0">Microsoft Graph Calendar</a></li><li><a href="https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html">OWASP File Upload</a></li></ul>
        </details>
        <details><summary>{l('Etwas funktioniert nicht?', 'Something went wrong?')}</summary><p>{l('Pausiere den Ablauf. Beschreibe deiner KI, was du erwartet hast, was tatsächlich passiert ist und welche bereinigte Fehlermeldung du siehst. Nutze bis zur Klärung den vereinbarten manuellen Weg.', 'Pause the workflow. Tell your AI what you expected, what happened and the sanitized error message. Use the agreed manual path until resolved.')}</p></details>
      </>}>
        <section className="step-card">
          <h2 ref={heading} tabIndex={-1} className="workflow-heading">{label}</h2>
          <aside className="workflow-legal" data-level={reviewLevel} aria-label={l('Rechtlicher Prüfbedarf', 'Legal review needs')}>
            <strong>{reviewLevel === 'counsel' ? l('Rechtsberatung vor Umsetzung', 'Consult a lawyer before implementation') : reviewLevel === 'unknown' ? l('Rechtlicher Prüfbedarf noch ungeklärt', 'Legal review needs are still unresolved') : l('Rechtliche Prüfung erforderlich', 'Legal review required')}</strong>
            <p>{reviewLevel === 'counsel'
              ? l('Das kann erhebliche rechtliche Folgen für dein Unternehmen haben. Kontaktiere deinen Anwalt vor Veröffentlichung, Echtdatenabruf oder automatischer Übernahme in dein System.', 'This may have important legal consequences for your business. Contact your lawyer before publishing, fetching real data or automatically writing to your system.')
              : l('Daten erfassen, abrufen und weitergeben kann Pflichten auslösen. Lass deine KI die möglichen Regeln recherchieren und kläre Unsicherheiten mit deiner Rechtsberatung.', 'Collecting, fetching and sharing data can create obligations. Ask your AI to research potential rules and clarify uncertainties with your lawyer.')}</p>
            <small>{l('Vorläufiger Hinweis anhand von Anleitung und Schritt. Keine individuelle Risikoberechnung, Rechtsberatung oder Zusicherung der Rechtmäßigkeit. Die tatsächliche Bewertung hängt von deinem Betrieb und den betroffenen Ländern ab.', 'Preliminary cue based on this guide and step. It is not an individual risk calculation, legal advice or assurance of lawfulness. The actual assessment depends on your business and the countries involved.')}</small>
          </aside>
          <p className="lead">{wording(locale, stepActions[state.step])}</p>
          {state.step === 'prepare' ? <div className="workflow-setup">
            <label>{l('Deine Website', 'Your website')}<select value={state.origin} onChange={e => changeSetup({ origin: e.target.value as WorkflowState['origin'] })}>
              <option value="existing">{l('Meine vorhandene Website', 'My existing website')}</option><option value="diy">{l('Website aus der ersten Gruppe', 'Website from the first group')}</option>
            </select></label>
            <label>{l('Vorhandenes Zielwerkzeug (optional)', 'Existing destination tool (optional)')}<input maxLength={120} value={state.tool} placeholder={l('z. B. Outlook, Google Kalender oder euer CRM', 'e.g. Outlook, Google Calendar or your CRM')} onChange={e => changeSetup({ tool: e.target.value })} /></label>
            <label>{l('Computer', 'Computer')}<select value={state.os} onChange={e => changeSetup({ os: e.target.value as WorkflowState['os'] })}><option value="mac">Mac</option><option value="windows">Windows</option></select></label>
            <label>{l('Deine KI', 'Your AI')}<select value={state.agent} onChange={e => changeSetup({ agent: e.target.value as WorkflowState['agent'] })}><option value="codex">Codex</option><option value="claude">Claude</option></select></label>
            <p>{l('Öffne dein vorhandenes Projekt in deiner KI. Falls der Projektordner unklar ist, klärt der nächste Prompt das mit dir.', 'Open your existing project in your AI. If the project folder is unclear, the next prompt helps you find it.')}</p>
            <SkipAiSetup locale={locale} onSkip={() => { setShowSetup(false); finishStep(); }} />
            <button type="button" className="text-button" onClick={() => setShowSetup(!showSetup)}>{l('Hilfe beim Einrichten', 'Help with setup')}</button>
            {showSetup && <><p>{l('Die Einrichtung nutzt einen Übungsordner. Öffne anschließend dein bestehendes Projekt oder lass dessen Ordner im nächsten Schritt ermitteln.', 'Setup uses a practice folder. Afterwards open your existing project or identify its folder in the next step.')}</p><AgentStep locale={locale} s={{ os: state.os, agent: state.agent, installed: 'unsure' }} folder={state.origin === 'diy' ? 'my-website' : 'workflow-practice'} /></>}
          </div> : <>
            <CopyBlock locale={locale} label={label} text={prompt} />
            <StepDemo locale={locale} demo={demoPrompt({ locale, os: state.os, agent: state.agent }, label, prompt, {
              replies: [l('Ich lese zuerst die vorhandenen Projektunterlagen. Danach klären wir offene Fragen für diesen Schritt.', 'I will first read the existing project notes. Then we will clarify open questions for this step.')],
              doneCaption: l('Beispielansicht einer KI-Sitzung. Prüfe die Ergebnisse in deinen eigenen Werkzeugen.', 'Example AI session. Check the results in your own tools.'),
            })} />
          </>}
          {requiresLegalConfirmation && <div className="checklist"><label><input type="checkbox" checked={legalConfirmed} onChange={e => setLegalConfirmed(e.target.checked)} />{l('Meine Rechtsberatung hat die relevanten offenen Fragen vor dem Echtdatenbetrieb geklärt. Die Entscheidungen sind in LEGAL-REVIEW.md dokumentiert.', 'My lawyer has clarified the relevant open questions before real-data operation. The decisions are documented in LEGAL-REVIEW.md.')}</label></div>}
          <div className="checklist"><label><input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} />{wording(locale, checks[state.step])}</label></div>
          <div className="step-actions">
            {index > 0 && <button className="button secondary" onClick={() => go(workflowSteps[index - 1])}>{l('Zurück', 'Back')}</button>}
            <button className="button primary" disabled={!confirmed || (requiresLegalConfirmation && !legalConfirmed)} onClick={finishStep}>{next ? l('Bestätigt, weiter →', 'Confirmed, next →') : l('Betriebshandbuch abschließen', 'Complete the operations handbook')}</button>
          </div>
        </section>
        {complete && <section className="workflow-completion certificate-sheet">
          <p className="eyebrow">{l('Dein bestätigter Abschluss', 'Your confirmed completion')}</p>
          <h2>{l('Dein Ablauf hat jetzt ein Zuhause.', 'Your workflow now has a home.')}</h2>
          <p>{l('Du hast den Weg von der Website bis in deine Arbeitswerkzeuge aufgebaut und geprüft. Du weißt, wer übernimmt, wie Fehler auffallen und wie du den Ablauf pausierst.', 'You have built and checked the path from your website to your work tools. You know who takes over, how failures are noticed and how to pause the workflow.')}</p>
          <ul>{workflowSteps.map(s => <li key={s}>✓ {wording(locale, checks[s])}</li>)}</ul>
          <small>{l('Basierend auf deinen Bestätigungen in diesem Browser. Dieses Dokument bestätigt keine Rechtmäßigkeit oder behördliche Freigabe.', 'Based on your confirmations in this browser. This document does not certify lawfulness or regulatory approval.')}</small>
          <h3>{l('Deine Prompts zum Weiterarbeiten', 'Your prompts for ongoing work')}</h3>
          {workflowSteps.filter(s => s !== 'prepare').map(s => <details key={s}><summary>{wording(locale, stepNames[s])}</summary><CopyBlock locale={locale} label={wording(locale, stepNames[s])} text={workflowPrompt(locale, id, s, state)} /></details>)}
        </section>}
      </TutorialLayout>
      <nav className="workflow-related" aria-label={l('Weitere Abläufe', 'More workflows')}>{workflowIds.filter(other => other !== id).map(other => <Link key={other} href={workflowPath(locale, other)}>{wording(locale, workflowNames[other])} →</Link>)}</nav>
    </>}
  </main>;
}
