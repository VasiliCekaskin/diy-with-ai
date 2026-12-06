'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { STORAGE_KEY as WEBSITE_STORAGE_KEY, parseSaved } from '@/lib/guide';
import { tr } from '@/lib/i18n';
import { LEGAL_STORAGE_KEY, parseSavedLegal } from '@/lib/legal-guide';
import { SEO_STORAGE_KEY, parseSavedSeo } from '@/lib/seo-guide';
import { ADS_STORAGE_KEY, parseSavedAds } from '@/lib/ads-guide';
import { BASICS_STORAGE_KEY, parseSavedBasics } from '@/lib/basics-guide';
import { SERIES, nextInSeries, partLabel, seriesGuide, seriesGuides, seriesName, type SeriesId } from '@/lib/series';
import type { Locale } from '@/lib/types';

/** Which guides of the series this browser has finished (read from each guide's saved progress). */
export function readGuideRecord(key: string): unknown {
  try { return JSON.parse(window.localStorage.getItem(key) ?? 'null'); }
  catch { return null; }
}

export function readFinished(): SeriesId[] {
  const out: SeriesId[] = [];
  if (parseSavedBasics(readGuideRecord(BASICS_STORAGE_KEY)).done.includes('agent')) out.push('basics');
  if (parseSaved(readGuideRecord(WEBSITE_STORAGE_KEY)).done.includes('launch')) out.push('website');
  if (parseSavedLegal(readGuideRecord(LEGAL_STORAGE_KEY)).done.includes('keep')) out.push('legal');
  if (parseSavedSeo(readGuideRecord(SEO_STORAGE_KEY)).done.includes('keep')) out.push('seo');
  if (parseSavedAds(readGuideRecord(ADS_STORAGE_KEY)).done.includes('measure')) out.push('ads');
  return out;
}

export function useFinished(current?: SeriesId, justFinished = false) {
  const [finished, setFinished] = useState<SeriesId[]>([]);
  useEffect(() => { const f = readFinished(); setFinished(current && justFinished && !f.includes(current) ? [...f, current] : f); }, [current, justFinished]);
  return finished;
}

export function hasCertificate(locale: Locale, finished: SeriesId[]) {
  return seriesGuides(locale).every(g => g.optional || finished.includes(g.id));
}

export function CertificateLink({ locale }: { locale: Locale }) {
  const finished = useFinished();
  return hasCertificate(locale, finished) ? <AwardLink locale={locale} /> : null;
}

function AwardLink({ locale }: { locale: Locale }) {
  return <p className="award-link"><Link className="button primary" href={`/${locale}/certificate`}>{tr(locale, 'Dein Zertifikat und deine Prompts öffnen', 'Open your certificate and prompts')} →</Link></p>;
}

/** The numbered strip at the top of every guide: where this guide sits in the series. */
export function SeriesStrip({ locale, current }: { locale: Locale; current: SeriesId }) {
  const finished = useFinished(current, false);
  return (
    <nav className="series-strip" aria-label={seriesName(locale)}>
      <span className="series-name">{seriesName(locale)} · {partLabel(locale, current)}</span>
      <ol>
        {seriesGuides(locale).map(g => {
          const done = finished.includes(g.id);
          const inner = <><span className="series-dot" aria-hidden="true">{done ? '✓' : g.part}</span>{g.short}{done ? <span className="sr-only">{tr(locale, ' (erledigt)', ' (done)')}</span> : null}</>;
          return <li key={g.id} className={`${g.id === current ? 'current' : ''} ${done ? 'done' : ''}`}>
            {g.id === current ? <span aria-current="page">{inner}</span> : <Link href={g.path}>{inner}</Link>}
          </li>;
        })}
      </ol>
    </nav>
  );
}

/** On a finish screen: the next unfinished guide of the series, then the whole series. */
export function SeriesNext({ locale, current, finishedNow = false }: { locale: Locale; current: SeriesId; finishedNow?: boolean }) {
  const finished = useFinished(current, finishedNow);
  const next = nextInSeries(current, finished);
  const g = next ? seriesGuide(locale, next) : null;
  return (
    <div className="next-guide">
      {hasCertificate(locale, finished) ? <AwardLink locale={locale} /> : null}
      {g ? <>
        <strong>{tr(locale, `Nächster Schritt · ${partLabel(locale, g.id)}: ${g.title}`, `Next step · ${partLabel(locale, g.id)}: ${g.title}`)}</strong>
        <p>{g.why}</p>
        <Link className="button primary" href={g.path}>{tr(locale, `Weiter mit „${g.short}“ →`, `Go on with “${g.short}” →`)}</Link>
      </> : <>
        <strong>{tr(locale, `Du hast alle ${SERIES.length} Anleitungen geschafft.`, `You’ve finished all ${SERIES.length} guides.`)}</strong>
        <p>{tr(locale, 'Deine Website ist online, rechtlich aufgeräumt, bei Google angemeldet und beworben. Die Prompts zum Aktualisieren und Prüfen findest du jederzeit wieder in der jeweiligen Anleitung.', 'Your website is online, legally tidy, registered with Google and advertised. You’ll find the prompts for updating and checking any time in each guide.')}</p>
      </>}
      <ol className="series-list">
        {seriesGuides(locale).map(s => <li key={s.id} className={finished.includes(s.id) ? 'done' : ''}>
          <span aria-hidden="true">{finished.includes(s.id) ? '✓' : s.part}</span>
          {s.id === current ? <span>{s.title}{tr(locale, ' (diese Anleitung)', ' (this guide)')}</span> : <Link href={s.path}>{s.title}</Link>}
        </li>)}
      </ol>
    </div>
  );
}

/** How many steps of each guide this browser has done – for the quest path on the home page. */
export function useProgress() {
  const [p, setP] = useState<Record<SeriesId, number>>({ basics: 0, website: 0, legal: 0, seo: 0, ads: 0 });
  useEffect(() => {
    const read = (key: string) => { try { const raw = window.localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch { return null; } };
    setP({
      basics: parseSavedBasics(read(BASICS_STORAGE_KEY)).done.length,
      website: parseSaved(read(WEBSITE_STORAGE_KEY)).done.length,
      legal: parseSavedLegal(read(LEGAL_STORAGE_KEY)).done.length,
      seo: parseSavedSeo(read(SEO_STORAGE_KEY)).done.length,
      ads: parseSavedAds(read(ADS_STORAGE_KEY)).done.length,
    });
  }, []);
  return p;
}
