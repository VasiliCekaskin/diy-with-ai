'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import * as website from '@/lib/guide';
import * as basics from '@/lib/basics-guide';
import * as legal from '@/lib/legal-guide';
import * as seo from '@/lib/seo-guide';
import * as ads from '@/lib/ads-guide';
import { tr } from '@/lib/i18n';
import { seriesGuides, type SeriesId } from '@/lib/series';
import type { Locale } from '@/lib/types';
import { hasCertificate, readFinished, readGuideRecord } from './GuideSeries';
import { CopyBlock } from './guide-ui';

type Prompt = [label: string, text: string];
function promptLibrary(locale: Locale): Record<SeriesId, Prompt[]> {
  const l = (de: string, en: string) => tr(locale, de, en);
  const w = website.parseSaved(readGuideRecord(website.STORAGE_KEY)).situation;
  const a = ads.parseSavedAds(readGuideRecord(ads.ADS_STORAGE_KEY)).situation;
  const s = seo.parseSavedSeo(readGuideRecord(seo.SEO_STORAGE_KEY)).situation;
  const t = legal.parseSavedLegal(readGuideRecord(legal.LEGAL_STORAGE_KEY)).situation;
  return {
    basics: [
      [l('Eine Aufgabe klären', 'Clarify a task'), basics.interviewPrompt(locale)],
      [l('Eine Antwort verbessern', 'Improve an answer'), basics.improvePrompt(locale)],
      [l('Eine Antwort prüfen', 'Check an answer'), basics.checkPrompt(locale)],
    ],
    website: website.isAnswered(w) ? [
      [l('Konten einrichten', 'Set up accounts'), website.setupPrompt(locale, w)],
      [l('Einrichtung prüfen', 'Check the setup'), website.checkPrompt(locale, w)],
      [l('Website bauen', 'Build the website'), website.buildPrompt(locale, w)],
      [l('Vorschau prüfen', 'Review the preview'), website.previewPrompt(locale, w)],
      [l('Website veröffentlichen', 'Publish the website'), website.launchPrompt(locale, w)],
      [l('Auf einem neuen Computer weiterarbeiten', 'Resume on a new computer'), website.newComputerPrompt(locale, w)],
    ] : [],
    legal: legal.isLegalAnswered(t) ? [
      [l('Website prüfen', 'Audit the website'), legal.auditPrompt(locale, t)],
      [l('Rechtstexte einbauen', 'Add legal texts'), legal.textsPrompt(locale, t)],
      [l('Einbau prüfen', 'Check the implementation'), legal.legalCheckPrompt(locale, t)],
      [l('Texte aktualisieren', 'Update legal texts'), legal.updatePrompt(locale, t)],
    ] : [],
    seo: seo.isSeoAnswered(s) ? [
      [l('Search Console einrichten', 'Set up Search Console'), seo.consolePrompt(locale, s)],
      [l('Verbindung prüfen', 'Check the connection'), seo.consoleCheckPrompt(locale, s)],
      [l('Suchdarstellung verbessern', 'Improve search appearance'), seo.seoPrompt(locale, s)],
      [l('Monatscheck durchführen', 'Run the monthly check'), seo.monthlyPrompt(locale, s)],
    ] : [],
    ads: ads.isAdsAnswered(a) ? [
      [l('Kampagne planen', 'Plan a campaign'), ads.planPrompt(locale, a)],
      [l('Kampagne starten', 'Launch a campaign'), ads.adsLaunchPrompt(locale, a)],
      [l('Wochencheck durchführen', 'Run the weekly check'), ads.weeklyPrompt(locale, a)],
    ] : [],
  };
}

export function Certificate({ locale }: { locale: Locale }) {
  const [record, setRecord] = useState<{ finished: SeriesId[]; prompts: ReturnType<typeof promptLibrary> } | null>(null);
  useEffect(() => { setRecord({ finished: readFinished(), prompts: promptLibrary(locale) }); }, [locale]);
  const l = (de: string, en: string) => tr(locale, de, en);
  const guides = seriesGuides(locale);
  if (!record) return <main id="main" className="page-width" aria-busy="true">{l('Fortschritt wird geladen …', 'Loading your progress…')}</main>;
  if (!hasCertificate(locale, record.finished)) return <main id="main" className="page-width certificate-page">
    <h1>{l('Dein Website-Zertifikat', 'Your website certificate')}</h1>
    <p>{l('Schließe diese Anleitungen in diesem Browser ab, um dein Zertifikat zu öffnen.', 'Finish these guides in this browser to unlock your certificate.')}</p>
    <ul>{guides.filter(g => !g.optional && !record.finished.includes(g.id)).map(g => <li key={g.id}><Link href={g.path}>{g.title}</Link></li>)}</ul>
  </main>;

  const completed = guides.filter(g => record.finished.includes(g.id));
  const outcomes = {
    basics: l('Deiner KI einen Auftrag geben und das Ergebnis prüfen', 'Brief your AI and check its work'),
    website: l('Deine eigene Website bauen, prüfen und veröffentlichen', 'Build, preview and publish your own website'),
    legal: l('Impressum und Datenschutzerklärung einbinden', 'Add your legal notice and privacy policy'),
    seo: l('Deine Website in der Google Search Console betreuen', 'Look after your site in Google Search Console'),
    ads: l('Eine Anzeigenkampagne planen und auswerten', 'Plan and review an ad campaign'),
  };
  return <main id="main" className="page-width certificate-page">
    <section className="certificate-sheet">
      <div className="certificate-seal" aria-hidden="true">DIY<br/>✳</div>
      <p className="eyebrow">{l('Abschlusszertifikat · Website-Reihe', 'Certificate of completion · Website series')}</p>
      <h1>{l('Diese Website hast du gebaut.', 'You built this website.')}</h1>
      <p>{l('Von der ersten Frage an deine KI bis zur veröffentlichten Seite: Du hast jetzt einen Ort, an dem Menschen deinen Betrieb finden können. Und wenn sich morgen etwas ändert, weißt du, wie du selbst weitermachst.', 'From your first question to a published page, you’ve made a place where people can find your business. When something changes tomorrow, you know how to take it from here.')}</p>
      <ul>{completed.map(g => <li key={g.id}><span aria-hidden="true">✓ </span>{outcomes[g.id]}</li>)}</ul>
      <small>{l('DIY with AI · Basierend auf deinen in diesem Browser bestätigten Abschlüssen.', 'DIY with AI · Based on the guides you marked complete in this browser.')}</small>
    </section>
    <button className="button secondary certificate-print" type="button" onClick={() => window.print()}>{l('Zertifikat drucken / als PDF speichern', 'Print certificate / save as PDF')}</button>
    <section className="certificate-prompts">
      <h2>{l('Deine Prompts zum Weiterarbeiten', 'Your prompts for what comes next')}</h2>
      <p>{l('Wähle eine Aufgabe und kopiere den Prompt für deine KI.', 'Choose a task and copy the prompt into your AI.')}</p>
      {completed.map(g => <section key={g.id}><h3>{g.short}</h3>{record.prompts[g.id].map(([label, text]) => <details key={label}>
        <summary>{label}</summary><CopyBlock locale={locale} label={label} text={text} />
      </details>)}</section>)}
    </section>
  </main>;
}
