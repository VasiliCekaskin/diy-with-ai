'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { tr } from '@/lib/i18n';
import { QUESTS, STEP_HELP, STOP } from '@/lib/quest';
import { recoveryMode } from '@/lib/recovery';
import { SERIES, seriesGuide, type SeriesId } from '@/lib/series';
import { STEP_TIME, formatRange, guideTime } from '@/lib/timing';
import type { Locale } from '@/lib/types';
import { useProgress } from './GuideSeries';

const L = (locale: Locale, x: [string, string]) => tr(locale, x[0], x[1]);

/**
 * Repeated at every step, always the same three questions – so nobody gets lost:
 * why am I doing this, what is happening on my computer, how do I stay in control.
 */
export function StepCompass({ locale, guide, step }: { locale: Locale; guide: SeriesId; step: string }) {
  const help = STEP_HELP[guide]?.[step];
  if (!help) return null;
  const ids = Object.keys(STEP_TIME[guide]);
  const i = ids.indexOf(step);
  const prev = i > 0 ? STEP_HELP[guide][ids[i - 1]] : null;
  const showStop = step !== 'start' && (recoveryMode(guide, step) === 'agent' || step === 'agent');
  return (
    <details key={step} className="compass chapter-context">
      <summary>{tr(locale, "Hintergrund zu diesem Schritt", "About this step")}</summary>
      {prev ? <p className="compass-done"><span aria-hidden="true">✓</span> {tr(locale, 'Geschafft:', 'Done:')} <strong>{L(locale, prev.done)}</strong> <span className="compass-count">{tr(locale, `Schritt ${i + 1} von ${ids.length}`, `Step ${i + 1} of ${ids.length}`)}</span></p> : null}
      <dl>
        <div><dt>{tr(locale, 'Warum mache ich das gerade?', 'Why am I doing this now?')}</dt><dd>{L(locale, help.why)}</dd></div>
        <div><dt>{tr(locale, 'Was passiert auf meinem Computer?', 'What’s happening on my computer?')}</dt><dd>{L(locale, help.computer)}</dd></div>
        <div><dt>{tr(locale, 'Wie behalte ich die Kontrolle?', 'How do I stay in control?')}</dt><dd>{L(locale, help.control)}</dd></div>
      </dl>
      {showStop ? <p className="compass-stop"><strong>{tr(locale, 'Notbremse', 'Emergency stop')}</strong> {L(locale, STOP)}</p> : null}
    </details>
  );
}

/** Top of every guide: the goal in one sentence, time and reward – everything else is one click away. */
export function QuestStart({ locale, guide }: { locale: Locale; guide: SeriesId }) {
  const q = QUESTS[guide];
  const time = guideTime(guide);
  return (
    <div className="quest-start">
      <div><span className="qs-label">{tr(locale, 'Ziel', 'Goal')}</span><p>{L(locale, q.goal)}</p></div>
      <div><span className="qs-label">{tr(locale, 'Dauer', 'Time')}</span><p>{tr(locale, `ca. ${Math.round(time.you / 5) * 5} Min. du + KI · insgesamt ${formatRange(locale, [time.lo, time.hi])}`, `about ${Math.round(time.you / 5) * 5} min you + AI · ${formatRange(locale, [time.lo, time.hi])} in total`)}</p></div>
      <div><span className="qs-label">{tr(locale, 'Belohnung', 'Reward')}</span><p><strong>{L(locale, q.reward)}</strong></p></div>
    </div>
  );
}

/** Home page: the five parts as a quest log – status, reward, one button. */
export function QuestPath({ locale }: { locale: Locale }) {
  const progress = useProgress();
  return (
    <ol className="quest-path">
      {SERIES.map(id => {
        const g = seriesGuide(locale, id);
        const total = Object.keys(STEP_TIME[id]).length;
        const done = Math.min(progress[id], total);
        const state = done >= total ? 'done' : done > 0 ? 'started' : 'new';
        const time = guideTime(id);
        return (
          <li key={id} className={`quest ${state} ${g.optional ? 'optional' : ''}`}>
            <div className={`guide-tile-art art-${id}`} aria-hidden="true"><span className="tile-window"><i /><b>{{ basics: '>_', website: 'www.', legal: '§', seo: '⌕', ads: '↗' }[id]}</b><i /></span></div>
            <div className="quest-body">
              <p className="quest-status">{state === 'done' ? tr(locale, 'Geschafft', 'Complete') : state === 'started' ? tr(locale, `Angefangen · ${done} von ${total} Schritten`, `Started · ${done} of ${total} steps`) : g.optional ? tr(locale, 'Optional', 'Optional') : tr(locale, 'Noch nicht begonnen', 'Not started')}</p>
              <h3>{g.title}</h3>
              <p className="quest-reward">{L(locale, QUESTS[id].reward)}</p>
              <p className="quest-time">{formatRange(locale, [time.lo, time.hi])}</p>
              <div className="quest-bar" aria-hidden="true"><i style={{ width: `${(done / total) * 100}%` }} /></div>
            </div>
            <Link className={`button ${state === 'done' ? 'secondary' : 'primary'}`} href={g.path}>{state === 'done' ? tr(locale, 'Ansehen', 'View') : state === 'started' ? tr(locale, 'Weitermachen', 'Continue') : tr(locale, 'Starten', 'Start')}</Link>
          </li>
        );
      })}
    </ol>
  );
}

/** Links like #proof-control point into closed <details>: open the one that holds the target. */
export function OpenOnHash() {
  useEffect(() => {
    const open = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      const el = document.getElementById(id);
      let d = el?.closest('details');
      while (d) { d.open = true; d = d.parentElement?.closest('details') ?? null; }
      el?.scrollIntoView({ block: 'start' });
    };
    open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, []);
  return null;
}
