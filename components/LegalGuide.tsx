'use client';

import { TutorialLayout } from './TutorialLayout';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { STORAGE_KEY as WEBSITE_STORAGE_KEY, agentName, parseSaved, terminalName } from '@/lib/guide';
import { tr } from '@/lib/i18n';
import {
  ERECHT24, LEGAL_STORAGE_KEY, auditPrompt, initialLegalGuide, isLegalAnswered, legalCheckPrompt, legalFolder, legalNotesFile,
  legalOutcomes, legalQuestions, legalStartCommand, legalStepMeta, legalSteps, parseSavedLegal, prefillLegal, textsPrompt, updatePrompt,
} from '@/lib/legal-guide';
import { SEO_STORAGE_KEY, parseSavedSeo } from '@/lib/seo-guide';
import { demoLegalTexts, demoPrompt, demoStart, type DemoCtx } from '@/lib/demos';
import type { LegalAnswered, LegalSituation, LegalStepId, Locale, SavedLegalGuide } from '@/lib/types';
import { SeriesStrip } from './GuideSeries';
import { GuideDetails, GuideFaq, WhatsNext } from './GuideExtras';
import { StepDemo } from './StepDemo';
import { StepTimer } from './StepTimer';
import { stepMinutes, stepWeight } from '@/lib/timing';
import { DealStrip } from './TheDeal';
import { QuestStart } from './Compass';
import { SkipAiSetup, AgentStep, CopyBlock, PromptIntro, RestartSession, Tip, WhatHappens } from './guide-ui';
import { YouWillHave } from './Pitch';

const ctxOf = (locale: Locale, s: LegalAnswered): DemoCtx => ({ locale, os: s.os, agent: s.agent });

/* ---------- step 0: where do you stand ---------- */

function StartStep({ locale, situation, onChange }: { locale: Locale; situation: LegalSituation; onChange: (s: LegalSituation) => void }) {
  const q = legalQuestions(locale, situation);
  const list = [
    q.site,
    situation.site === 'other' ? q.platform : null,
    q.country,
    situation.country === 'other' ? null : q.plan,
    situation.country === 'other' ? null : q.os,
    situation.country === 'other' ? null : q.agent,
    situation.country !== 'other' && situation.agent ? q.installed : null,
  ].filter(item => item !== null);
  return (
    <div className="questions">
      {list.map(question => (
        <fieldset key={question.key} className="question">
          <legend>{question.title}</legend>
          {question.hint ? <p className="question-hint">{question.hint}</p> : null}
          <div className={`options count-${question.options.length > 4 ? 'many' : question.options.length}`}>
            {question.options.map(o => {
              const checked = situation[question.key] === o.value;
              return (
                <label key={o.value} className={`option ${checked ? 'checked' : ''}`}>
                  <input type="radio" name={question.key} value={o.value} checked={checked}
                    onChange={() => onChange({ ...situation, [question.key]: o.value, ...(question.key === 'site' && o.value === 'diy' ? { platform: null } : {}) })} />
                  <strong>{o.label}</strong>
                  {o.hint ? <small>{o.hint}</small> : null}
                </label>
              );
            })}
          </div>
          {question.key === 'site' && situation.site === 'diy'
            ? <p className="question-note">{tr(locale, 'Deine Website muss schon online sein. Noch nicht? ', 'Your website needs to be online already. Not yet? ')}<Link href={`/${locale}/guides/business-website`}>{tr(locale, 'Erst die Website-Anleitung abschließen', 'Finish the website guide first')}</Link></p>
            : null}
          {question.key === 'country' && situation.country === 'other' ? (
            <div className="warning-box" role="note">
              <strong>{tr(locale, 'Diese Anleitung passt nicht für dich.', 'This guide isn’t right for you.')}</strong>
              <p>{tr(locale,
                'eRecht24 schreibt seine Texte für deutsches Recht. In Österreich, der Schweiz und anderswo gelten andere Regeln. Nutze einen Anbieter oder Anwalt aus deinem Land – deine KI kann dir helfen, einen zu finden.',
                'eRecht24 writes its texts for German law. Austria, Switzerland and other countries have different rules. Use a provider or lawyer from your country – your AI can help you find one.')}</p>
            </div>
          ) : null}
          {question.key === 'plan' && situation.plan === 'premium'
            ? <p className="question-note">{tr(locale, 'Premium ist nur für Unternehmen (nicht für Privatpersonen). Preise und Laufzeiten: ', 'Premium is for businesses only (not private persons). Prices and terms: ')}<a href={ERECHT24.premium} target="_blank" rel="noreferrer">{tr(locale, 'Tarife bei eRecht24 ↗', 'plans at eRecht24 ↗')}</a></p>
            : null}
        </fieldset>
      ))}
    </div>
  );
}

