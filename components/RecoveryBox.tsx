'use client';

import { useState } from 'react';
import { tr } from '@/lib/i18n';
import { recoveryMode, recoveryProblems, recoveryPrompt } from '@/lib/recovery';
import type { SeriesId } from '@/lib/series';
import type { Agent, Locale, Os } from '@/lib/types';

export const RECOVERY_ID = 'recovery';

/**
 * "Something not working?" – pick the problem (or describe it), copy a prompt that makes the AI
 * investigate the actual cause first and then guide the repair one step at a time.
 */
export function RecoveryBox(props: {
  locale: Locale; guide: SeriesId; step: string; guideTitle: string; stepTitle: string; url: string;
  os: Os | null; agent: Agent | null; folder?: string;
}) {
  const { locale, guide, step } = props;
  const problems = recoveryProblems(guide, step);
  const [picked, setPicked] = useState<string>('');
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);
  const problem = problems.find(p => p.id === picked) ?? null;
  const ready = picked !== '' && (picked !== 'other' || text.trim().length > 3);
  const prompt = ready ? recoveryPrompt(locale, { ...props, problem, userText: text }) : '';
  const chat = recoveryMode(guide, step) === 'chat';

  async function copy() {
    try { await navigator.clipboard.writeText(prompt); setCopied(true); window.setTimeout(() => setCopied(false), 2500); } catch { /* clipboard blocked */ }
  }

  return (
    <details className="recovery" id={RECOVERY_ID} onToggle={() => setCopied(false)}>
      <summary>{tr(locale, 'Etwas klappt nicht? Hier wieder in die Spur kommen', 'Something not working? Get back on track here')}</summary>
      <div className="recovery-body">
        <p className="recovery-lead">{tr(locale, 'Wähl, was passiert ist. Du bekommst einen Prompt, mit dem deine KI erst selbst nachsieht, woran es liegt – und dich dann Schritt für Schritt durch die Reparatur führt.', 'Pick what happened. You get a prompt that makes your AI first check for itself what’s wrong – and then walk you through the fix step by step.')}</p>
        <fieldset className="recovery-options">
          <legend className="sr-only">{tr(locale, 'Was ist passiert?', 'What happened?')}</legend>
          {[...problems.map(p => ({ id: p.id, label: tr(locale, ...p.label) })), { id: 'other', label: tr(locale, 'Etwas anderes', 'Something else') }].map(o => (
            <label key={o.id} className={picked === o.id ? 'picked' : ''}>
              <input type="radio" name={`recovery-${guide}-${step}`} value={o.id} checked={picked === o.id} onChange={() => { setPicked(o.id); setCopied(false); }} />
              {o.label}
            </label>
          ))}
        </fieldset>
        {picked ? (
          <label className="recovery-text">
            <span>{picked === 'other'
              ? tr(locale, 'Beschreib kurz, was passiert ist (z. B. „Ich habe das Konto erstellt, aber es geht trotzdem nicht“):', 'Briefly describe what happened (e.g. “I created the account but it still won’t work”):')
              : tr(locale, 'Optional – in deinen Worten, oder die genaue Fehlermeldung:', 'Optional – in your own words, or the exact error message:')}</span>
            <textarea rows={3} maxLength={600} value={text} onChange={e => { setText(e.target.value); setCopied(false); }} />
          </label>
        ) : null}
        {ready ? (
          <div className="recovery-go">
            <button type="button" className="button primary" onClick={copy}>{copied ? tr(locale, '✓ Kopiert – jetzt bei der KI einfügen', '✓ Copied – now paste it into your AI') : tr(locale, 'Hilfe-Prompt kopieren', 'Copy help prompt')}</button>
            <p className="recovery-where">{chat
              ? tr(locale, 'Füg ihn in die KI-App oder auf claude.ai bzw. chatgpt.com im Browser ein – das klappt auch, wenn die KI im Terminal gerade nicht läuft.', 'Paste it into the AI app, or claude.ai / chatgpt.com in the browser – this works even if the AI in the terminal isn’t running right now.')
              : tr(locale, 'Füg ihn bei deiner KI im Terminal ein. Läuft die gar nicht mehr? Dann nimm die Hilfe im Schritt „Deine KI starten“.', 'Paste it into your AI in the terminal. Isn’t that running at all? Then use the help in the “Start your AI” step.')}</p>
            <details className="recovery-preview"><summary>{tr(locale, 'Prompt ansehen', 'See the prompt')}</summary><pre>{prompt}</pre></details>
          </div>
        ) : null}
      </div>
    </details>
  );
}

/** Opens the box and scrolls to it (used by the "stuck" bar). */
export function openRecovery() {
  const el = document.getElementById(RECOVERY_ID) as HTMLDetailsElement | null;
  if (!el) return;
  el.open = true;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
