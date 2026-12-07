'use client';

import { TutorialResource } from './TutorialLayout';

import { useEffect, useRef, useState } from 'react';
import { tr } from '@/lib/i18n';
import { seriesGuide, type SeriesId } from '@/lib/series';
import {
  ESTIMATES, STEP_TIME, TIME_STORAGE_KEY, formatMinutes, formatRange, guideRange, helpMailto, paceOf, paceText, parseTimeLog, stuckPrompt, type TimeLog,
} from '@/lib/timing';
import type { Agent, Locale, Os } from '@/lib/types';
import { RecoveryBox, openRecovery } from './RecoveryBox';
import { StepCompass } from './Compass';

const TICK = 15;
/** Stop counting after this long without any activity on the page (the visitor may have left). */
const IDLE_LIMIT = 30 * 60;

function readLog(): TimeLog {
  try { return parseTimeLog(JSON.parse(window.localStorage.getItem(TIME_STORAGE_KEY) ?? 'null')); } catch { return {}; }
}

/**
 * Under the step title: "⏱ 12 min · usually 10–20 min · right on track", plus the guide total.
 * When a step takes clearly longer than usual, a calm bar appears at the top of the screen:
 * a prompt to paste into the AI, or an email to me. Dismissible per step.
 */
export function StepTimer({ locale, guide, step, stepTitle, os = null, agent = null, folder }: {
  locale: Locale; guide: SeriesId; step: string; stepTitle: string; os?: Os | null; agent?: Agent | null; folder?: string;
}) {
  const [log, setLog] = useState<TimeLog>({});
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const lastActive = useRef(0);

  useEffect(() => {
    setLog(readLog());
    lastActive.current = Date.now();
    const mark = () => { lastActive.current = Date.now(); };
    const events = ['pointerdown', 'keydown', 'scroll', 'focus'] as const;
    events.forEach(e => window.addEventListener(e, mark, { passive: true }));
    const id = window.setInterval(() => {
      if (document.hidden || (Date.now() - lastActive.current) / 1000 > IDLE_LIMIT) return;
      const next = readLog();
      const g = { ...(next[guide] ?? {}) };
      g[step] = (g[step] ?? 0) + TICK;
      next[guide] = g;
      try { window.localStorage.setItem(TIME_STORAGE_KEY, JSON.stringify(next)); } catch { /* private mode */ }
      setLog(next);
    }, TICK * 1000);
    return () => { window.clearInterval(id); events.forEach(e => window.removeEventListener(e, mark)); };
  }, [guide, step]);

  const range = ESTIMATES[guide][step];
  if (!range) return null;
  const [you, ai] = STEP_TIME[guide][step] ?? [0, 0];
  const spent = log[guide]?.[step] ?? 0;
  const total = Object.values(log[guide] ?? {}).reduce((a, b) => a + b, 0);
  const pace = paceOf(spent, range);
  const g = seriesGuide(locale, guide);
  const showBar = pace === 'stuck' && !dismissed.includes(step);
  const prompt = stuckPrompt(locale, g.title, stepTitle, g.url);

  async function copy() {
    try { await navigator.clipboard.writeText(prompt); setCopied(true); window.setTimeout(() => setCopied(false), 2500); } catch { /* clipboard blocked */ }
  }

  return (
    <TutorialResource>
      <details className="chapter-context" key={step}>
        <summary>{tr(locale, "Zeit für diesen Schritt", "Time for this step")}</summary>
        <p className={`step-timer pace-${pace}`}>
        <span className="timer-label">{tr(locale, 'Zeit', 'Time')}</span>{' '}
        {spent >= 60
          ? tr(locale, `Du: ${formatMinutes(locale, spent)} · üblich ${formatRange(locale, range)} · `, `You: ${formatMinutes(locale, spent)} · usually ${formatRange(locale, range)} · `)
          : tr(locale, `Üblich: ca. ${you} Min. du${ai ? ` + ${ai} Min. KI` : ''} (mit Hängern bis ${range[1]} Min.) · `, `Usually: about ${you} min you${ai ? ` + ${ai} min AI` : ''} (up to ${range[1]} min with hiccups) · `)}
        <strong>{spent >= 60 ? paceText(locale, pace) : tr(locale, 'Die Uhr läuft nur, solange diese Seite offen ist.', 'The clock only runs while this page is open.')}</strong>
        {total >= 60 ? <span className="timer-total">{tr(locale, ` · Diese Anleitung bisher: ${formatMinutes(locale, total)} (üblich ${formatRange(locale, guideRange(guide))})`, ` · This guide so far: ${formatMinutes(locale, total)} (usually ${formatRange(locale, guideRange(guide))})`)}</span> : null}
        </p>
      </details>
      {showBar ? (
        <div className="stuck-bar" role="status">
          <span className="stuck-text"><strong>{tr(locale, 'Hängst du fest?', 'Are you stuck?')}</strong> {tr(locale, 'Kein Problem – füg das bei deiner KI ein:', 'No problem – paste this into your AI:')}</span>
          <button type="button" className="button primary small" onClick={copy}>{copied ? tr(locale, '✓ Kopiert', '✓ Copied') : tr(locale, 'Hilfe-Prompt kopieren', 'Copy help prompt')}</button>
          <button type="button" className="button secondary small" onClick={openRecovery}>{tr(locale, 'Mein Problem auswählen', 'Pick my exact problem')}</button>
          <span className="stuck-or">{tr(locale, 'oder', 'or')}</span>
          <a className="button secondary small" href={helpMailto(locale, g.title, stepTitle)}>{tr(locale, 'Kontaktier mich für Hilfe', 'Contact me for help')}</a>
          <button type="button" className="stuck-close" aria-label={tr(locale, 'Schließen', 'Close')} onClick={() => setDismissed(d => [...d, step])}>✕</button>
        </div>
      ) : null}
      <StepCompass locale={locale} guide={guide} step={step} />
      <RecoveryBox locale={locale} guide={guide} step={step} guideTitle={g.title} stepTitle={stepTitle} url={g.url} os={os} agent={agent} folder={folder} />
    </TutorialResource>
  );
}
