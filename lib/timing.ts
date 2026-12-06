/**
 * Rough, honest time estimates per step (minutes, first time through) and the gentle time tracking.
 * Time is counted only while this page is open and not hidden, in small ticks; long gaps (sleep, lunch)
 * are never counted. Everything stays in this browser.
 */
import { CONTACT_EMAIL, t } from './guide';
import type { SeriesId } from './series';
import type { Locale } from './types';

/**
 * Per step: [your own minutes, minutes the AI works on its own] for a smooth first run.
 * Calibrated so a guide is about 1 hour of your time plus AI time; with hiccups 1–3 hours.
 */
export const STEP_TIME: Record<SeriesId, Record<string, [number, number]>> = {
  basics: { start: [2, 0], app: [12, 0], ask: [18, 2], files: [14, 2], agent: [12, 8] },
  website: { start: [2, 0], agent: [8, 4], accounts: [12, 5], build: [12, 10], preview: [6, 2], launch: [10, 8] },
  legal: { start: [2, 0], agent: [3, 2], audit: [5, 8], texts: [22, 8], keep: [3, 2] },
  seo: { start: [2, 0], agent: [3, 2], console: [15, 5], seo: [8, 15], keep: [5, 3] },
  ads: { start: [2, 0], agent: [3, 2], plan: [22, 10], launch: [25, 10], measure: [10, 3] },
};

/** Hiccups (a failed login, a retry, a question) usually stretch a step to about twice its smooth time. */
const HICCUPS = 2.2;

/** Range per step in minutes: smooth run → with hiccups. Used for the pace and the "stuck" bar. */
export const ESTIMATES: Record<SeriesId, Record<string, [number, number]>> = Object.fromEntries(
  Object.entries(STEP_TIME).map(([g, steps]) => [g, Object.fromEntries(Object.entries(steps).map(([id, [you, ai]]) => {
    const lo = you + ai;
    return [id, [lo, Math.max(lo + 3, Math.round(lo * HICCUPS))]];
  }))]),
) as Record<SeriesId, Record<string, [number, number]>>;

export function guideTime(guide: SeriesId) {
  const steps = Object.values(STEP_TIME[guide]);
  const you = steps.reduce((a, [y]) => a + y, 0);
  const ai = steps.reduce((a, [, x]) => a + x, 0);
  const [lo, hi] = guideRange(guide);
  return { you, ai, lo, hi };
}

const approx = (locale: Locale, m: number) => m >= 50 && m <= 70 ? t(locale, 'ca. 1 Std.', 'about 1 h') : m > 70 ? formatRange(locale, [m, m]).replace(/^([\d,.]+)–\1/, '$1') : t(locale, `ca. ${Math.round(m / 5) * 5} Min.`, `about ${Math.round(m / 5) * 5} min`);

/** "about 1 h of your time + about 30 min AI work · 1.5–3 h with hiccups" */
export function guideTimeText(locale: Locale, guide: SeriesId) {
  const g = guideTime(guide);
  return t(locale,
    `${approx(locale, g.you)} deine Zeit + ${approx(locale, g.ai)} arbeitet die KI · mit Hängern ${formatRange(locale, [g.lo, g.hi])}`,
    `${approx(locale, g.you)} of your time + ${approx(locale, g.ai)} the AI works · ${formatRange(locale, [g.lo, g.hi])} with hiccups`);
}

/** Short form for cards: "about 1 h you + AI · 1.5–3 h" */
export function guideTimeShort(locale: Locale, guide: SeriesId) {
  const g = guideTime(guide);
  return t(locale, `${approx(locale, g.you)} du + KI · insgesamt ${formatRange(locale, [g.lo, g.hi])}`, `${approx(locale, g.you)} you + AI · ${formatRange(locale, [g.lo, g.hi])} in total`);
}

export const TIME_STORAGE_KEY = 'diy-with-ai:time';
export type TimeLog = Partial<Record<SeriesId, Record<string, number>>>;

