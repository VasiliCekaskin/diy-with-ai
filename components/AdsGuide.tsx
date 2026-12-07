'use client';

import { TutorialLayout } from './TutorialLayout';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { STORAGE_KEY as WEBSITE_STORAGE_KEY, agentName, parseSaved, terminalName } from '@/lib/guide';
import { tr } from '@/lib/i18n';
import {
  ADS_STORAGE_KEY, GOOGLE_ADS, adSubject, adsFolder, adsLaunchPrompt, adsNotesFile, adsOutcomes, adsQuestions, adsStartCommand, adsStepMeta,
  adsSteps, initialAdsGuide, isAdsAnswered, parseSavedAds, planPrompt, prefillAds, weeklyPrompt,
} from '@/lib/ads-guide';
import { LEGAL_STORAGE_KEY, parseSavedLegal } from '@/lib/legal-guide';
import { SEO_STORAGE_KEY, parseSavedSeo } from '@/lib/seo-guide';
import { demoAdsLaunch, demoPrompt, demoStart, type DemoCtx } from '@/lib/demos';
import type { AdsAnswered, AdsSituation, AdsStepId, Locale, SavedAdsGuide } from '@/lib/types';
import { SeriesStrip } from './GuideSeries';
import { GuideDetails, GuideFaq, WhatsNext } from './GuideExtras';
import { StepDemo } from './StepDemo';
import { StepTimer } from './StepTimer';
import { stepMinutes, stepWeight } from '@/lib/timing';
import { DealStrip } from './TheDeal';
import { QuestStart } from './Compass';
import { SkipAiSetup, AgentStep, CopyBlock, PromptIntro, RestartSession, Tip, WhatHappens } from './guide-ui';
import { YouWillHave } from './Pitch';
import { ProHelp } from './ProHelp';

const ctxOf = (locale: Locale, s: AdsAnswered): DemoCtx => ({ locale, os: s.os, agent: s.agent });

/* ---------- step 0 ---------- */

function StartStep({ locale, situation, onChange }: { locale: Locale; situation: AdsSituation; onChange: (s: AdsSituation) => void }) {
  const q = adsQuestions(locale, situation);
  const list = [q.site, situation.site === 'other' ? q.platform : null, q.account, q.os, q.agent, situation.agent ? q.installed : null].filter(item => item !== null);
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
            ? <p className="question-note">{tr(locale, 'Deine Website muss schon online sein – am besten mit Impressum & Datenschutz. Noch nicht? ', 'Your website needs to be online already – ideally with an Impressum & privacy policy. Not yet? ')}<Link href={`/${locale}/guides/business-website`}>{tr(locale, 'Zur Website-Anleitung', 'To the website guide')}</Link></p>
            : null}
        </fieldset>
      ))}
    </div>
  );
}

/* ---------- step 2: plan ---------- */

