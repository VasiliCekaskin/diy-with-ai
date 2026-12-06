import { CONTACT_EMAIL } from '@/lib/guide';
import { tr } from '@/lib/i18n';
import type { SeriesId } from '@/lib/series';
import { guideTimeShort, guideTimeText } from '@/lib/timing';
import type { Locale } from '@/lib/types';

type L = [string, string];

/** Why each part matters for a business website – so it's never "just another chore". */
const MATTERS: Record<SeriesId, L> = {
  basics: ['KI ist das Werkzeug, das in allen weiteren Anleitungen die Technik für dich erledigt. Wer sie steuern kann, muss keinen Code verstehen.', 'AI is the tool that does the technical work for you in every further guide. Once you can steer it, you don’t need to understand code.'],
  website: ['Deine Website ist deine Adresse im Internet: Kund:innen finden dich, prüfen dich und melden sich – ohne Plattform dazwischen, die mitverdient oder Regeln macht.', 'Your website is your address on the internet: customers find you, check you out and get in touch – without a platform in between taking a cut or setting the rules.'],
  legal: ['In Deutschland braucht eine geschäftliche Website ein Impressum und eine Datenschutzerklärung. Fehlen sie oder sind sie falsch, ist das ein häufiger Grund für teure Abmahnungen.', 'In Germany a business website needs an Impressum and a privacy policy. Missing or wrong ones are a common reason for costly warning letters (Abmahnungen).'],
  seo: ['Die meisten Menschen suchen Betriebe in ihrer Nähe bei Google. Kennt Google deine Website nicht, existiert sie für sie praktisch nicht.', 'Most people look for local businesses on Google. If Google doesn’t know your website, it practically doesn’t exist for them.'],
  ads: ['Anzeigen bringen dich sofort nach oben – für genau die Suchen, die du auswählst, mit einem Budget, das du festlegst. Lohnt sich erst, wenn der Rest steht.', 'Ads put you at the top right away – for exactly the searches you pick, with a budget you set. Only worth it once the rest is in place.'],
};

/** The agreement, in four clauses. Short enough to actually read. */
const CLAUSES: { title: L; text: L; proof: string }[] = [
  { title: ['Deine Konten, deine Freiheit', 'Your accounts, your freedom'],
    text: ['Jedes Konto – GitHub, Cloudflare, Google, eRecht24 – läuft auf deinen Namen. Niemand kann dich aussperren oder deine Website als Pfand behalten. Kündigen kannst du jederzeit.', 'Every account – GitHub, Cloudflare, Google, eRecht24 – is in your name. Nobody can lock you out or hold your website hostage. You can cancel any time.'], proof: 'accounts' },
  { title: ['Deine KI, deine Kontrolle', 'Your AI, your control'],
    text: ['Die KI arbeitet auf deinem Computer und fragt, bevor etwas geändert wird, online geht oder Geld kostet. Passwörter und Zahlungsdaten gibst nur du ein.', 'The AI works on your computer and asks before anything changes, goes live or costs money. Only you type passwords and payment details.'], proof: 'control' },
  { title: ['Du verstehst, worauf es ankommt', 'You understand what matters'],
    text: ['Jede Anleitung sagt dir, warum ihr Teil für eine Website wichtig ist. Am Ende weißt du, was eine gute Business-Website braucht – und du hast es.', 'Every guide tells you why its part matters for a website. At the end you know what a good business website needs – and you have it.'], proof: 'handbook' },
  { title: ['Übergabe jederzeit', 'Hand over any time'],
    text: ['Dein Projekt sind Standard-Dateien plus Handbuch. Jede Agentur deiner Wahl kann übernehmen – such dir eine im Netz, oder frag mich.', 'Your project is standard files plus a handbook. Any agency of your choice can take over – find one online, or ask me.'], proof: 'handbook' },
];

