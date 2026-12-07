'use client';

import { TutorialLayout } from './TutorialLayout';

import { useEffect, useRef, useState } from 'react';
import { FOLDER, agentName, terminalName } from '@/lib/guide';
import { tr } from '@/lib/i18n';
import {
  BASICS_STORAGE_KEY, appLinks, appName, basicsChecks, basicsStartCommand, basicsStepMeta, basicsSteps, checkPrompt, documentPrompt,
  firstJobPrompt, improvePrompt, initialBasicsGuide, interviewPrompt, isBasicsAnswered, letterPrompt, parseSavedBasics, photoPrompt,
  privacySteps, strongPrompt, weakPrompt, type BasicsAnswered, type BasicsSituation, type BasicsStepId, type SavedBasicsGuide,
} from '@/lib/basics-guide';
import { seoQuestions } from '@/lib/seo-guide';
import { demoAppInstall, demoAttachFile, demoPrompt, type DemoCtx } from '@/lib/demos';
import type { Locale } from '@/lib/types';
import { SeriesStrip } from './GuideSeries';
import { GuideDetails, GuideFaq, WhatsNext } from './GuideExtras';
import { StepDemo } from './StepDemo';
import { StepTimer } from './StepTimer';
import { stepMinutes, stepWeight } from '@/lib/timing';
import { DealStrip } from './TheDeal';
import { QuestStart } from './Compass';
import { SkipAiSetup, AgentStep, CopyBlock, Numbered, PromptIntro, Tip, type Part } from './guide-ui';
import { YouWillHave } from './Pitch';

const ctxOf = (locale: Locale, s: BasicsAnswered): DemoCtx => ({ locale, os: s.os, agent: s.agent });

/* ---------- small building blocks ---------- */

function LearnBox({ locale, items }: { locale: Locale; items: string[] }) {
  return <details className="learn-box chapter-context"><summary>{tr(locale, 'Das lernst du hier:', 'What you’ll learn here:')}</summary><ul>{items.map(i => <li key={i}>{i}</li>)}</ul></details>;
}

/** Tick-off list, saved in the browser. When everything is ticked, the lesson is really done. */
function Checklist({ locale, items, checks, onToggle }: { locale: Locale; items: { id: string; text: string }[]; checks: string[]; onToggle: (id: string) => void }) {
  const all = items.every(i => checks.includes(i.id));
  return (
    <div className="checklist" role="group" aria-label={tr(locale, 'Selbstcheck', 'Self-check')}>
      <strong>{tr(locale, 'Selbstcheck – hak ab, was du geschafft hast:', 'Self-check – tick what you’ve done:')}</strong>
      {items.map(i => {
        const on = checks.includes(i.id);
        return <label key={i.id} className={on ? 'ticked' : ''}><input type="checkbox" checked={on} onChange={() => onToggle(i.id)} /><span>{i.text}</span></label>;
      })}
      {all ? <p className="all-done">{tr(locale, 'Alles abgehakt – weiter zur nächsten Lektion!', 'All ticked – on to the next lesson!')}</p> : null}
    </div>
  );
}

/* ---------- step 0 ---------- */