function PlanStep({ locale, s }: { locale: Locale; s: AdsAnswered }) {
  const name = agentName(s.agent);
  const label = tr(locale, 'Prompt: Anzeigen planen', 'Prompt: plan your ads');
  return (
    <>
      <PromptIntro>{tr(locale,
        `Bevor ein Euro fließt, plant ${name} mit dir: ein Angebot, ein Gebiet, ein Budget, das du festlegst, passende Suchbegriffe, Anzeigentexte – und eine Seite, auf der jede Anfrage sicher als „aus der Anzeige“ erkennbar ist. Bei Google Ads wird dabei noch nichts angelegt.`,
        `Before a single euro is spent, ${name} plans with you: one offer, one area, a budget you set, matching search terms, ad texts – and a page where every inquiry is clearly recognizable as “from the ad”. Nothing is created in Google Ads yet.`)}</PromptIntro>
      <WhatHappens locale={locale} items={[
        ['you', tr(locale, 'Du beantwortest Fragen: Was willst du verkaufen, wo, an wen – und wie viel darf ein Test im Monat kosten?', 'You answer questions: what do you want to sell, where, to whom – and how much may a test cost per month?')],
        ['ai', tr(locale, 'Die KI prüft deine Website: Passt eine Seite zum Angebot? Sind Telefon und E-Mail gut sichtbar? Sind Impressum und Datenschutz da?', 'The AI checks your website: does a page match the offer? Are phone and email easy to see? Are the Impressum and privacy policy there?')],
        ['ai', tr(locale, 'Sie schlägt eine eigene Anzeigen-Seite vor. So erkennst du jede Anfrage aus einer Anzeige – ganz ohne Cookies.', 'It suggests a dedicated ad page. That way you recognize every inquiry from an ad – without any cookies.')],
        ['check', tr(locale, 'Du bekommst einen schriftlichen Plan: Keywords, ausschließende Keywords, Anzeigentexte, Gebiet, Budget, Stopp-Regel. Du änderst, was nicht passt.', 'You get a written plan: keywords, negative keywords, ad texts, area, budget, stop rule. You change what doesn’t fit.')],
        ['calm', tr(locale, 'Dabei kostet nichts Geld. Und die KI erfindet keine Preise, Bewertungen oder Versprechen.', 'None of this costs money. And the AI makes up no prices, reviews or promises.')],
      ]} />
      <Tip>{tr(locale, 'Leg dir bereit: was ein guter Auftrag für dich wert ist und welchen Betrag du für einen Testmonat ausgeben kannst, ohne dass es weh tut, falls er nichts bringt.', 'Have ready: what a good job is worth to you and how much you can spend on a test month without it hurting if it brings nothing.')}</Tip>
      <p>{tr(locale, `Kopiere den Prompt, füge ihn bei ${name} im ${terminalName(locale, s.os)}-Fenster ein und drücke Enter.`, `Copy the prompt, paste it into ${name} in the ${terminalName(locale, s.os)} window and press Enter.`)}</p>
      <CopyBlock locale={locale} label={label} text={planPrompt(locale, s)} />
      <StepDemo locale={locale} demo={demoPrompt(ctxOf(locale, s), label, planPrompt(locale, s), {
        folder: adsFolder(s),
        replies: [tr(locale, 'Welches EINE Angebot soll beworben werden – und was ist ein guter Auftrag für dich wert?', 'Which ONE offer should be advertised – and what is a good job worth to you?')],
        youType: tr(locale, 'Badsanierung, ab ca. 8.000 €', 'Bathroom renovation, from about €8,000'),
        doneCaption: tr(locale, 'So geht es weiter, bis dein Plan steht. Dann weiter mit Schritt 3.', 'It goes on like this until your plan is ready. Then on to step 3.'),
      })} />
      {s.platform === 'code' ? <RestartSession locale={locale} s={s} folder={adsFolder(s)} /> : null}
      <ProHelp locale={locale} compact />
      <p className="ready-line">{tr(locale, 'Fertig, wenn dein Plan aufgeschrieben ist und du ihn abgenickt hast.', 'You’re done when your plan is written down and you’ve approved it.')}</p>
    </>
  );
}

/* ---------- step 3: set up ---------- */

