import { CONTACT_EMAIL } from '@/lib/guide';
import { tr } from '@/lib/i18n';
import type { Locale } from '@/lib/types';

type L = [string, string];
interface Answer { id: string; q: L; a: L; line: L; how: L[]; example: L; more?: { href: string; label: L } }

/** The six things people actually want to know. One word first; how and an example on click. */
const ANSWERS: Answer[] = [
  { id: 'leads', q: ['Bringt mir das neue Kund:innen?', 'Will this bring me new customers?'], a: ['Darum geht’s.', 'That’s the point.'],
    line: ['Wer gerade nach deinem Angebot sucht, findet dich – und schreibt dir. Das nennt man Anfragen (Leads).', 'People searching for what you offer find you – and write to you. Those are inquiries (leads).'],
    how: [['Website: Kund:innen sehen, was du anbietest, und melden sich.', 'Website: customers see what you offer and get in touch.'], ['Google: Suchende finden dich – kostenlos.', 'Google: searchers find you – for free.'], ['Anzeigen (optional): sofort ganz oben – mit deinem Budget.', 'Ads (optional): right at the top straight away – with your budget.']],
    example: ['Jemand sucht „Maler Ratingen“. Deine Seite erscheint, er klickt auf „Anfragen“ – und du bekommst eine E-Mail. Garantieren kann das niemand, aber ohne diese Teile kommen kaum Anfragen übers Internet.', 'Someone searches “painter near me”. Your page appears, they click “Get a quote” – and you get an email. Nobody can guarantee it, but without these parts hardly any inquiries come in online.'] },
  { id: 'control', q: ['Habe ich die Kontrolle?', 'Am I in control?'], a: ['Ja.', 'Yes.'],
    line: ['Die KI fragt dich, bevor etwas online geht, Geld kostet oder gelöscht wird.', 'The AI asks you before anything goes live, costs money or gets deleted.'],
    how: [['Passwörter tippst nur du – nie die KI.', 'Only you type passwords – never the AI.'], ['Esc-Taste: Die KI hält sofort an.', 'Esc key: the AI stops right away.'], ['Jede Version wird gespeichert – alles lässt sich rückgängig machen.', 'Every version is saved – everything can be undone.']],
    example: ['Die KI ist mit deiner Website fertig und fragt: „Soll sie jetzt online gehen?“ Erst wenn du „ja“ schreibst, ist sie im Internet.', 'The AI has finished your website and asks: “Should it go live now?” Only when you type “yes” is it on the internet.'],
    more: { href: '#proof', label: ['Alle Regeln mit Beleg ansehen', 'See every rule with evidence'] } },
  { id: 'tech', q: ['Muss ich Technik verstehen?', 'Do I need to understand tech?'], a: ['Nein.', 'No.'],
    line: ['Du kopierst einen fertigen Text, fügst ihn ein und sagst „ja“, wenn dir etwas gefällt.', 'You copy a ready-made text, paste it in and say “yes” when you like something.'],
    how: [['Teil 1 bringt dir alles bei, was du brauchst.', 'Part 1 teaches you everything you need.'], ['Bei jedem Schritt steht, was gerade auf deinem Computer passiert.', 'Every step says what’s happening on your computer.'], ['Bei jedem Schritt gibt es einen Hilfe-Knopf.', 'Every step has a help button.']],
    example: ['Wenn du Handyfotos auf einen USB-Stick kopieren kannst, schaffst du das.', 'If you can copy phone photos to a USB stick, you can do this.'] },
  { id: 'cost', q: ['Was kostet mich das?', 'What does it cost me?'], a: ['Fast nichts.', 'Almost nothing.'],
    line: ['Geld: deine Domain und dein KI-Abo. Zeit: ca. 1 Stunde pro Teil, plus die Zeit, in der die KI alleine arbeitet.', 'Money: your domain and your AI plan. Time: about 1 hour per part, plus the time the AI works on its own.'],
    how: [['Hosting, Code-Speicher, Google Search Console, Rechtstext-Generatoren: 0 €.', 'Hosting, code storage, Google Search Console, legal-text generators: $0.'], ['Anzeigen nur, wenn du willst – mit deinem festen Budget.', 'Ads only if you want – with your fixed budget.'], ['Mit Hängern dauert ein Teil 1–3 Stunden. Jeder Schritt zeigt dir die Zeit.', 'With hiccups a part takes 1–3 hours. Every step shows you the time.']],
    example: ['Eine Agentur nimmt für eine kleine Website oft einen Projektpreis plus monatliche Gebühr. Hier zahlst du nur Domain und KI-Abo.', 'An agency often charges a project price plus a monthly fee for a small website. Here you only pay for the domain and AI plan.'] },
  { id: 'own', q: ['Gehört mir das am Ende?', 'Is it mine at the end?'], a: ['Ja, komplett.', 'Yes, all of it.'],
    line: ['Alle Konten laufen auf deinen Namen. Du kannst jederzeit gehen – oder alles an eine Agentur übergeben.', 'Every account is in your name. You can leave any time – or hand everything to an agency.'],
    how: [['Deine Website liegt in deinem eigenen GitHub-Konto.', 'Your website sits in your own GitHub account.'], ['Ein Handbuch erklärt, was wo liegt und was es kostet.', 'A handbook explains what’s where and what it costs.'], ['Jede Agentur kann damit sofort weitermachen.', 'Any agency can pick it up right away.']],
    example: ['Du willst in zwei Jahren nicht mehr selbst ran? Du gibst einer Agentur Zugriff und das Handbuch – fertig. Niemand hält deine Website als Pfand.', 'In two years you don’t want to do it yourself any more? Give an agency access and the handbook – done. Nobody holds your website hostage.'] },
  { id: 'stuck', q: ['Was, wenn ich nicht weiterkomme?', 'What if I get stuck?'], a: ['Du bekommst Hilfe.', 'You get help.'],
    line: ['Bei jedem Schritt gibt es den Knopf „Etwas klappt nicht?“. Hilft das nicht, schreibst du mir.', 'Every step has a “Something not working?” button. If that doesn’t help, you write to me.'],
    how: [['Du wählst, was passiert ist.', 'You pick what happened.'], ['Deine KI sucht selbst die Ursache.', 'Your AI looks for the cause itself.'], ['Dann repariert ihr es zusammen – Schritt für Schritt.', 'Then you fix it together – step by step.']],
    example: ['„Ich habe das Konto erstellt, aber es geht nicht.“ Die KI prüft, ob du angemeldet bist, ob die E-Mail bestätigt ist – und sagt dir, was fehlt.', '“I created the account but it doesn’t work.” The AI checks whether you’re signed in, whether the email is confirmed – and tells you what’s missing.'],
    more: { href: `mailto:${CONTACT_EMAIL}`, label: ['E-Mail an mich', 'Email me'] } },
];

export function QuickAnswers({ locale }: { locale: Locale }) {
  const L = (x: L) => tr(locale, ...x);
  return (
    <section className="quick page-width" aria-labelledby="quick-title">
      <h2 id="quick-title">{tr(locale, 'Die wichtigsten Fragen – kurz beantwortet', 'The key questions – answered briefly')}</h2>
      <div className="quick-grid">
        {ANSWERS.map(a => (
          <article key={a.id} className="quick-card" id={`q-${a.id}`}>
            <h3>{L(a.q)}</h3>
            <p className="quick-a">{L(a.a)}</p>
            <p className="quick-line">{L(a.line)}</p>
            <details>
              <summary>{tr(locale, 'Wie genau? Mit Beispiel', 'How exactly? With an example')}</summary>
              <ul>{a.how.map(h => <li key={h[1]}>{L(h)}</li>)}</ul>
              <p className="quick-example"><strong>{tr(locale, 'Beispiel', 'Example')}</strong> {L(a.example)}</p>
              {a.more ? <a className="text-link" href={a.more.href}>{L(a.more.label)}</a> : null}
            </details>
          </article>
        ))}
      </div>
    </section>
  );
}