/* ---------- step 2: check the website ---------- */

function AuditStep({ locale, s }: { locale: Locale; s: LegalAnswered }) {
  const name = agentName(s.agent);
  const label = tr(locale, 'Prompt: Website prüfen', 'Prompt: check website');
  return (
    <>
      <PromptIntro>{tr(locale,
        `Eine Datenschutzerklärung muss zu dem passen, was deine Website wirklich tut. Deshalb schaut ${name} erst nach: Was lädt deine Website von anderen Firmen, wie kann man dich erreichen, was gehört ins Impressum? Dabei wird nichts geändert.`,
        `A privacy policy has to match what your website really does. So ${name} looks first: what does your website load from other companies, how can people reach you, what belongs in the Impressum? Nothing gets changed.`)}</PromptIntro>
      <WhatHappens locale={locale} items={[
        ['ai', tr(locale, 'Die KI öffnet deine Website im Browser und schaut, was sie lädt: Schriften, Karten, Videos, Statistik, Cookies.', 'The AI opens your website in the browser and looks at what it loads: fonts, maps, videos, statistics, cookies.')],
        ['check', tr(locale, 'Du bekommst eine ✅/⚠️/❌-Liste in normalen Worten – das Wichtigste zuerst.', 'You get a ✅/⚠️/❌ list in everyday words – most important first.')],
        ['ai', tr(locale, 'Die KI schlägt vor, was man weglassen oder datensparsam ersetzen kann. Geändert wird nur nach deinem OK.', 'The AI suggests what can be left out or replaced in a data-friendly way. Nothing changes without your OK.')],
        ['you', tr(locale, 'Du beantwortest ein paar Fragen fürs Impressum: Name, Rechtsform, Anschrift, Kontakt – und z. B. Register oder USt-IdNr., falls du welche hast.', 'You answer a few questions for the Impressum: name, legal form, address, contact – and e.g. register or VAT ID if you have them.')],
        ['calm', tr(locale, 'Die KI erfindet nichts und schreibt alles in deine Notizen, damit der nächste Schritt leicht wird.', 'The AI makes nothing up and writes everything into your notes so the next step is easy.')],
      ]} />
      <Tip>{tr(locale, 'Leg dir bereit: deine genaue Firmenanschrift, Rechtsform und – falls vorhanden – Handelsregister-Nummer und Umsatzsteuer-ID (stehen z. B. auf Rechnungen oder Briefen vom Finanzamt).', 'Have ready: your exact business address, legal form and – if you have them – commercial register number and VAT ID (e.g. on invoices or letters from the tax office).')}</Tip>
      <p>{tr(locale, `Kopiere den Prompt, füge ihn bei ${name} im ${terminalName(locale, s.os)}-Fenster ein und drücke Enter.`, `Copy the prompt, paste it into ${name} in the ${terminalName(locale, s.os)} window and press Enter.`)}</p>
      <CopyBlock locale={locale} label={label} text={auditPrompt(locale, s)} />
      <StepDemo locale={locale} demo={demoPrompt(ctxOf(locale, s), label, auditPrompt(locale, s), {
        folder: legalFolder(s),
        replies: [tr(locale, '✅ Schriften lokal · ⚠️ Karte von Google eingebettet · ❌ Kein Impressum-Link auf der Startseite', '✅ Fonts stored locally · ⚠️ Google map embedded · ❌ No Impressum link on the home page'), tr(locale, 'Wie heißt dein Business genau, und welche Rechtsform hat es?', 'What exactly is your business called, and what’s its legal form?')],
        youType: tr(locale, 'Bäckerei Sonne, Einzelunternehmen', 'Sunny Bakery, sole trader'),
        doneCaption: tr(locale, 'So geht es weiter, bis alles in deinen Notizen steht. Dann weiter mit Schritt 3.', 'It goes on like this until everything is in your notes. Then on to step 3.'),
      })} />
      {s.platform === 'code' ? <RestartSession locale={locale} s={s} folder={legalFolder(s)} /> : null}
      <p className="ready-line">{tr(locale, 'Fertig, wenn die KI „Fertig – weiter mit Schritt 3“ sagt.', 'You’re done when the AI says “Done – go on to step 3”.')}</p>
    </>
  );
}

