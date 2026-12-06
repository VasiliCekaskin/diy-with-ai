'use client';

import { useEffect, useState } from 'react';
import { tr } from '@/lib/i18n';
import { RULES, linkUrl, ruleText } from '@/lib/proof';
import type { Locale } from '@/lib/types';

const KEY = 'diy-with-ai:can';

/** "You can …" as a checklist the visitor ticks off, each with sources to learn more. Stays in this browser. */
export function CanChecklist({ locale }: { locale: Locale }) {
  const [done, setDone] = useState<string[]>([]);
  useEffect(() => {
    try { const v = JSON.parse(localStorage.getItem(KEY) ?? '[]'); if (Array.isArray(v)) setDone(v.filter(x => RULES.some(r => r.id === x))); } catch { /* ignore */ }
  }, []);
  const toggle = (id: string) => setDone(d => { const n = d.includes(id) ? d.filter(x => x !== id) : [...d, id]; try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* private mode */ } return n; });
  const other = tr(locale, 'Englisch', 'German');
  return (
    <div className="can-list">
      <p className="can-head"><strong>{tr(locale, 'Deine Checkliste: Das kannst du danach', 'Your checklist: what you can do afterwards')}</strong><span>{done.length} / {RULES.length}</span></p>
      <ul>
        {RULES.map(r => (
          <li key={r.id} className={done.includes(r.id) ? 'done' : ''}>
            <label><input type="checkbox" checked={done.includes(r.id)} onChange={() => toggle(r.id)} /> {ruleText(locale, r.can)}</label>
            <p className="can-links">
              <a href={`#proof-${r.id}`}>{tr(locale, 'Beleg', 'Evidence')}</a>
              {r.learn.map(l => <a key={linkUrl(locale, l)} href={linkUrl(locale, l)} target="_blank" rel="noreferrer">{ruleText(locale, l.label)}{l.lang && l.lang !== locale ? ` (${other})` : ''} ↗</a>)}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