function LaunchStep({ locale, s }: { locale: Locale; s: AdsAnswered }) {
  const name = agentName(s.agent);
  const label = tr(locale, 'Prompt: Kampagne einrichten', 'Prompt: set up campaign');
  return (
    <>
      <PromptIntro>{tr(locale,
        `${name} richtet die Suchkampagne genau nach deinem Plan ein – pausiert. Konto, Zahlungsdaten und das Einschalten machst nur du.`,
        `${name} sets up the Search campaign exactly according to your plan – paused. The account, payment details and switching it on are yours alone.`)}</PromptIntro>
      <WhatHappens locale={locale} items={[
        ...(s.account === 'new' ? [['you', tr(locale, 'Du legst das Google-Ads-Konto an und gibst deine Zahlungsdaten ein. Die KI schaut nicht zu.', 'You create the Google Ads account and enter your payment details. The AI doesn’t watch.')] as ['you', string]] : []),
        ['ai', tr(locale, 'Die KI baut die Kampagne: nur Google-Suche, dein Gebiet, dein Budget, deine Keywords und Anzeigentexte – und speichert sie pausiert.', 'The AI builds the campaign: Google Search only, your area, your budget, your keywords and ad texts – and saves it paused.')],
        ['check', tr(locale, 'Du bekommst eine Zusammenfassung auf einen Blick und prüfst alles.', 'You get a summary at a glance and check everything.')],
        ['you', tr(locale, 'Erst dann schaltest du die Kampagne selbst ein. Google prüft die Anzeigen meist etwa einen Tag.', 'Only then do you switch the campaign on yourself. Google usually reviews the ads for about a day.')],
      ]} />
      <div className="warning-box" role="note">
        <strong>{tr(locale, 'Ab hier kostet es echtes Geld', 'From here on it costs real money')}</strong>
        <p>{tr(locale,
          'Google rechnet direkt mit dir ab, über die Zahlungsdaten in deinem Konto. Ein einzelner Tag kann bis zu doppelt so viel kosten wie dein Tagesbudget; über den Monat zahlst du höchstens 30,4 × Tagesbudget. Pausieren geht jederzeit, ab dann kostet es nichts mehr.',
          'Google bills you directly, using the payment details in your account. A single day can cost up to twice your daily budget; over the month you pay at most 30.4 × the daily budget. You can pause any time; from then on it costs nothing.')}{' '}
          <a href={GOOGLE_ADS.budget} target="_blank" rel="noreferrer">{tr(locale, 'Googles Erklärung ↗', 'Google’s explanation ↗')}</a></p>
      </div>
      <CopyBlock locale={locale} label={label} text={adsLaunchPrompt(locale, s)} />
      <StepDemo locale={locale} demo={demoAdsLaunch(ctxOf(locale, s), label, adsLaunchPrompt(locale, s), s.account, adsFolder(s))} />
      <Tip>{tr(locale, 'Warum kein Google-Tag? Conversion-Tracking braucht in der EU eine Einwilligung (Cookie-Banner) und eine angepasste Datenschutzerklärung. Für den Start zählst du Anfragen ohne Cookies – über die Anzeigen-Seite und Googles Anruf-Zählung.', 'Why no Google tag? Conversion tracking needs consent in the EU (a cookie banner) and an updated privacy policy. To start, you count inquiries without cookies – through the ad page and Google’s call counting.')}</Tip>
      <p className="ready-line">{tr(locale, 'Fertig, wenn du die Kampagne geprüft und selbst eingeschaltet hast.', 'You’re done when you’ve checked the campaign and switched it on yourself.')}</p>
    </>
  );
}

/* ---------- step 4: measure ---------- */