/* ---------- step 3: create and add the texts ---------- */

function TextsStep({ locale, s }: { locale: Locale; s: LegalAnswered }) {
  const name = agentName(s.agent);
  const premium = s.plan === 'premium';
  const label = tr(locale, 'Prompt: Rechtstexte erstellen', 'Prompt: create legal texts');
  const checkLabel = tr(locale, 'Prompt: Alles eingebaut?', 'Prompt: all in place?');
  return (
    <>
      <PromptIntro>{premium
        ? tr(locale, `${name} erstellt mit dir im Projekt-Manager von eRecht24 Premium dein Impressum und deine Datenschutzerklärung und baut beide auf deiner Website ein.`, `${name} creates your Impressum and privacy policy with you in eRecht24 Premium’s Projekt-Manager and adds both to your website.`)
        : tr(locale, `${name} füllt mit dir die kostenlosen Generatoren von eRecht24 aus und baut Impressum und Datenschutzerklärung auf deiner Website ein.`, `${name} fills in eRecht24’s free generators with you and adds the Impressum and privacy policy to your website.`)}</PromptIntro>
      <WhatHappens locale={locale} items={[
        ...(premium ? [['you', tr(locale, 'eRecht24 Premium buchst und bezahlst du selbst. Die KI liest dir vorher Preis und Laufzeit vor.', 'You book and pay for eRecht24 Premium yourself. The AI reads you the price and term first.')] as ['you', string]] : []),
        ['ai', tr(locale, 'Die KI füllt den Generator in deinem Browser aus – mit den Angaben aus Schritt 2, nichts erfunden.', 'The AI fills in the generator in your browser – with the details from step 2, nothing made up.')],
        ['you', tr(locale, 'Bevor etwas erstellt wird, zeigt sie dir alle Eingaben. Du prüfst und sagst OK.', 'Before anything is created, it shows you every input. You check and say OK.')],
        ['ai', tr(locale, 'Die Texte kommen wortgetreu auf deine Website, unten auf jeder Seite verlinkt. Du siehst alles zuerst, online geht es erst nach deinem OK.', 'The texts go onto your website word for word, linked at the bottom of every page. You see everything first; it only goes live after your OK.')],
        ['calm', tr(locale, 'Die KI ändert kein Wort an den Texten von eRecht24. So bleiben sie so, wie die Anwälte von eRecht24 sie geprüft haben.', 'The AI doesn’t change a word of eRecht24’s texts. That way they stay as eRecht24’s lawyers checked them.')],
      ]} />
      <h3 className="sub">{tr(locale, 'A · Erstellen & einbauen', 'A · Create & add')}</h3>
      <CopyBlock locale={locale} label={label} text={textsPrompt(locale, s)} />
      <StepDemo locale={locale} demo={demoLegalTexts(ctxOf(locale, s), label, textsPrompt(locale, s), s.plan, legalFolder(s))} />
      {premium
        ? <Tip>{tr(locale, 'Der Abmahnschutz von eRecht24 (je nach Tarif) gilt nur, wenn die Texte unverändert sind und Updates zeitnah eingebaut werden. Deshalb ändert deine KI kein Wort.', 'eRecht24’s Abmahnschutz (depending on the plan) only applies if the texts are unchanged and updates are added promptly. That’s why your AI doesn’t change a word.')}</Tip>
        : <Tip>{tr(locale, 'Die kostenlosen Generatoren decken nicht jeden Dienst ab. Fehlt etwas, sagt dir die KI das ehrlich – oft ist es am einfachsten, den Dienst wegzulassen.', 'The free generators don’t cover every service. If something is missing, the AI tells you honestly – often the easiest fix is to drop the service.')}</Tip>}
      <h3 className="sub">{tr(locale, 'B · Prüfen', 'B · Check')}</h3>
      <p>{tr(locale, 'Wenn A fertig und online ist: Dieser Prompt prüft deine Live-Website. Er ändert nichts.', 'When A is done and live: this prompt checks your live website. It doesn’t change anything.')}</p>
      <CopyBlock locale={locale} label={checkLabel} text={legalCheckPrompt(locale, s)} />
      <StepDemo locale={locale} demo={demoPrompt(ctxOf(locale, s), checkLabel, legalCheckPrompt(locale, s), {
        folder: legalFolder(s),
        replies: [tr(locale, '✅ Impressum & Datenschutz auf jeder Seite · ✅ Angaben stimmen · ✅ E-Mail lesbar', '✅ Impressum & privacy on every page · ✅ details match · ✅ email readable'), tr(locale, 'Alles eingebaut – weiter mit Schritt 4.', 'Everything is in place – go on to step 4.')],
        doneCaption: tr(locale, 'Überall ✅? Dann bist du fertig. Bei ❌ repariert die KI es mit dir.', 'Everything ✅? Then you’re done. If there’s a ❌, the AI fixes it with you.'),
      })} />
      <p className="ready-line">{tr(locale, 'Fertig, wenn beide Texte live sind und der Check überall ✅ zeigt.', 'You’re done when both texts are live and the check shows ✅ everywhere.')}</p>
    </>
  );
}

