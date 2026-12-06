import { tr } from '@/lib/i18n';
import { RULES, proofSource, ruleText } from '@/lib/proof';
import type { Locale } from '@/lib/types';
import { CanChecklist } from './CanChecklist';

/** Every promise on the site, with the exact sentence from the prompt that keeps it. */
export function Proof({ locale }: { locale: Locale }) {
  const L = (x: [string, string]) => ruleText(locale, x);
  return (
    <section className="proof page-width" id="proof" aria-labelledby="proof-title">
      <div className="proof-head">
        <p className="eyebrow">{tr(locale, 'Prüfbericht', 'Inspection report')}</p>
        <h2 id="proof-title">{tr(locale, 'Keine Ahnung von Technik – aber arbeiten wie ein Senior Engineer?', 'No clue about tech – but want to work like a senior engineer?')}</h2>
        <p className="proof-lead">{tr(locale,
          'Erfahrene Entwickler:innen halten sich an ein paar feste Regeln. Die stecken in jedem Prompt dieser Anleitungen – du musst sie nicht kennen, du bekommst sie einfach mit. Und du musst uns nichts glauben: Unter jeder Regel steht der Satz, der wortwörtlich in deinem Prompt steht.',
          'Experienced engineers stick to a few fixed rules. They’re built into every prompt in these guides – you don’t need to know them, you just get them. And you don’t have to take our word for it: under every rule is the sentence that’s literally in your prompt.')}</p>
      </div>
      <CanChecklist locale={locale} />
      <ol className="proof-list">
        {RULES.map((r, i) => (
          <li key={r.id} id={`proof-${r.id}`} className="proof-rule">
            <p className="proof-practice"><span>{String(i + 1).padStart(2, '0')}</span>{L(r.practice)}</p>
            <h3>{L(r.title)}</h3>
            <dl>
              <div><dt>{tr(locale, 'Heißt für dich', 'What it means for you')}</dt><dd>{L(r.means)}</dd></div>
              <div><dt>{tr(locale, 'Warum', 'Why')}</dt><dd>{L(r.why)}</dd></div>
            </dl>
            {r.proof.map(p => (
              <figure key={p.quote[1]} className="proof-quote">
                <blockquote><code>{L(p.quote)}</code></blockquote>
                <figcaption>{tr(locale, 'Beleg', 'Evidence')} · {proofSource(locale, p.from)}</figcaption>
              </figure>
            ))}
            <p className="proof-check"><strong>{tr(locale, 'Selbst prüfen', 'Check it yourself')}</strong> {L(r.check)}</p>
          </li>
        ))}
      </ol>
      <p className="proof-note">{tr(locale,
        'Diese Zitate werden automatisch gegen die echten Prompts geprüft: Ändert sich ein Prompt, schlägt der Test fehl, bis auch diese Seite stimmt.',
        'These quotes are automatically checked against the real prompts: if a prompt changes, the test fails until this page is right again.')}</p>
    </section>
  );
}