/** Full version for the overview: a receipt for the costs, an agreement for the promises. */
export function TheDeal({ locale }: { locale: Locale }) {
  const L = (x: L) => tr(locale, ...x);
  const subject = encodeURIComponent(tr(locale, 'Übergabe meiner Website', 'Handing over my website'));
  const zero = tr(locale, '0,00 €', '$0.00');
  const free: L[] = [
    ['Hosting · Cloudflare', 'Hosting · Cloudflare'],
    ['Code-Speicher · GitHub', 'Code storage · GitHub'],
    ['Google Search Console', 'Google Search Console'],
    ['eRecht24-Generatoren', 'eRecht24 generators'],
    ['Alle fünf Anleitungen', 'All five guides'],
  ];
  const yours: [L, L][] = [
    [['Domain', 'Domain'], ['dein Preis / Jahr', 'your price / year']],
    [['KI-Abo', 'AI plan'], ['dein Abo', 'your plan']],
    [['Anzeigen (optional)', 'Ads (optional)'], ['dein Budget', 'your budget']],
  ];
  return (
    <section className="the-deal" aria-labelledby="the-deal">
      <h2 id="the-deal">{tr(locale, 'Der Deal – in 30 Sekunden', 'The deal – in 30 seconds')}</h2>
      <div className="deal-grid">
        <div className="receipt" aria-label={tr(locale, 'Kosten im Überblick', 'Costs at a glance')}>
          <p className="receipt-head">DIY WITH AI<br />{tr(locale, 'Beleg Nr. 001', 'Receipt no. 001')}</p>
          <ul>
            {free.map(f => <li key={f[0]}><span>{L(f)}</span><span>{zero}</span></li>)}
          </ul>
          <ul className="receipt-yours">
            {yours.map(([k, v]) => <li key={k[0]}><span>{L(k)}</span><span>{L(v)}</span></li>)}
          </ul>
          <p className="receipt-total"><span>{tr(locale, 'Zeit je Anleitung', 'Time per guide')}</span><span>≈ 1 h + {tr(locale, 'KI', 'AI')}</span></p>
          <p className="receipt-foot">{tr(locale, 'Mit Hängern 1–3 Std. Jeder Schritt zeigt dir, wo du stehst. Keine versteckten Posten.', 'With hiccups 1–3 h. Every step shows where you are. No hidden items.')}</p>
        </div>
        <div className="agreement">
          <p className="agreement-head">{tr(locale, 'Die Abmachung', 'The agreement')}</p>
          <ol>
            {CLAUSES.map((c, i) => <li key={c.title[0]}><span className="clause-num">§ {i + 1}</span><div><strong>{L(c.title)}</strong> <a className="clause-proof" href={`/${locale}#proof-${c.proof}`}>{tr(locale, 'Beleg ansehen', 'See the evidence')}</a><p>{L(c.text)}{i === 3 ? <> <a href={`mailto:${CONTACT_EMAIL}?subject=${subject}`}>{tr(locale, 'Mail an mich', 'Email me')}</a>.</> : null}</p></div></li>)}
          </ol>
          <p className="agreement-result">{tr(locale, 'Ergebnis nach allen fünf Teilen: technisch richtig gut aufgestellt – auf dem günstigsten Weg.', 'Result after all five parts: technically really well set up – the cheapest way possible.')}</p>
          <p className="signature"><span>{tr(locale, 'Unterschrift', 'Signature')}</span><span className="sign-line">{tr(locale, 'du', 'you')}</span></p>
        </div>
      </div>
    </section>
  );
}

/** Compact version at the top of each guide: why it matters, then the deal as plain tags. */
export function DealStrip({ locale, current }: { locale: Locale; current: SeriesId }) {
  return (
    <aside className="deal-strip" aria-label={tr(locale, 'Der Deal', 'The deal')}>
      <p className="deal-matters"><strong>{tr(locale, 'Warum das wichtig ist', 'Why this matters')}</strong> {tr(locale, ...MATTERS[current])}</p>
      <ul>
        <li title={guideTimeText(locale, current)}><b>{tr(locale, 'Zeit', 'Time')}</b> {guideTimeShort(locale, current)}</li>
        <li><a href={`/${locale}#proof-accounts`}><b>§ 1</b> {tr(locale, 'Deine Konten, deine Freiheit', 'Your accounts, your freedom')}</a></li>
        <li><a href={`/${locale}#proof-control`}><b>§ 2</b> {tr(locale, 'Deine KI, deine Kontrolle', 'Your AI, your control')}</a></li>
        <li><a href={`/${locale}#proof-handbook`}><b>§ 4</b> {tr(locale, 'Jederzeit übergebbar', 'Hand over any time')}</a></li>
      </ul>
    </aside>
  );
}