/* ---------- step 4: keep them up to date ---------- */

function KeepStep({ locale, s }: { locale: Locale; s: LegalAnswered }) {
  const name = agentName(s.agent);
  const premium = s.plan === 'premium';
  const label = tr(locale, 'Prompt: Rechtstexte aktualisieren', 'Prompt: update legal texts');
  return (
    <>
      <PromptIntro>{tr(locale, 'Rechtstexte sind kein Einmal-Ding: Sie müssen zu deiner Website und zur aktuellen Rechtslage passen. Mit diesem Prompt bringst du sie in wenigen Minuten auf den neuesten Stand.', 'Legal texts aren’t a one-off: they have to match your website and the current law. With this prompt you bring them up to date in a few minutes.')}</PromptIntro>
      <div className="handbook">
        <strong>{tr(locale, 'Wann du aktualisierst:', 'When to update:')}</strong>
        <ul>
          {premium ? <li>{tr(locale, 'Wenn eRecht24 dir schreibt, dass sich deine Texte ändern müssen. eRecht24 sagt dir Bescheid – einbauen musst du (mit deiner KI) selbst.', 'When eRecht24 tells you your texts need to change. eRecht24 lets you know – you (with your AI) have to put the update on the website.')}</li> : null}
          <li>{tr(locale, 'Wenn etwas Neues auf deine Website kommt: Kontaktformular, Newsletter, Video, Karte, Statistik, Buchung, Shop.', 'When something new goes on your website: contact form, newsletter, video, map, statistics, booking, shop.')}</li>
          <li>{tr(locale, 'Wenn sich deine Angaben ändern: Adresse, Name, Rechtsform, Telefon.', 'When your details change: address, name, legal form, phone.')}</li>
          <li>{premium
            ? tr(locale, 'Und zur Sicherheit einmal im Jahr.', 'And once a year to be safe.')
            : tr(locale, 'Einmal im Jahr – ohne Premium bekommst du keine Hinweise, also trag dir einen Termin ein.', 'Once a year – without Premium you get no notices, so put a date in your calendar.')}</li>
        </ul>
      </div>
      <p>{tr(locale, `Dann: ${terminalName(locale, s.os)} öffnen, den Start-Befehl einfügen und diesen Prompt bei ${name} einfügen.`, `Then: open ${terminalName(locale, s.os)}, paste the start command, then paste this prompt into ${name}.`)}</p>
      <CopyBlock locale={locale} kind="command" label={tr(locale, 'Start-Befehl', 'Start command')} text={legalStartCommand(s)} />
      <StepDemo locale={locale} folded demo={demoStart(ctxOf(locale, s), legalFolder(s), false)} />
      <CopyBlock locale={locale} label={label} text={updatePrompt(locale, s)} />
      <StepDemo locale={locale} demo={demoPrompt(ctxOf(locale, s), label, updatePrompt(locale, s), {
        folder: legalFolder(s),
        replies: [tr(locale, 'Warum aktualisieren wir? eRecht24-Nachricht, etwas Neues auf der Website, neue Angaben oder der Jahres-Check?', 'Why are we updating? An eRecht24 notice, something new on the website, new details, or the yearly check?')],
        youType: tr(locale, 'Ich habe jetzt ein Kontaktformular', 'I now have a contact form'),
        doneCaption: tr(locale, 'Die KI prüft, erstellt die Texte neu und zeigt dir alles, bevor es online geht.', 'The AI checks, creates the texts again and shows you everything before it goes live.'),
      })} />
      {premium ? (
        <div className="warning-box" role="note">
          <strong>{tr(locale, 'Bevor du eRecht24 Premium kündigst', 'Before you cancel eRecht24 Premium')}</strong>
          <p>{tr(locale,
            'Premium-Texte darfst du nur nutzen, solange deine Mitgliedschaft läuft. Nach dem Kündigen müssen sie von deiner Website. Erstell deshalb vorher neue Texte (z. B. mit den kostenlosen Generatoren – ändere dafür oben deine Antwort auf „Kostenlos“) und bau sie ein, bevor die Mitgliedschaft endet.',
            'You may only use Premium texts while your membership runs. After cancelling they must come off your website. So create new texts first (e.g. with the free generators – change your answer above to “Free”) and add them before the membership ends.')}{' '}
            <a href={ERECHT24.cancel} target="_blank" rel="noreferrer">{tr(locale, 'Kündigen bei eRecht24 ↗', 'Cancelling at eRecht24 ↗')}</a></p>
        </div>
      ) : null}
      <p className="ready-line">{tr(locale, 'Fertig, wenn du dir den Update-Prompt gespeichert hast (oder einfach diese Seite als Lesezeichen).', 'You’re done when you’ve saved the update prompt (or simply bookmarked this page).')}</p>
    </>
  );
}