function StartStep({ locale, situation, onChange }: { locale: Locale; situation: BasicsSituation; onChange: (s: BasicsSituation) => void }) {
  const q = seoQuestions(locale, { os: situation.os, agent: situation.agent, installed: null, site: null, platform: null });
  const agent = { ...q.agent, title: tr(locale, 'Mit welcher KI willst du lernen?', 'Which AI do you want to learn with?'),
    options: [
      { value: 'claude' as const, label: 'Claude', hint: tr(locale, 'Von Anthropic. Kostenlos zum Üben; für Lektion 4 und die weiteren Anleitungen brauchst du Claude Pro.', 'By Anthropic. Free for practising; for lesson 4 and the further guides you need Claude Pro.') },
      { value: 'codex' as const, label: 'ChatGPT', hint: tr(locale, 'Von OpenAI. Kostenlos zum Üben; für Lektion 4 (Codex) brauchst du ein ChatGPT-Abo, das Codex enthält.', 'By OpenAI. Free for practising; for lesson 4 (Codex) you need a ChatGPT plan that includes Codex.') },
    ] };
  return (
    <div className="questions">
      {[q.os, agent].map(question => (
        <fieldset key={question.key} className="question">
          <legend>{question.title}</legend>
          <div className="options count-2">
            {question.options.map(o => {
              const checked = situation[question.key as 'os' | 'agent'] === o.value;
              return (
                <label key={o.value} className={`option ${checked ? 'checked' : ''}`}>
                  <input type="radio" name={question.key} value={o.value} checked={checked} onChange={() => onChange({ ...situation, [question.key]: o.value })} />
                  <strong>{o.label}</strong>
                  {o.hint ? <small>{o.hint}</small> : null}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
      <p className="question-note">{tr(locale, 'Unsicher bei der KI? Nimm Claude – damit sind alle Beispiele hier gemacht. Du kannst später wechseln.', 'Not sure which AI? Pick Claude – all the examples here were made with it. You can switch later.')}</p>
    </div>
  );
}

/* ---------- lessons ---------- */

function AppLesson({ locale, s }: { locale: Locale; s: BasicsAnswered }) {
  const app = appName(s.agent);
  const links = appLinks[s.agent];
  const parts: Part[] = [
    { title: tr(locale, 'Kostenlos anfangen', 'Start for free'), skip: tr(locale, `Überspringen, wenn du schon ein ${app}-Konto hast.`, `Skip if you already have a ${app} account.`),
      body: <p>{tr(locale, `Zum Üben reicht der kostenlose Plan. Erst für Lektion 4 brauchst du ein Abo – das entscheidest du dann. `, `The free plan is enough for practising. You only need a paid plan for lesson 4 – you decide that then. `)}<a href={links.pricing} target="_blank" rel="noreferrer">{tr(locale, 'Preise ansehen ↗', 'See prices ↗')}</a></p> },
    { title: tr(locale, `${app} herunterladen und installieren`, `Download and install ${app}`), skip: tr(locale, `Überspringen, wenn die ${app}-App schon auf deinem Computer ist.`, `Skip if the ${app} app is already on your computer.`),
      body: <><p>{tr(locale, 'Nur von der offiziellen Seite herunterladen: ', 'Only download from the official page: ')}<a href={links.download} target="_blank" rel="noreferrer">{tr(locale, `${app} herunterladen ↗`, `Download ${app} ↗`)}</a>. {tr(locale, 'Es ist wie jedes andere Programm: herunterladen, öffnen, installieren.', 'It’s like any other program: download, open, install.')}</p><StepDemo locale={locale} demo={demoAppInstall(ctxOf(locale, s))} /></> },
    { title: tr(locale, 'Anmelden', 'Sign in'), skip: tr(locale, 'Überspringen, wenn du schon angemeldet bist.', 'Skip if you’re already signed in.'),
      body: <p>{tr(locale, 'Öffne die App und folge den Schritten auf dem Bildschirm: E-Mail-Adresse eingeben bzw. Konto anlegen und bestätigen. Kommt eine E-Mail mit einem Code oder Link, öffne dein Postfach und nutze ihn.', 'Open the app and follow the steps on screen: enter your email address or create an account and confirm it. If an email with a code or link arrives, open your inbox and use it.')}</p> },
    { title: tr(locale, 'Datenschutz einstellen', 'Set your privacy'), skip: tr(locale, 'Überspringen, wenn du das schon geprüft hast.', 'Skip if you’ve already checked this.'),
      body: <><p>{privacySteps(locale, s.agent)} {tr(locale, 'Die Menüs können sich ändern – findest du es nicht, frag die KI: „Wo schalte ich ab, dass meine Chats zum Training genutzt werden?“', 'Menus can change – if you can’t find it, ask the AI: “Where do I switch off that my chats are used for training?”')}</p><p className="muted">{tr(locale, 'Faustregel für immer: Keine Passwörter, Bankdaten oder Ausweise in den Chat.', 'Rule of thumb, forever: no passwords, bank details or ID documents in the chat.')}</p></> },
  ];
  return <>
    <LearnBox locale={locale} items={[tr(locale, `${app} sicher installieren`, `Install ${app} safely`), tr(locale, 'Anmelden und die erste Frage stellen', 'Sign in and ask your first question'), tr(locale, 'Deine Daten schützen', 'Protect your data')]} />
    <Numbered items={parts} />
  </>;
}

function AskLesson({ locale, s }: { locale: Locale; s: BasicsAnswered }) {
  const app = appName(s.agent);
  const parts: Part[] = [
    { title: tr(locale, 'Der Unterschied: schwach gegen stark', 'The difference: weak vs strong'),
      body: <><p>{tr(locale, `Füge beide nacheinander in ${app} ein (jeweils in einen neuen Chat) und vergleiche. Die starke Anfrage sagt: wer du bist, worum es geht, für wen, wie lang, welcher Ton.`, `Paste both into ${app} one after the other (each in a new chat) and compare. The strong request says: who you are, what it’s about, for whom, how long, which tone.`)}</p>
        <div className="compare"><CopyBlock locale={locale} label={tr(locale, 'Schwach', 'Weak')} text={weakPrompt(locale)} /><CopyBlock locale={locale} label={tr(locale, 'Stark', 'Strong')} text={strongPrompt(locale)} /></div></> },
    { title: tr(locale, 'Profi-Trick 1: Lass dich interviewen', 'Pro trick 1: let it interview you'),
      body: <><p>{tr(locale, 'Du musst nicht alles vorher wissen. Lass die KI fragen – das ist der wichtigste Trick dieser ganzen Seite, und alle weiteren Anleitungen nutzen ihn.', 'You don’t have to know everything up front. Let the AI ask – it’s the most important trick on this whole page, and every further guide uses it.')}</p><CopyBlock locale={locale} label={tr(locale, 'Interview', 'Interview')} text={interviewPrompt(locale)} /></> },
    { title: tr(locale, 'Profi-Trick 2: Nachbessern statt neu anfangen', 'Pro trick 2: improve instead of starting over'),
      body: <><p>{tr(locale, 'Das erste Ergebnis ist ein Entwurf. Sag einfach, was anders sein soll – im selben Chat.', 'The first result is a draft. Just say what should be different – in the same chat.')}</p><CopyBlock locale={locale} label={tr(locale, 'Nachbessern', 'Improve')} text={improvePrompt(locale)} /></> },
    { title: tr(locale, 'Profi-Trick 3: Die KI sich selbst prüfen lassen', 'Pro trick 3: make the AI check itself'),
      body: <><p>{tr(locale, 'KI klingt immer sicher – auch wenn sie rät. Frag nach, was sie ergänzt hat. Bei Wichtigem (Preise, Gesetze, Termine) schau zusätzlich an der offiziellen Quelle nach.', 'AI always sounds sure – even when it’s guessing. Ask what it added. For important things (prices, laws, dates) also check the official source.')}</p><CopyBlock locale={locale} label={tr(locale, 'Selbst prüfen', 'Self-check')} text={checkPrompt(locale)} /></> },
  ];
  return <>
    <LearnBox locale={locale} items={[tr(locale, 'Kontext geben: wer, was, für wen, wie', 'Give context: who, what, for whom, how'), tr(locale, 'Die KI dich fragen lassen', 'Let the AI ask you'), tr(locale, 'Ergebnisse verbessern und prüfen', 'Improve and check results')]} />
    <StepDemo locale={locale} demo={demoPrompt(ctxOf(locale, s), tr(locale, 'Interview', 'Interview'), interviewPrompt(locale), {
      replies: [tr(locale, 'Frage 1 von 5: Was macht dein Business, in einem Satz?', 'Question 1 of 5: what does your business do, in one sentence?')],
      youType: tr(locale, 'Wir streichen Wohnungen in Ratingen', 'We paint flats in Ratingen'),
      doneCaption: tr(locale, 'Nach 5 Fragen schreibt die KI den Text – nur mit deinen Fakten.', 'After 5 questions the AI writes the text – only with your facts.'),
    })} />
    <Numbered items={parts} />
    <Tip>{tr(locale, 'Merksatz: Sprich mit der KI wie mit einer klugen neuen Kollegin am ersten Tag. Sie weiß nichts über dich – aber alles andere.', 'Remember: talk to the AI like a smart new colleague on their first day. They know nothing about you – but everything else.')}</Tip>
  </>;
}

function FilesLesson({ locale, s }: { locale: Locale; s: BasicsAnswered }) {
  const parts: Part[] = [
    { title: tr(locale, 'Ein Foto abtippen lassen', 'Have a photo typed out'),
      body: <><p>{tr(locale, 'Fotografier einen handschriftlichen Zettel (z. B. eine Einkaufsliste) mit dem Handy und hol das Foto auf den Computer – so wie du Fotos auf einen USB-Stick kopierst. Dann:', 'Take a photo of a handwritten note (e.g. a shopping list) with your phone and get it onto your computer – the same way you copy photos to a USB stick. Then:')}</p><CopyBlock locale={locale} label={tr(locale, 'Foto abtippen', 'Type out photo')} text={photoPrompt(locale)} />
        <StepDemo locale={locale} demo={demoAttachFile(ctxOf(locale, s), tr(locale, 'zettel.jpg', 'note.jpg'), photoPrompt(locale), tr(locale, '• Milch • Brot • Farbe Weiß 10 l [?]', '• milk • bread • white paint 10 l [?]'))} /></> },
    { title: tr(locale, 'Einen Brief erklären lassen', 'Have a letter explained'), skip: tr(locale, 'Kein Brief zur Hand? Nimm irgendein PDF, z. B. eine Rechnung.', 'No letter to hand? Use any PDF, e.g. an invoice.'),
      body: <><p>{tr(locale, 'Gib der KI einen Brief als PDF oder Foto. Schwärze vorher Daten anderer Menschen. Fristen und Beträge prüfst du immer selbst im Original.', 'Give the AI a letter as a PDF or photo. First black out other people’s data. Always check deadlines and amounts yourself in the original.')}</p><CopyBlock locale={locale} label={tr(locale, 'Brief erklären', 'Explain letter')} text={letterPrompt(locale)} />
        <StepDemo locale={locale} folded demo={demoAttachFile(ctxOf(locale, s), tr(locale, 'brief.pdf', 'letter.pdf'), letterPrompt(locale), tr(locale, 'Die Stadtwerke wollen 48 € bis 15.01. (Seite 1, unten).', 'The utility wants €48 by 15 Jan (page 1, bottom).'))} /></> },
    { title: tr(locale, 'Eine Datei zurückbekommen', 'Get a file back'),
      body: <><p>{tr(locale, 'Die KI kann dir Dateien erstellen. Lade sie herunter und leg sie in einen eigenen Ordner, z. B. „KI-Übungen“ – damit du sie wiederfindest.', 'The AI can make files for you. Download them and put them in their own folder, e.g. “AI practice” – so you can find them again.')}</p><CopyBlock locale={locale} label={tr(locale, 'Checkliste als Datei', 'Checklist as a file')} text={documentPrompt(locale)} /></> },
  ];
  return <>
    <LearnBox locale={locale} items={[tr(locale, 'Fotos und PDFs an die KI geben', 'Give photos and PDFs to the AI'), tr(locale, 'Antworten am Original prüfen', 'Check answers against the original'), tr(locale, 'Dateien von der KI speichern und wiederfinden', 'Save files from the AI and find them again')]} />
    <Numbered items={parts} />
  </>;
}

function AgentLesson({ locale, s }: { locale: Locale; s: BasicsAnswered }) {
  const [skipSetup, setSkipSetup] = useState(false);
  const name = agentName(s.agent);
  const label = tr(locale, 'Prompt: Erste Aufgabe', 'Prompt: first task');
  return <>
    <LearnBox locale={locale} items={[
      tr(locale, `Was ${name} anders macht als die Chat-App: Es arbeitet direkt auf deinem Computer – legt Dateien an, installiert, klickt im Browser.`, `What ${name} does differently from the chat app: it works right on your computer – creates files, installs, clicks in the browser.`),
      tr(locale, 'Es einmal einrichten – danach ist es für alle weiteren Anleitungen bereit.', 'Set it up once – then it’s ready for every further guide.'),
      tr(locale, 'Erst lesen, dann erlauben.', 'Read first, then allow.'),
    ]} />
    <PromptIntro>{tr(locale, `Für diesen Schritt brauchst du ein Abo (Claude Pro bzw. ein ChatGPT-Abo mit Codex). Dein Arbeitsordner heißt „my-website“ – genau dort macht die nächste Anleitung weiter.`, `For this step you need a paid plan (Claude Pro or a ChatGPT plan with Codex). Your working folder is called “my-website” – that’s exactly where the next guide continues.`)}</PromptIntro>
    {skipSetup ? <button className="text-button" type="button" onClick={() => setSkipSetup(false)}>{tr(locale, 'Einrichtung anzeigen', 'Show setup')}</button> : <>
      <SkipAiSetup locale={locale} onSkip={() => setSkipSetup(true)} />
      <AgentStep locale={locale} s={{ os: s.os, agent: s.agent, installed: 'unsure' }} />
    </>}
    <h3 className="sub">{tr(locale, 'Deine erste Aufgabe', 'Your first task')}</h3>
    <p>{tr(locale, `Füge das bei ${name} im ${terminalName(locale, s.os)}-Fenster ein. Wenn ${name} um Erlaubnis fragt: lesen, dann erlauben.`, `Paste this into ${name} in the ${terminalName(locale, s.os)} window. When ${name} asks for permission: read, then allow.`)}</p>
    <CopyBlock locale={locale} label={label} text={firstJobPrompt(locale, s.os)} />
    <StepDemo locale={locale} demo={demoPrompt(ctxOf(locale, s), label, firstJobPrompt(locale, s.os), {
      replies: [tr(locale, 'Fertig: Ich habe ERSTE-SCHRITTE.md angelegt und den Ordner geöffnet.', 'Done: I created FIRST-STEPS.md and opened the folder.')],
      doneCaption: tr(locale, 'Die Datei liegt jetzt in deinem Ordner – erstellt von deiner KI.', 'The file is now in your folder – created by your AI.'),
    })} />
  </>;
}

/* ---------- the page ---------- */

export function BasicsGuide({ locale }: { locale: Locale }) {
  const [state, setState] = useState<SavedBasicsGuide>(initialBasicsGuide);
  const [loaded, setLoaded] = useState(false);
  const [finished, setFinished] = useState(false);
  const section = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try { const raw = window.localStorage.getItem(BASICS_STORAGE_KEY); if (raw) setState(parseSavedBasics(JSON.parse(raw))); } catch { /* fresh start */ }
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) { try { window.localStorage.setItem(BASICS_STORAGE_KEY, JSON.stringify(state)); } catch { /* private mode */ } } }, [state, loaded]);

  const s = state.situation;
  const ready = isBasicsAnswered(s);
  const index = basicsSteps.indexOf(state.step);
  const next = basicsSteps[index + 1];
  const meta = basicsStepMeta(locale, state.step);

  function scrollToSection() {
    const el = section.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 16, behavior: reduce ? 'auto' : 'smooth' });
  }
  function go(step: BasicsStepId, markDone = false) {
    setState(prev => ({ ...prev, step, done: markDone && !prev.done.includes(prev.step) ? [...prev.done, prev.step] : prev.done }));
    setFinished(false);
    scrollToSection();
  }
  function finish() {
    setState(prev => ({ ...prev, done: prev.done.includes('agent') ? prev.done : [...prev.done, 'agent'] }));
    setFinished(true);
    scrollToSection();
  }
  function toggle(id: string) {
    setState(prev => ({ ...prev, checks: prev.checks.includes(id) ? prev.checks.filter(c => c !== id) : [...prev.checks, id] }));
  }
  function reset() {
    if (!window.confirm(tr(locale, 'Alle Auswahlen und Häkchen auf dieser Seite zurücksetzen? (Auf deinem Computer wird nichts gelöscht.)', 'Reset all choices and ticks on this page? (Nothing on your computer is deleted.)'))) return;
    setState(initialBasicsGuide());
    setFinished(false);
  }

  const outcomes = [
    { icon: '💬', title: tr(locale, 'Deine KI-App, sicher eingerichtet', 'Your AI app, set up safely'), text: tr(locale, 'Installiert, angemeldet, Datenschutz eingestellt.', 'Installed, signed in, privacy set.') },
    { icon: '🎯', title: tr(locale, 'Fragen wie ein Profi', 'Asking like a pro'), text: tr(locale, 'Kontext geben, interviewen lassen, nachbessern, prüfen.', 'Give context, let it interview you, improve, check.') },
    { icon: '📎', title: tr(locale, 'Arbeit mit deinen Dateien', 'Working with your files'), text: tr(locale, 'Fotos abtippen, Briefe verstehen, Dateien zurückbekommen.', 'Type out photos, understand letters, get files back.') },
    { icon: '🛠', title: tr(locale, 'Eine KI, die für dich arbeitet', 'An AI that works for you'), text: tr(locale, 'Im Terminal eingerichtet, mit Browser – bereit für alle weiteren Anleitungen.', 'Set up in the terminal, with the browser – ready for every further guide.') },
  ];

  return (
    <main id="main" className="guide page-width">
      <div className="guide-top">
        <SeriesStrip locale={locale} current="basics" />
        <p className="eyebrow">{tr(locale, 'KI-Crashkurs · 4 Lektionen', 'AI crash course · 4 lessons')}</p>
        <h1>{tr(locale, 'KI wie ein Profi.', 'AI like a pro.')} <span>{tr(locale, 'Ohne Technik-Ahnung.', 'No tech skills needed.')}</span></h1>

      </div>

      <div ref={section} className="tutorial-anchor" />
      <TutorialLayout locale={locale} steps={
      <nav className="stepper" aria-label={tr(locale, 'Lektionen', 'Lessons')}>
        <ol>
          {basicsSteps.map((id, i) => {
            const enabled = id === 'start' || ready;
            const current = id === state.step && !finished;
            const done = state.done.includes(id);
            return (
              <li key={id} style={{ flexGrow: stepWeight("basics", id) }}>
                <button type="button" disabled={!enabled} aria-current={current ? 'step' : undefined} className={`${current ? 'current' : ''} ${done ? 'done' : ''}`} onClick={() => go(id)}>
                  <span className="step-dot" aria-hidden="true">{done ? '✓' : i}</span>
                  <span className="step-label">{basicsStepMeta(locale, id).short}</span><span className="step-min" aria-hidden="true">{stepMinutes("basics", id)}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
      } information={<>
        <details className="more-info">
          <summary>{tr(locale, 'Mehr zu dieser Anleitung: was du brauchst, was du bekommst, was es kostet', 'More about this guide: what you need, what you get, what it costs')}</summary>
        <p className="guide-intro">{tr(locale,
          'Wenn du Handyfotos auf einen USB-Stick kopieren kannst, schaffst du das hier. Du musst nichts verstehen – nur mitmachen. Jede Lektion sagt dir genau, was du tust, und woran du merkst, dass du fertig bist. Am Ende kannst du mehr als die meisten – und alles ist bereit für deine Website.',
          'If you can copy phone photos to a USB stick, you can do this. You don’t need to understand anything – just follow along. Every lesson tells you exactly what to do and how you know you’re done. At the end you can do more than most people – and everything is ready for your website.')}</p>
        <QuestStart locale={locale} guide="basics" />
          <DealStrip locale={locale} current="basics" />
          <GuideDetails locale={locale} current="basics" />
          <YouWillHave locale={locale} items={outcomes} />
        </details>      <WhatsNext locale={locale} current="basics" justFinished={finished} />
      <GuideFaq locale={locale} current="basics" />
      </>}>


      {finished && ready ? (
        <section className="step-card finished" aria-live="polite">
          <p className="stamp" aria-hidden="true">{tr(locale, 'Abgenommen', 'Signed off')}</p>
          <h2>{tr(locale, 'Du nutzt KI jetzt wie ein Profi.', 'You now use AI like a pro.')}</h2>
          <p className="lead">{tr(locale, 'Deine KI läuft im Ordner „my-website“ – genau dort startet die nächste Anleitung. Zum Wiederkommen:', 'Your AI runs in the “my-website” folder – exactly where the next guide starts. To come back:')}</p>
          <CopyBlock locale={locale} kind="command" label={tr(locale, 'Start-Befehl', 'Start command')} text={basicsStartCommand(s)} />
          <div className="step-actions"><button type="button" className="button secondary" onClick={() => go('agent')}>{tr(locale, '← Zurück zu Lektion 4', '← Back to lesson 4')}</button></div>
        </section>
      ) : (
        <section className="step-card" aria-labelledby="step-title">
          <p className="step-count">{state.step === 'start' ? tr(locale, 'Bevor es losgeht', 'Before we start') : tr(locale, `Lektion ${index} von 4`, `Lesson ${index} of 4`)}</p>
          <h2 id="step-title">{meta.title}</h2>
          {loaded && (state.step === 'start' || ready) ? <StepTimer locale={locale} guide="basics" step={state.step} stepTitle={meta.title} os={state.situation.os} agent={state.situation.agent} folder={FOLDER} /> : null}
          {!loaded ? null : state.step === 'start' ? (
            <>
              <p className="lead">{tr(locale, 'Zwei kurze Fragen, damit alles genau zu deinem Computer passt.', 'Two quick questions so everything fits your computer exactly.')}</p>
              <StartStep locale={locale} situation={s} onChange={situation => setState(prev => ({ ...prev, situation }))} />
            </>
          ) : !ready ? null : (
            <>
              {state.step === 'app' ? <AppLesson locale={locale} s={s} />
                : state.step === 'ask' ? <AskLesson locale={locale} s={s} />
                  : state.step === 'files' ? <FilesLesson locale={locale} s={s} />
                    : <AgentLesson locale={locale} s={s} />}
              <Checklist locale={locale} items={basicsChecks(locale, state.step, s)} checks={state.checks} onToggle={toggle} />
            </>
          )}

          <div className="step-actions">
            {index > 0 ? <button type="button" className="button secondary" onClick={() => go(basicsSteps[index - 1])}>{tr(locale, '← Zurück', '← Back')}</button> : <span />}
            {next
              ? <button type="button" className="button primary" disabled={!ready} onClick={() => go(next, true)}>{state.step === 'start' ? tr(locale, 'Los geht’s →', 'Let’s go →') : tr(locale, 'Erledigt, weiter →', 'Done, next →')}</button>
              : <button type="button" className="button primary" onClick={finish}>{tr(locale, 'Fertig', 'Done')}</button>}
          </div>
        </section>
      )}

      </TutorialLayout>


      <p className="guide-foot">
        {tr(locale, 'Deine Auswahl und Häkchen bleiben nur in diesem Browser. Diese Seite sieht nichts von deinem Computer oder deinen Konten. DIY with AI arbeitet nicht mit Anthropic oder OpenAI zusammen. ', 'Your choices and ticks stay in this browser only. This page can’t see your computer or your accounts. DIY with AI isn’t affiliated with Anthropic or OpenAI. ')}
        <button type="button" className="text-button" onClick={reset}>{tr(locale, 'Neu anfangen', 'Start over')}</button>
      </p>
    </main>
  );
}