function MeasureStep({ locale, s }: { locale: Locale; s: AdsAnswered }) {
  const name = agentName(s.agent);
  const label = tr(locale, 'Prompt: Wochen-Check', 'Prompt: weekly check');
  return (
    <>
      <PromptIntro>{tr(locale, 'Klicks sind kein Erfolg – Anfragen sind es. Einmal pro Woche schaust du mit deiner KI nach: Was hat es gekostet, wie viele passende Anfragen kamen, wonach haben die Leute gesucht?', 'Clicks aren’t success – inquiries are. Once a week you look with your AI: what did it cost, how many suitable inquiries came in, what did people search for?')}</PromptIntro>
      <div className="handbook">
        <strong>{tr(locale, 'So zählst du Anfragen aus Anzeigen:', 'How you count inquiries from ads:')}</strong>
        <ul>
          <li>{tr(locale, `E-Mails mit dem Betreff „${adSubject(locale)}“ (kommen von deiner Anzeigen-Seite).`, `Emails with the subject “${adSubject(locale)}” (they come from your ad page).`)}</li>
          <li>{tr(locale, 'Anrufe über die Anzeige (wenn du Googles Anruf-Zählung eingeschaltet hast).', 'Calls through the ad (if you switched on Google’s call reporting).')}</li>
          <li>{tr(locale, 'Und ganz einfach: Frag neue Kunden „Wie haben Sie uns gefunden?“', 'And simply: ask new customers “How did you find us?”')}</li>
        </ul>
      </div>
      <p>{tr(locale, `Jede Woche: ${terminalName(locale, s.os)} öffnen, den Start-Befehl einfügen und diesen Prompt bei ${name} einfügen.`, `Every week: open ${terminalName(locale, s.os)}, paste the start command, then paste this prompt into ${name}.`)}</p>
      <CopyBlock locale={locale} kind="command" label={tr(locale, 'Start-Befehl', 'Start command')} text={adsStartCommand(s)} />
      <StepDemo locale={locale} folded demo={demoStart(ctxOf(locale, s), adsFolder(s), false)} />
      <CopyBlock locale={locale} label={label} text={weeklyPrompt(locale, s)} />
      <StepDemo locale={locale} demo={demoPrompt(ctxOf(locale, s), label, weeklyPrompt(locale, s), {
        folder: adsFolder(s),
        replies: [tr(locale, 'Diese Woche: 41 Klicks, 2 Anrufe. Wie viele Anfragen kamen per E-Mail – und wie viele davon passten?', 'This week: 41 clicks, 2 calls. How many inquiries came by email – and how many of them fit?')],
        youType: tr(locale, '3 E-Mails, 2 passten', '3 emails, 2 fit'),
        doneCaption: tr(locale, 'Die KI rechnet die Kosten pro Anfrage aus und empfiehlt ehrlich: weiter, nachbessern oder pausieren.', 'The AI calculates the cost per inquiry and honestly recommends: continue, improve or pause.'),
      })} />
      <Tip>{tr(locale, 'Alles stoppen geht jederzeit: Kampagne pausieren – ab dann kostet sie nichts mehr. Der Prompt zeigt dir auch, wie du das Konto kündigst.', 'You can stop any time: pause the campaign – from then on it costs nothing. The prompt also shows you how to cancel the account.')}{' '}<a href={GOOGLE_ADS.cancel} target="_blank" rel="noreferrer">{tr(locale, 'Konto kündigen bei Google ↗', 'Cancelling at Google ↗')}</a></Tip>
      <ProHelp locale={locale} />
      <p className="ready-line">{tr(locale, 'Fertig, wenn du den Wochen-Check einmal gemacht und dir einen festen Termin dafür eingetragen hast.', 'You’re done when you’ve done the weekly check once and put a fixed date for it in your calendar.')}</p>
    </>
  );
}

/* ---------- the page ---------- */

function loadSaved(): SavedAdsGuide {
  try {
    const raw = window.localStorage.getItem(ADS_STORAGE_KEY);
    if (raw) return parseSavedAds(JSON.parse(raw));
    const read = (k: string) => { const v = window.localStorage.getItem(k); return v ? JSON.parse(v) : null; };
    const website = read(WEBSITE_STORAGE_KEY); const legal = read(LEGAL_STORAGE_KEY); const seo = read(SEO_STORAGE_KEY);
    if (website || legal || seo) {
      return { ...initialAdsGuide(), situation: prefillAds(website ? parseSaved(website) : null, legal ? parseSavedLegal(legal) : null, seo ? parseSavedSeo(seo) : null) };
    }
  } catch { /* fall through */ }
  return initialAdsGuide();
}