/* ---------- the page ---------- */

function loadSaved(): SavedLegalGuide {
  try {
    const raw = window.localStorage.getItem(LEGAL_STORAGE_KEY);
    if (raw) return parseSavedLegal(JSON.parse(raw));
    const website = window.localStorage.getItem(WEBSITE_STORAGE_KEY);
    const seo = window.localStorage.getItem(SEO_STORAGE_KEY);
    if (website || seo) {
      return { ...initialLegalGuide(), situation: prefillLegal(website ? parseSaved(JSON.parse(website)) : null, seo ? parseSavedSeo(JSON.parse(seo)) : null) };
    }
  } catch { /* fall through */ }
  return initialLegalGuide();
}

export function LegalGuide({ locale }: { locale: Locale }) {
  const [state, setState] = useState<SavedLegalGuide>(initialLegalGuide);
  const [loaded, setLoaded] = useState(false);
  const [finished, setFinished] = useState(false);
  const section = useRef<HTMLDivElement>(null);

  function scrollToSection() {
    const el = section.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 16, behavior: reduce ? 'auto' : 'smooth' });
  }

  useEffect(() => { setState(loadSaved()); setLoaded(true); }, []);
  useEffect(() => { if (loaded) { try { window.localStorage.setItem(LEGAL_STORAGE_KEY, JSON.stringify(state)); } catch { /* private mode */ } } }, [state, loaded]);

  const s = state.situation;
  const ready = isLegalAnswered(s);
  const index = legalSteps.indexOf(state.step);
  const next = legalSteps[index + 1];
  const meta = legalStepMeta(locale, state.step);

  function go(step: LegalStepId, markDone = false) {
    setState(prev => ({ ...prev, step, done: markDone && !prev.done.includes(prev.step) ? [...prev.done, prev.step] : prev.done }));
    setFinished(false);
    scrollToSection();
  }
  function finish() {
    setState(prev => ({ ...prev, done: prev.done.includes('keep') ? prev.done : [...prev.done, 'keep'] }));
    setFinished(true);
    scrollToSection();
  }
  function reset() {
    if (!window.confirm(tr(locale, 'Alle Auswahlen auf dieser Seite zurücksetzen? (Auf deinem Computer, deiner Website und bei eRecht24 wird nichts gelöscht.)', 'Reset all choices on this page? (Nothing on your computer, your website or at eRecht24 is deleted.)'))) return;
    setState(initialLegalGuide());
    setFinished(false);
  }

  return (
    <main id="main" className="guide page-width">
      <div className="guide-top">
        <SeriesStrip locale={locale} current="legal" />
        <p className="eyebrow">{tr(locale, 'Impressum & Datenschutz · 5 Schritte', 'Impressum & privacy policy · 5 steps')}</p>
        <h1>{tr(locale, 'Rechtstexte.', 'Legal texts.')} <span>{tr(locale, 'Erledigt.', 'Sorted.')}</span></h1>

      </div>

      <div ref={section} className="tutorial-anchor" />
      <TutorialLayout locale={locale} steps={
      <nav className="stepper" aria-label={tr(locale, 'Schritte', 'Steps')}>
        <ol>
          {legalSteps.map((id, i) => {
            const enabled = id === 'start' || ready;
            const current = id === state.step && !finished;
            const done = state.done.includes(id);
            return (
              <li key={id} style={{ flexGrow: stepWeight("legal", id) }}>
                <button type="button" disabled={!enabled} aria-current={current ? 'step' : undefined} className={`${current ? 'current' : ''} ${done ? 'done' : ''}`} onClick={() => go(id)}>
                  <span className="step-dot" aria-hidden="true">{done ? '✓' : i}</span>
                  <span className="step-label">{legalStepMeta(locale, id).short}</span><span className="step-min" aria-hidden="true">{stepMinutes("legal", id)}</span>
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
          'Ein Impressum und eine Datenschutzerklärung von eRecht24 – passend zu dem, was deine Website wirklich tut. Für die Website aus unserer Anleitung oder jede andere. Du kopierst Prompts, deine KI erledigt die Arbeit und erfindet nichts.',
          'An Impressum and a privacy policy from eRecht24 – matching what your website really does. For the website from our guide or any other. You copy prompts; your AI does the work and makes nothing up.')}</p>
        <QuestStart locale={locale} guide="legal" />
          <DealStrip locale={locale} current="legal" />
          <GuideDetails locale={locale} current="legal" />
          <YouWillHave locale={locale} items={legalOutcomes(locale, s)} />
          <div className="pitch-row">
            <aside className="cost-pitch compact" aria-label={tr(locale, 'Kosten', 'Costs')}>
              <p className="cost-big">{tr(locale, 'Ab 0 €.', 'From €0.')}</p>
              <p className="cost-sub">{tr(locale, 'Die Generatoren von eRecht24 sind kostenlos.', 'eRecht24’s generators are free.')}</p>
              <p className="cost-fine">{tr(locale,
                'Optional: eRecht24 Premium sagt dir Bescheid, wenn sich deine Texte ändern müssen. Nur für Unternehmen, laut eRecht24 ab 15 € im Monat bei jährlicher Laufzeit (monatlich kündbar ist teurer). Prüf den aktuellen Preis, bevor du buchst.',
                'Optional: eRecht24 Premium tells you when your texts need to change. Businesses only; according to eRecht24 from €15 a month on a yearly term (monthly is more expensive). Check the current price before you book.')}{' '}
                <a href={ERECHT24.premium} target="_blank" rel="noreferrer">{tr(locale, 'Tarife ↗', 'Plans ↗')}</a></p>
            </aside>
            <aside className="fit-note" aria-label={tr(locale, 'Ehrlich gesagt', 'To be honest')}>
              <strong>{tr(locale, 'Ehrlich gesagt', 'To be honest')}</strong>
              <p>
                <span className="fit-yes">{tr(locale, 'Texte von einem bekannten deutschen Anbieter statt selbst geschrieben – passend zu deiner Website, auf jeder Seite verlinkt.', 'Texts from a well-known German provider instead of self-written ones – matching your website, linked on every page.')}</span>
                <span className="fit-no">{tr(locale, 'Keine Rechtsberatung und kein Ersatz für einen Anwalt. Nur für Unternehmen in Deutschland. Shops brauchen mehr (AGB, Widerruf) – das deckt diese Anleitung nicht ab.', 'Not legal advice and no substitute for a lawyer. Only for businesses in Germany. Shops need more (terms, withdrawal notice) – this guide doesn’t cover that.')}</span>
              </p>
            </aside>
          </div>
        </details>      <WhatsNext locale={locale} current="legal" justFinished={finished} />
      <GuideFaq locale={locale} current="legal" />
      </>}>


      {finished && ready ? (
        <section className="step-card finished" aria-live="polite">
          <p className="stamp" aria-hidden="true">{tr(locale, 'Abgenommen', 'Signed off')}</p>
          <h2>{tr(locale, 'Deine Rechtstexte sind online.', 'Your legal texts are online.')}</h2>
          <p className="lead">{s.site === 'diy'
            ? tr(locale, 'Alles Wichtige steht im Kapitel „Rechtstexte“ deines Handbuchs in „my-website“.', 'Everything important is in the “Legal texts” chapter of your handbook in “my-website”.')
            : tr(locale, `Alles Wichtige steht in ${legalNotesFile(locale)} in deinem Ordner „${legalFolder(s)}“.`, `Everything important is in ${legalNotesFile(locale)} in your “${legalFolder(s)}” folder.`)}</p>
          <p>{s.plan === 'premium'
            ? tr(locale, 'Kommt eine Update-Nachricht von eRecht24 oder ändert sich etwas an deiner Website: Start-Befehl einfügen und den Update-Prompt nutzen.', 'When eRecht24 sends an update notice or something on your website changes: paste the start command and use the update prompt.')
            : tr(locale, 'Ändert sich etwas an deiner Website – und einmal im Jahr: Start-Befehl einfügen und den Update-Prompt nutzen.', 'When something on your website changes – and once a year: paste the start command and use the update prompt.')}</p>
          <CopyBlock locale={locale} kind="command" label={tr(locale, 'Start-Befehl', 'Start command')} text={legalStartCommand(s)} />
          <div className="step-actions"><button type="button" className="button secondary" onClick={() => go('keep')}>{tr(locale, '← Zum Update-Prompt', '← To the update prompt')}</button></div>
        </section>
      ) : (
        <section className="step-card" aria-labelledby="step-title">
          <p className="step-count">{state.step === 'start' ? tr(locale, 'Bevor es losgeht', 'Before we start') : tr(locale, `Schritt ${index} von 4`, `Step ${index} of 4`)}</p>
          <h2 id="step-title">{meta.title}</h2>
          {loaded && ready && state.step === 'agent' && next ? <SkipAiSetup locale={locale} onSkip={() => go(next, true)} /> : null}
          {loaded && (state.step === 'start' || ready) ? <StepTimer locale={locale} guide="legal" step={state.step} stepTitle={meta.title} os={state.situation.os} agent={state.situation.agent} folder={legalFolder(state.situation)} /> : null}
          {!loaded ? null : state.step === 'start' ? (
            <>
              <p className="lead">{tr(locale, 'Ein paar kurze Fragen, damit die Prompts genau zu deiner Website passen.', 'A few quick questions so the prompts fit your website exactly.')}</p>
              <StartStep locale={locale} situation={s} onChange={situation => setState(prev => ({ ...prev, situation }))} />
            </>
          ) : !ready ? null : state.step === 'agent' ? (
            <>
              {s.installed === 'yes' ? <Tip>{tr(locale, 'Deine KI läuft schon? Dann reichen hier: Terminal öffnen, Start-Befehl einfügen und der Browser-Test.', 'Your AI already works? Then all you need here: open the terminal, paste the start command and do the browser test.')}</Tip> : null}
              <AgentStep locale={locale} s={s} folder={legalFolder(s)} />
            </>
          ) : state.step === 'audit' ? <AuditStep locale={locale} s={s} />
            : state.step === 'texts' ? <TextsStep locale={locale} s={s} />
              : <KeepStep locale={locale} s={s} />}

          <div className="step-actions">
            {index > 0 ? <button type="button" className="button secondary" onClick={() => go(legalSteps[index - 1])}>{tr(locale, '← Zurück', '← Back')}</button> : <span />}
            {next
              ? <button type="button" className="button primary" disabled={!ready} onClick={() => go(next, true)}>{state.step === 'start' ? tr(locale, 'Los geht’s →', 'Let’s go →') : tr(locale, 'Erledigt, weiter →', 'Done, next →')}</button>
              : <button type="button" className="button primary" onClick={finish}>{tr(locale, 'Fertig', 'Done')}</button>}
          </div>
        </section>
      )}

      </TutorialLayout>


      <p className="guide-foot">
        {tr(locale, 'Deine Auswahl bleibt nur in diesem Browser. Diese Seite sieht nichts von deinem Computer, deiner Website oder deinem eRecht24-Konto. DIY with AI arbeitet nicht mit eRecht24 zusammen und bekommt kein Geld dafür. ', 'Your choices stay in this browser only. This page can’t see your computer, your website or your eRecht24 account. DIY with AI isn’t affiliated with eRecht24 and gets no money for recommending it. ')}
        <button type="button" className="text-button" onClick={reset}>{tr(locale, 'Neu anfangen', 'Start over')}</button>
      </p>
    </main>
  );
}