/** Validates whatever is in storage: guide → step → seconds (non-negative, capped at 24 h per step). */
export function parseTimeLog(raw: unknown): TimeLog {
  const out: TimeLog = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const guide of Object.keys(ESTIMATES) as SeriesId[]) {
    const g = (raw as Record<string, unknown>)[guide];
    if (!g || typeof g !== 'object') continue;
    const steps: Record<string, number> = {};
    for (const step of Object.keys(ESTIMATES[guide])) {
      const v = (g as Record<string, unknown>)[step];
      if (typeof v === 'number' && Number.isFinite(v) && v >= 0) steps[step] = Math.min(Math.round(v), 86400);
    }
    out[guide] = steps;
  }
  return out;
}

export const guideRange = (guide: SeriesId): [number, number] =>
  Object.values(ESTIMATES[guide]).reduce<[number, number]>((a, [lo, hi]) => [a[0] + lo, a[1] + hi], [0, 0]);

export function formatMinutes(locale: Locale, seconds: number) {
  const m = Math.max(0, Math.round(seconds / 60));
  if (m < 60) return t(locale, `${m} Min.`, `${m} min`);
  const h = Math.floor(m / 60);
  return t(locale, `${h} Std. ${m % 60} Min.`, `${h} h ${m % 60} min`);
}
export function formatRange(locale: Locale, [lo, hi]: [number, number]) {
  if (hi < 90) return t(locale, `${lo}–${hi} Min.`, `${lo}–${hi} min`);
  const h = (m: number) => (Math.round(m / 30) / 2).toString().replace('.', locale === 'de' ? ',' : '.');
  return t(locale, `${h(lo)}–${h(hi)} Std.`, `${h(lo)}–${h(hi)} h`);
}

export type Pace = 'quick' | 'onTrack' | 'takingTime' | 'stuck';

/** Friendly pace. "Stuck" only after clearly more than the usual maximum – never framed as failure. */
export function paceOf(seconds: number, [lo, hi]: [number, number]): Pace {
  const m = seconds / 60;
  if (m < lo * 0.8) return 'quick';
  if (m <= hi) return 'onTrack';
  if (m < Math.max(hi * 1.5, hi + 10)) return 'takingTime';
  return 'stuck';
}

export function paceText(locale: Locale, pace: Pace) {
  return {
    quick: t(locale, 'Schnell unterwegs 👍', 'Moving fast 👍'),
    onTrack: t(locale, 'Genau im Plan', 'Right on track'),
    takingTime: t(locale, 'Lass dir Zeit – beim ersten Mal ist das normal', 'Take your time – that’s normal the first time'),
    stuck: t(locale, 'Länger als üblich – völlig okay, Hilfe ist da', 'Longer than usual – totally fine, help is here'),
  }[pace];
}

/** What to paste into the AI when a step takes much longer than usual. */
export function stuckPrompt(locale: Locale, guideTitle: string, stepTitle: string, url: string) {
  return t(locale,
    `Ich hänge fest bei „${stepTitle}“ in der Anleitung „${guideTitle}“ (${url}). Ich bin Anfänger:in. Bitte: 1) Schau nach, was von diesem Schritt schon erledigt ist (Dateien, Notizen, Einstellungen) und sag es mir in einfachen Worten. 2) Frag mich, was ich gerade auf dem Bildschirm sehe. 3) Hilf mir dann, den Schritt fertig zu machen – immer nur eine Aktion auf einmal, und warte auf mein „fertig“. Ändere nichts ohne mein OK.`,
    `I’m stuck at “${stepTitle}” in the guide “${guideTitle}” (${url}). I’m a beginner. Please: 1) check what of this step is already done (files, notes, settings) and tell me in simple words. 2) Ask me what I currently see on screen. 3) Then help me finish the step – one action at a time, and wait for my “done”. Don’t change anything without my OK.`);
}

export const helpMailto = (locale: Locale, guideTitle: string, stepTitle: string) =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(t(locale, `Hilfe bei „${stepTitle}“ (${guideTitle})`, `Help with “${stepTitle}” (${guideTitle})`))}`;

/** Relative width of a step on the stepper ruler (minutes of a smooth run, with a floor so short steps stay clickable). */
export const stepWeight = (guide: SeriesId, step: string) => { const [you, ai] = STEP_TIME[guide][step] ?? [5, 0]; return Math.max(you + ai, 7); };
export const stepMinutes = (guide: SeriesId, step: string) => { const [you, ai] = STEP_TIME[guide][step] ?? [0, 0]; return `${you + ai}′`; };
