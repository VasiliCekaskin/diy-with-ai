'use client';

import Link from 'next/link';
import { CONTACT_EMAIL } from '@/lib/guide';
import { faqFor } from '@/lib/faq';
import { tr } from '@/lib/i18n';
import { difficultyLabel, partLabel, requiredFor, seriesGuide, type SeriesId } from '@/lib/series';
import type { Locale } from '@/lib/types';
import { SeriesNext, useFinished } from './GuideSeries';

/** Wiki-style details box: start point, difficulty, length, requirements, what you need – before you start. */
export function GuideDetails({ locale, current }: { locale: Locale; current: SeriesId }) {
  const g = seriesGuide(locale, current);
  const finished = useFinished(current, false);
  const unlocks = requiredFor(locale, current);
  const dots = '●'.repeat(g.difficulty) + '○'.repeat(3 - g.difficulty);
  return (
    <section className="guide-details" aria-labelledby={`details-${current}`}>
      <h2 id={`details-${current}`}>{tr(locale, 'Auf einen Blick', 'At a glance')}</h2>
      <dl>
        <div><dt>{tr(locale, 'Teil', 'Part')}</dt><dd>{partLabel(locale, current)}{g.optional ? tr(locale, ' · optional', ' · optional') : ''}</dd></div>
        <div><dt>{tr(locale, 'Start', 'Start point')}</dt><dd>{g.start}</dd></div>
        <div><dt>{tr(locale, 'Schwierigkeit', 'Difficulty')}</dt><dd><span className={`difficulty d${g.difficulty}`} aria-hidden="true">{dots}</span> {difficultyLabel(locale, g.difficulty)}</dd></div>
        <div><dt>{tr(locale, 'Dauer', 'Length')}</dt><dd>{g.length}</dd></div>
        <div className="wide"><dt>{tr(locale, 'Voraussetzungen', 'Requirements')}</dt><dd><ul className="req-list">
          {g.requires.map(r => { const rg = seriesGuide(locale, r.id); const done = finished.includes(r.id); return <li key={r.id} className={done ? 'done' : ''}><span aria-hidden="true">{done ? '✓' : '○'}</span><span><Link href={rg.path}>{rg.title}</Link> <em>({r.note})</em>{done ? <span className="sr-only">{tr(locale, ' – erledigt', ' – done')}</span> : null}</span></li>; })}
          {g.skills.map(s => <li key={s}><span aria-hidden="true">○</span><span>{s}</span></li>)}
          {g.recommends.map(id => { const rg = seriesGuide(locale, id); const done = finished.includes(id); return <li key={id} className={`rec ${done ? 'done' : ''}`}><span aria-hidden="true">{done ? '✓' : '·'}</span><span>{tr(locale, 'Empfohlen: ', 'Recommended: ')}<Link href={rg.path}>{rg.title}</Link></span></li>; })}
        </ul></dd></div>
        <div className="wide"><dt>{tr(locale, 'Das brauchst du', 'You need')}</dt><dd><ul className="need-list">{g.need.map(n => <li key={n}>{n}</li>)}</ul></dd></div>
        {g.nice.length ? <div className="wide"><dt>{tr(locale, 'Hilfreich', 'Helpful')}</dt><dd><ul className="need-list nice">{g.nice.map(n => <li key={n}>{n}</li>)}</ul></dd></div> : null}
        {unlocks.length ? <div className="wide"><dt>{tr(locale, 'Baut darauf auf', 'Leads to')}</dt><dd>{unlocks.map((u, i) => <span key={u.id}>{i ? ' · ' : ''}<Link href={u.path}>{u.title}</Link></span>)}</dd></div> : null}
      </dl>
    </section>
  );
}

/** "Let me do it for you" – deliberately quiet, never a button that competes with the guide. */
export function DoneForYou({ locale, current }: { locale: Locale; current: SeriesId }) {
  const g = seriesGuide(locale, current);
  const subject = encodeURIComponent(tr(locale, `Bitte für mich erledigen: ${g.title}`, `Please handle it for me: ${g.title}`));
  return (
    <details className="done-for-you">
      <summary>{tr(locale, 'Keine Lust auf den ganzen Aufwand?', 'Rather skip the hassle altogether?')}</summary>
      <p>{tr(locale,
        `Lass mich – Vasili Cekaskin – das für dich erledigen. Du bekommst das komplette Paket zu einem sehr fairen Preis, weil ich ehrlich gesagt auch mit KI arbeite. Ich richte genau das ein, was in dieser Anleitung steht, und kümmere mich darum. Für Änderungen oder Fragen schreibst du mir einfach eine E-Mail. Ein Teil jedes Auftrags geht an Organisationen, die gerade jetzt helfen – du suchst aus, welche.`,
        `Let me – Vasili Cekaskin – handle it for you. You get the full package at a very fair price because, to be honest, I use AI too. I set up exactly what’s in this guide and look after it. For changes or questions you simply send me an email. A share of every job goes to organizations helping right now – you choose which.`)}</p>
      <a className="text-link" href={`mailto:${CONTACT_EMAIL}?subject=${subject}`}>{tr(locale, `E-Mail an ${CONTACT_EMAIL}`, `Email ${CONTACT_EMAIL}`)}</a>
    </details>
  );
}

/** Below every guide: how to keep it running, then the next guide in the series. */
export function WhatsNext({ locale, current, justFinished = false }: { locale: Locale; current: SeriesId; justFinished?: boolean }) {
  const g = seriesGuide(locale, current);
  return (
    <section className="whats-next" aria-labelledby={`next-${current}`}>
      <h2 id={`next-${current}`}>{tr(locale, 'Wie geht’s weiter?', 'What’s next?')}</h2>
      <div className="whats-next-grid">
        <div>
          <h3>{tr(locale, 'Wenn du hier fertig bist', 'Once you’re done here')}</h3>
          <ul className="routine">{g.routine.map(r => <li key={r}>{r}</li>)}</ul>
        </div>
        <SeriesNext locale={locale} current={current} finishedNow={justFinished} />
      </div>
      <DoneForYou locale={locale} current={current} />
    </section>
  );
}

/** "What if …?" – the worries that stop people, answered honestly. */
export function GuideFaq({ locale, current }: { locale: Locale; current: SeriesId }) {
  const items = faqFor(locale, current);
  return (
    <section className="guide-faq" aria-labelledby={`faq-${current}`}>
      <h2 id={`faq-${current}`}>{tr(locale, 'Was, wenn …? Häufige Sorgen', 'What if …? Common worries')}</h2>
      <p className="faq-intro">{tr(locale, 'Die Gründe, warum viele sagen „Website? Lass mal.“ – und was du wirklich tun kannst. Allgemeine Informationen, keine Rechtsberatung.', 'The reasons many people say “A website? Forget it.” – and what you can actually do. General information, not legal advice.')}</p>
      {items.map(item => (
        <details key={item.q} className="faq-item">
          <summary>{item.q}</summary>
          {item.a.map(p => <p key={p}>{p}</p>)}
          {item.links?.length ? <p className="faq-links">{item.links.map(l => <a key={l.href} href={l.href} target="_blank" rel="noreferrer">{l.label}</a>)}</p> : null}
        </details>
      ))}
    </section>
  );
}
