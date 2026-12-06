import { CHARITIES, DONATION_PERCENT, areaTitle, type CharityArea } from '@/lib/charity';
import { tr } from '@/lib/i18n';
import type { Locale } from '@/lib/types';

/** Organizations doing direct help right now – and the share of every done-for-you job that goes to them. */
export function Charity({ locale }: { locale: Locale }) {
  const share = DONATION_PERCENT === null ? tr(locale, 'Ein Teil', 'A share') : `${DONATION_PERCENT} %`;
  const areas: CharityArea[] = ['animals', 'children', 'poverty'];
  return (
    <section className="charity" aria-labelledby="charity-title">
      <h2 id="charity-title">{tr(locale, 'Hilfe, die gerade jetzt ankommt', 'Help that arrives right now')}</h2>
      <p className="charity-lead">{tr(locale,
        `${share} von jedem Auftrag, den ich für dich erledige, geht an eine dieser Organisationen – du suchst aus, welche. Alle helfen direkt und sofort: Futter, Frühstück, ein warmes Getränk in der Nacht, ein Arztbesuch ohne Versicherung.`,
        `${share} of every job I do for you goes to one of these organizations – you choose which. All of them help directly and right now: food, breakfast, a hot drink at night, a doctor’s visit without insurance.`)}</p>
      <div className="charity-grid">
        {areas.map(a => (
          <div key={a} className="charity-area">
            <h3>{areaTitle(locale, a)}</h3>
            <ul>
              {CHARITIES.filter(c => c.area === a).map(c => (
                <li key={c.name}>
                  <a href={c.url} target="_blank" rel="noreferrer"><strong>{c.name} ↗</strong></a>
                  <span>{tr(locale, ...c.what)}</span>
                  <small>{tr(locale, ...c.seal)} · <a href={c.donate} target="_blank" rel="noreferrer">{tr(locale, 'Direkt spenden', 'Donate directly')}</a></small>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="charity-note">{tr(locale, 'Geprüft am 06.12.2026 auf den Seiten der Organisationen und in der Liste des DZI-Spenden-Siegels. Ein fehlendes DZI-Siegel ist keine Bewertung – viele kleinere Organisationen nutzen andere Transparenz-Nachweise. Keine Organisation hat für diese Liste bezahlt.', 'Checked on 6 Dec 2026 on the organizations’ websites and in the DZI donation seal list. A missing DZI seal isn’t a rating – many smaller organizations use other transparency proofs. No organization paid to be on this list.')}</p>
    </section>
  );
}
