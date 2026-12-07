import { glossary, glossaryGroups, type GlossaryGroup } from '@/lib/glossary';
import { tr } from '@/lib/i18n';
import type { Locale } from '@/lib/types';

/** The workshop manual's word index: one plain sentence per word, grouped by topic. */
export function Glossary({ locale }: { locale: Locale }) {
  const groups = Object.keys(glossaryGroups) as GlossaryGroup[];
  const sorted = (g: GlossaryGroup) => glossary.filter(e => e.group === g).sort((a, b) => a[locale].term.localeCompare(b[locale].term, locale));
  return (
    <main id="main" className="glossary page-width">
      <header className="glossary-head" data-no-gloss>
        <p className="toc-kicker">{tr(locale, 'Stichwortverzeichnis', 'Word index')}</p>
        <h1>{tr(locale, 'Glossar', 'Glossary')}</h1>
        <p>{tr(locale,
          'Jedes Fachwort aus den Anleitungen in einem einfachen Satz. Überall auf der Seite führt ein unterstrichenes Wort hierher.',
          'Every technical word from the guides in one plain sentence. Anywhere on the site, an underlined word leads here.')}</p>
        <ul className="glossary-jump">
          {groups.map(g => <li key={g}><a href={`#group-${g}`}>{tr(locale, ...glossaryGroups[g])}</a></li>)}
        </ul>
      </header>
      {groups.map(g => (
        <section key={g} className="glossary-group" aria-labelledby={`group-${g}`}>
          <h2 id={`group-${g}`}>{tr(locale, ...glossaryGroups[g])}</h2>
          <dl>
            {sorted(g).map(entry => {
              const side = entry[locale];
              return (
                <div key={entry.id} id={entry.id} className="glossary-entry" data-gloss-self={entry.id}>
                  <dt data-no-gloss>{side.term}</dt>
                  <dd>
                    <p>{side.short}</p>
                    {side.more ? <p className="glossary-more">{side.more}</p> : null}
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>
      ))}
    </main>
  );
}
