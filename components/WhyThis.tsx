import { CONTACT_EMAIL } from '@/lib/guide';
import { tr } from '@/lib/i18n';
import type { Locale } from '@/lib/types';

/** Honest comparison with the usual alternatives, plus the promise that the result can be handed to anyone. */
export function WhyThis({ locale }: { locale: Locale }) {
  const L = (de: string, en: string) => tr(locale, de, en);
  const rows: [string, string, string, string][] = [
    [L('Kosten', 'Costs'),
      L('Deine Domain (kleiner Betrag pro Jahr) und dein KI-Abo – sonst nichts', 'Your domain (a small amount per year) and your AI plan – nothing else'),
      L('Projektpreis, oft dazu eine monatliche Betreuungsgebühr', 'A project price, often plus a monthly care fee'),
      L('Monatliche Gebühr, solange die Website existiert', 'A monthly fee for as long as the website exists')],
    [L('Wem gehört es?', 'Who owns it?'),
      L('Dir: Code in deinem GitHub, alle Konten auf deinen Namen', 'You: code in your GitHub, every account in your name'),
      L('Hängt vom Vertrag ab – Zugänge und Rechte prüfen', 'Depends on the contract – check access and rights'),
      L('Der Plattform – umziehen heißt meist neu bauen', 'The platform – moving usually means rebuilding')],
    [L('Änderungen', 'Changes'),
      L('Jederzeit, in normalen Worten an deine KI', 'Any time, in plain words to your AI'),
      L('Anfragen, warten, oft bezahlen', 'Ask, wait, often pay'),
      L('Selbst, innerhalb der Grenzen des Baukastens', 'Yourself, within the builder’s limits')],
    [L('Später übergeben', 'Handing over later'),
      L('Standard-Dateien plus Handbuch – jede Agentur kann sofort weitermachen', 'Standard files plus a handbook – any agency can continue right away'),
      L('Möglich, wenn du alle Zugänge bekommst', 'Possible if you get all the access'),
      L('An die Plattform gebunden', 'Tied to the platform')],
    [L('Dein Zeitaufwand', 'Your time'),
      L('Ein paar Nachmittage – jede Anleitung zeigt dir, wie lange was dauert', 'A few afternoons – every guide shows how long each part takes'),
      L('Wenig: Termine und Feedback', 'Little: meetings and feedback'),
      L('Ähnlich – plus Einarbeitung in den Baukasten', 'Similar – plus learning the builder')],
    [L('Ehrliche Grenzen', 'Honest limits'),
      L('Du bist selbst verantwortlich; große Shops oder komplexe Systeme sind nicht das Ziel', 'You’re responsible yourself; big shops or complex systems aren’t the goal'),
      L('Die Agentur haftet je nach Vertrag', 'The agency is liable depending on the contract'),
      L('Du bist selbst verantwortlich', 'You’re responsible yourself')],
  ];
  const subject = encodeURIComponent(L('Bitte für mich erledigen: meine Website', 'Please handle it for me: my website'));
  return (
    <section className="compare-section" aria-labelledby="why-this">
      <h2 id="why-this">{L('Warum so – und nicht anders?', 'Why this way – and not another?')}</h2>
      <p>{L('Ein ehrlicher Vergleich mit den üblichen Wegen. Keine Agentur-Schelte: Wer alles abgeben will, ist dort gut aufgehoben. Aber wer selbst bestimmen will, was mit seiner Website passiert, fährt hiermit am günstigsten und freiesten.', 'An honest comparison with the usual routes. No agency bashing: if you want to hand everything off, an agency is a good choice. But if you want to decide what happens with your website yourself, this is the cheapest and freest way.')}</p>
      <div className="compare-table-wrap">
        <table className="compare-table">
          <thead><tr><th scope="col"><span className="sr-only">{L('Vergleich', 'Comparison')}</span></th><th scope="col" className="us">DIY with AI</th><th scope="col">{L('Agentur', 'Agency')}</th><th scope="col">{L('Website-Baukasten', 'Website builder')}</th></tr></thead>
          <tbody>{rows.map(([label, us, agency, builder]) => <tr key={label}><th scope="row">{label}</th><td className="us">{us}</td><td>{agency}</td><td>{builder}</td></tr>)}</tbody>
        </table>
      </div>
      <p className="compare-honest">{L('Allgemeine Einschätzung, keine Preise einzelner Anbieter – frag im Zweifel nach einem konkreten Angebot.', 'A general assessment, not prices of specific providers – when in doubt, ask for a concrete quote.')}</p>
      <div className="handover">
        <span className="handover-icon" aria-hidden="true">{L('Übergabe', 'Handover')}</span>
        <div>
          <h3>{L('Dein Projekt kann jede Agentur übernehmen', 'Any agency can take over your project')}</h3>
          <p>{L('Was du hier baust, ist kein Sonder-System: einfache Website-Dateien in deinem GitHub, alle Konten auf deinen Namen, und ein Handbuch, in dem steht, was wo liegt und wie alles funktioniert. Willst du irgendwann abgeben, gibst du einer Agentur oder einem Entwickler Zugriff auf das Repository und das Handbuch – sie können sofort weitermachen.', 'What you build here isn’t a special system: plain website files in your GitHub, every account in your name, and a handbook that says what’s where and how everything works. If you want to hand it off one day, give an agency or developer access to the repository and the handbook – they can continue right away.')}</p>
          <details className="done-for-you">
            <summary>{L('Oder: Lass es gleich mich machen', 'Or: let me do it straight away')}</summary>
            <p>{L('Ich – Vasili Cekaskin – richte genau das ein, was in diesen Anleitungen steht, und kümmere mich darum. Zu einem sehr fairen Preis, weil ich ehrlich gesagt auch mit KI arbeite. Für Änderungen schreibst du mir einfach eine E-Mail. Ein Teil jedes Auftrags geht an Organisationen, die gerade jetzt helfen (siehe unten).', 'I – Vasili Cekaskin – set up exactly what’s in these guides and look after it. At a very fair price because, to be honest, I use AI too. For changes you simply send me an email. A share of every job goes to organizations helping right now (see below).')}</p>
            <a className="text-link" href={`mailto:${CONTACT_EMAIL}?subject=${subject}`}>{L(`E-Mail an ${CONTACT_EMAIL}`, `Email ${CONTACT_EMAIL}`)}</a>
          </details>
        </div>
      </div>
    </section>
  );
}