export function AdsGuide({ locale }: { locale: Locale }) {
  const [state, setState] = useState<SavedAdsGuide>(initialAdsGuide);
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
  useEffect(() => { if (loaded) { try { window.localStorage.setItem(ADS_STORAGE_KEY, JSON.stringify(state)); } catch { /* private mode */ } } }, [state, loaded]);

  const s = state.situation;
  const ready = isAdsAnswered(s);
  const index = adsSteps.indexOf(state.step);
  const next = adsSteps[index + 1];
  const meta = adsStepMeta(locale, state.step);

  function go(step: AdsStepId, markDone = false) {
    setState(prev => ({ ...prev, step, done: markDone && !prev.done.includes(prev.step) ? [...prev.done, prev.step] : prev.done }));
    setFinished(false);
    scrollToSection();
  }
  function finish() {
    setState(prev => ({ ...prev, done: prev.done.includes('measure') ? prev.done : [...prev.done, 'measure'] }));
    setFinished(true);
    scrollToSection();
  }
  function reset() {
    if (!window.confirm(tr(locale, 'Alle Auswahlen auf dieser Seite zurücksetzen? (In Google Ads, auf deinem Computer und deiner Website wird nichts gelöscht oder pausiert.)', 'Reset all choices on this page? (Nothing in Google Ads, on your computer or your website is deleted or paused.)'))) return;
    setState(initialAdsGuide());
    setFinished(false);
  }

  return (
    <main id="main" className="guide page-width">
      <div className="guide-top">
        <SeriesStrip locale={locale} current="ads" />
        <p className="eyebrow">{tr(locale, 'Google-Anzeigen (SEA) · 5 Schritte', 'Google Ads (SEA) · 5 steps')}</p>
        <h1>{tr(locale, 'Anzeigen.', 'Ads.')} <span>{tr(locale, 'Die Anfragen bringen.', 'That bring inquiries.')}</span></h1>

      </div>

      <div ref={section} className="tutorial-anchor" />
      <TutorialLayout locale={locale} steps={
      <nav className="stepper" aria-label={tr(locale, 'Schritte', 'Steps')}>
        <ol>
          {adsSteps.map((id, i) => {
            const enabled = id === 'start' || ready;
            const current = id === state.step && !finished;
            const done = state.done.includes(id);
            return (
              <li key={id} style={{ flexGrow: stepWeight("ads", id) }}>
                <button type="button" disabled={!enabled} aria-current={current ? 'step' : undefined} className={`${current ? 'current' : ''} ${done ? 'done' : ''}`} onClick={() => go(id)}>
                  <span className="step-dot" aria-hidden="true">{done ? '✓' : i}</span>
                  <span className="step-label">{adsStepMeta(locale, id).short}</span><span className="step-min" aria-hidden="true">{stepMinutes("ads", id)}</span>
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
          'Eine kleine Google-Suchkampagne mit einem festen Budget, das du bestimmst – geplant, eingerichtet und jede Woche geprüft von deiner KI. Du entscheidest über jeden Euro.',
          'A small Google Search campaign with a fixed budget you decide – planned, set up and checked every week by your AI. You decide about every euro.')}</p>
        <QuestStart locale={locale} guide="ads" />
          <DealStrip locale={locale} current="ads" />
          <GuideDetails locale={locale} current="ads" />
          <YouWillHave locale={locale} items={adsOutcomes(locale, s)} />
          <div className="pitch-row">
            <aside className="cost-pitch compact" aria-label={tr(locale, 'Kosten', 'Costs')}>
              <p className="cost-big">{tr(locale, 'Dein Budget. Kein Euro mehr.', 'Your budget. Not a euro more.')}</p>
              <p className="cost-sub">{tr(locale, 'Die Anleitung ist kostenlos. Die Anzeigen bezahlst du direkt an Google.', 'The guide is free. You pay Google directly for the ads.')}</p>
              <p className="cost-fine">{tr(locale,
                'Du legst das Monatsbudget fest; Google berechnet pro Monat höchstens 30,4 × dein Tagesbudget. Plane einen Testmonat mit einem Betrag ein, den du verschmerzen kannst, falls er nichts bringt.',
                'You set the monthly budget; Google charges at most 30.4 × your daily budget per month. Plan a test month with an amount you can live without if it brings nothing.')}</p>
            </aside>
            <ProHelp locale={locale} />
          </div>
        </details>      <WhatsNext locale={locale} current="ads" justFinished={finished} />
      <GuideFaq locale={locale} current="ads" />
      </>}>


      {finished && ready ? (
        <section className="step-card finished" aria-live="polite">
          <p className="stamp" aria-hidden="true">{tr(locale, 'Abgenommen', 'Signed off')}</p>
          <h2>{tr(locale, 'Deine Anzeigen laufen – unter deiner Kontrolle.', 'Your ads are running – under your control.')}</h2>
          <p className="lead">{s.site === 'diy'
            ? tr(locale, 'Plan, Zahlen und Änderungen stehen im Kapitel „Google-Anzeigen“ deines Handbuchs in „my-website“.', 'Plan, numbers and changes are in the “Google ads” chapter of your handbook in “my-website”.')
            : tr(locale, `Plan, Zahlen und Änderungen stehen in ${adsNotesFile(locale)} in deinem Ordner „${adsFolder(s)}“.`, `Plan, numbers and changes are in ${adsNotesFile(locale)} in your “${adsFolder(s)}” folder.`)}</p>
          <p>{tr(locale, 'Jede Woche: Start-Befehl einfügen und den Wochen-Check machen.', 'Every week: paste the start command and do the weekly check.')}</p>
          <CopyBlock locale={locale} kind="command" label={tr(locale, 'Start-Befehl', 'Start command')} text={adsStartCommand(s)} />
          <ProHelp locale={locale} compact />
          <div className="step-actions"><button type="button" className="button secondary" onClick={() => go('measure')}>{tr(locale, '← Zum Wochen-Check', '← To the weekly check')}</button></div>
        </section>
      ) : (
        <section className="step-card" aria-labelledby="step-title">
          <p className="step-count">{state.step === 'start' ? tr(locale, 'Bevor es losgeht', 'Before we start') : tr(locale, `Schritt ${index} von 4`, `Step ${index} of 4`)}</p>
          <h2 id="step-title">{meta.title}</h2>
          {loaded && ready && state.step === 'agent' && next ? <SkipAiSetup locale={locale} onSkip={() => go(next, true)} /> : null}
          {loaded && (state.step === 'start' || ready) ? <StepTimer locale={locale} guide="ads" step={state.step} stepTitle={meta.title} os={state.situation.os} agent={state.situation.agent} folder={adsFolder(state.situation)} /> : null}
          {!loaded ? null : state.step === 'start' ? (
            <>
              <p className="lead">{tr(locale, 'Ein paar kurze Fragen, damit die Prompts genau zu deiner Website passen.', 'A few quick questions so the prompts fit your website exactly.')}</p>
              <StartStep locale={locale} situation={s} onChange={situation => setState(prev => ({ ...prev, situation }))} />
            </>
          ) : !ready ? null : state.step === 'agent' ? (
            <>
              {s.installed === 'yes' ? <Tip>{tr(locale, 'Deine KI läuft schon? Dann reichen hier: Terminal öffnen, Start-Befehl einfügen und der Browser-Test.', 'Your AI already works? Then all you need here: open the terminal, paste the start command and do the browser test.')}</Tip> : null}
              <AgentStep locale={locale} s={s} folder={adsFolder(s)} />
            </>
          ) : state.step === 'plan' ? <PlanStep locale={locale} s={s} />
            : state.step === 'launch' ? <LaunchStep locale={locale} s={s} />
              : <MeasureStep locale={locale} s={s} />}

          <div className="step-actions">
            {index > 0 ? <button type="button" className="button secondary" onClick={() => go(adsSteps[index - 1])}>{tr(locale, '← Zurück', '← Back')}</button> : <span />}
            {next
              ? <button type="button" className="button primary" disabled={!ready} onClick={() => go(next, true)}>{state.step === 'start' ? tr(locale, 'Los geht’s →', 'Let’s go →') : tr(locale, 'Erledigt, weiter →', 'Done, next →')}</button>
              : <button type="button" className="button primary" onClick={finish}>{tr(locale, 'Fertig', 'Done')}</button>}
          </div>
        </section>
      )}

      </TutorialLayout>


      <p className="guide-foot">
        {tr(locale, 'Deine Auswahl bleibt nur in diesem Browser. Diese Seite sieht nichts von deinem Computer, deiner Website oder deinem Google-Ads-Konto. DIY with AI arbeitet nicht mit Google zusammen. ', 'Your choices stay in this browser only. This page can’t see your computer, your website or your Google Ads account. DIY with AI isn’t affiliated with Google. ')}
        <button type="button" className="text-button" onClick={reset}>{tr(locale, 'Neu anfangen', 'Start over')}</button>
      </p>
    </main>
  );
}
