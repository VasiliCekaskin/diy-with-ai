/**
 * "What if …?" – the fears that make people say "a website? forget it". Every guide shows the shared
 * worries plus its own. Answers are honest, short, and say what to DO. Legal answers are general information,
 * not legal advice, and cite the law they rely on (read 2026-12-06, see docs/provider-research.md).
 */
import { CONTACT_EMAIL, t } from './guide';
import type { SeriesId } from './series';
import type { Locale } from './types';

export interface FaqLink { href: string; label: string }
export interface FaqItem { q: string; a: string[]; links?: FaqLink[] }

const UWG13 = 'https://www.gesetze-im-internet.de/uwg_2004/__13.html';
const UWG13A = 'https://www.gesetze-im-internet.de/uwg_2004/__13a.html';
const DSK = 'https://www.datenschutzkonferenz-online.de/datenschutzaufsichtsbehoerden.html';

function abmahnung(locale: Locale): FaqItem {
  return {
    q: t(locale, 'Was, wenn mich jemand abmahnt oder verklagen will?', 'What if someone sends me a cease-and-desist letter (Abmahnung) or wants to sue me?'),
    a: [
      t(locale, 'Erst mal durchatmen – und die Frist ernst nehmen. Eine Abmahnung ist ein Brief, kein Urteil. Ignorieren ist der teuerste Weg, vorschnell unterschreiben der zweitteuerste.', 'First, breathe – and take the deadline seriously. An Abmahnung is a letter, not a court ruling. Ignoring it is the most expensive option; signing in a hurry is the second most expensive.'),
      t(locale, 'Die beigefügte Unterlassungserklärung NICHT ungeprüft unterschreiben – sie gilt oft lebenslang. Lass sie von einer Anwältin oder einem Anwalt für Wettbewerbsrecht prüfen.', 'Do NOT sign the enclosed declaration to cease and desist without checking – it often applies for life. Have a lawyer for competition law check it.'),
      t(locale, 'Gut zu wissen (§ 13 und § 13a UWG): Eine Abmahnung muss u. a. klar sagen, wer abmahnt, was genau falsch ist und welche Kosten verlangt werden. Mitbewerber können bei Verstößen gegen Informationspflichten im Internet und gegen den Datenschutz von kleinen Unternehmen (in der Regel unter 250 Beschäftigte) keine Abmahnkosten verlangen, und beim ersten solchen Fall darf bei unter 100 Beschäftigten keine Vertragsstrafe vereinbart werden. Wie das auf deinen Fall passt, klärt die Anwältin bzw. der Anwalt.', 'Good to know (§ 13 and § 13a UWG): an Abmahnung must state, among other things, who is sending it, what exactly is wrong and which costs are claimed. Competitors can’t claim their costs from small businesses (usually under 250 employees) for breaches of online information duties and data protection, and for a first such case no contractual penalty may be agreed with businesses under 100 employees. A lawyer tells you how this applies to you.'),
      t(locale, 'Was du sofort selbst tun kannst: den Fehler mit deiner KI beheben (z. B. Impressum vervollständigen) – das ändert nichts an der Abmahnung, verhindert aber weitere.', 'What you can do yourself right away: fix the problem with your AI (e.g. complete the Impressum) – it doesn’t undo the letter, but it prevents more.'),
      t(locale, 'Das ist keine Rechtsberatung. Und: Mit den Texten aus der Anleitung „Rechtstexte“ machst du die häufigsten Fehler gar nicht erst.', 'This isn’t legal advice. And: with the texts from the “Legal texts” guide you avoid the most common mistakes in the first place.'),
    ],
    links: [{ href: UWG13, label: '§ 13 UWG ↗' }, { href: UWG13A, label: '§ 13a UWG ↗' }],
  };
}

function shared(locale: Locale): FaqItem[] {
  return [
    {
      q: t(locale, 'Was, wenn ich etwas kaputt mache?', 'What if I break something?'),
      a: [
        t(locale, 'Die KI fragt, bevor sie etwas ändert, und nichts geht online, bevor du OK sagst. Bei der Website aus unserer Anleitung liegt jeder Stand sicher bei GitHub – die KI kann jede Änderung zurücknehmen.', 'The AI asks before changing anything, and nothing goes live before you say OK. With the website from our guide, every version is safely on GitHub – the AI can undo any change.'),
        t(locale, 'Sag einfach: „Mach die letzte Änderung rückgängig und erklär mir, was passiert ist.“', 'Just say: “Undo the last change and explain what happened.”'),
      ],
    },
    {
      q: t(locale, 'Was, wenn die KI Unsinn erzählt?', 'What if the AI gets things wrong?'),
      a: [
        t(locale, 'Das passiert – deshalb prüfen die Prompts sich selbst und zeigen dir alles, bevor es zählt. Bei Wichtigem (Preise, Gesetze, Termine) frag: „Wie sicher bist du? Wo steht das offiziell?“ und schau dort nach.', 'It happens – that’s why the prompts check themselves and show you everything before it counts. For anything important (prices, laws, dates) ask: “How sure are you? Where does it say so officially?” and look there.'),
      ],
    },
    {
      q: t(locale, 'Was, wenn plötzlich Kosten entstehen?', 'What if costs suddenly appear?'),
      a: [
        t(locale, 'Jede Anleitung sagt oben ehrlich, was sie kostet. Die KI kauft, bucht und bezahlt nie selbst – Zahlungsdaten gibst nur du ein. Abos kannst du jederzeit beim Anbieter kündigen; dein Handbuch listet, was du wo hast.', 'Every guide says honestly at the top what it costs. The AI never buys, books or pays – only you enter payment details. You can cancel subscriptions with the provider at any time; your handbook lists what you have where.'),
      ],
    },
    {
      q: t(locale, 'Was, wenn ich gehackt werde?', 'What if I get hacked?'),
      a: [
        t(locale, 'Die Website aus unserer Anleitung besteht aus einfachen Dateien – ohne Login, ohne Datenbank, ohne Plugins. Da gibt es kaum etwas zum Einbrechen. Das Wichtigste sind deine Konten: starke Passwörter und Zwei-Faktor-Anmeldung bei GitHub, Cloudflare und Google. Gib Passwörter nie an die KI.', 'The website from our guide is plain files – no login, no database, no plugins. There’s hardly anything to break into. What matters most are your accounts: strong passwords and two-factor sign-in at GitHub, Cloudflare and Google. Never give passwords to the AI.'),
      ],
    },
    {
      q: t(locale, 'Was, wenn ich nicht weiterkomme?', 'What if I get stuck?'),
      a: [
        t(locale, 'Jeder Schritt hat ein „Klappt nicht?“. Sonst schreib der KI genau, was du siehst (oder mach ein Foto vom Bildschirm und füge es ein) und sag: „Erklär mir in einfachen Worten, was das bedeutet und was ich tun soll.“', 'Every step has a “Not working?”. Otherwise tell the AI exactly what you see (or take a screenshot and paste it) and say: “Explain in simple words what this means and what I should do.”'),
        t(locale, `Und wenn du lieber gar nicht selbst willst: Schreib mir an ${CONTACT_EMAIL}.`, `And if you’d rather not do it yourself at all: email me at ${CONTACT_EMAIL}.`),
      ],
    },
    {
      q: t(locale, 'Was, wenn ich alles wieder loswerden will?', 'What if I want to get rid of everything?'),
      a: [
        t(locale, 'Geht. Alles läuft über deine eigenen Konten, nichts ist an uns gebunden. Dein Handbuch enthält eine Schritt-für-Schritt-Liste zum Löschen und Kündigen – sag der KI einfach: „Hilf mir, alles sauber zu beenden.“', 'You can. Everything runs on your own accounts; nothing is tied to us. Your handbook has a step-by-step list for deleting and cancelling – just tell the AI: “Help me wind everything down cleanly.”'),
      ],
    },
  ];
}

function specific(locale: Locale, id: SeriesId): FaqItem[] {
  const L = (de: string, en: string) => t(locale, de, en);
  switch (id) {
    case 'basics': return [
      { q: L('Bin ich dafür zu alt oder zu untechnisch?', 'Am I too old or too non-technical for this?'),
        a: [L('Nein. Wenn du Fotos auf einen USB-Stick kopieren kannst, kannst du das hier. Du musst nichts verstehen, nur Schritt für Schritt mitmachen – jede Lektion sagt dir, woran du erkennst, dass du fertig bist.', 'No. If you can copy photos to a USB stick, you can do this. You don’t need to understand anything, just follow step by step – each lesson tells you how to know you’re done.')] },
      { q: L('Liest die KI meine Daten mit?', 'Does the AI read my data?'),
        a: [L('Was du in den Chat schreibst oder hochlädst, verarbeitet der Anbieter. Bei Claude und ChatGPT kannst du in den Einstellungen abschalten, dass deine Chats zum Training verwendet werden – Lektion 1 zeigt dir, wo. Gib trotzdem nie Passwörter, Bankdaten oder Ausweise ein und schwärze fremde persönliche Daten.', 'The provider processes what you type or upload. With Claude and ChatGPT you can switch off in the settings that your chats are used for training – lesson 1 shows you where. Still never enter passwords, bank details or ID documents, and black out other people’s personal data.')],
        links: [{ href: 'https://www.anthropic.com/privacy', label: L('Datenschutz bei Anthropic ↗', 'Anthropic privacy ↗') }, { href: 'https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance', label: L('Training bei OpenAI abschalten ↗', 'Opting out at OpenAI ↗') }] },
      { q: L('Kann die KI auf meinem Computer einfach alles machen?', 'Can the AI just do anything on my computer?'),
        a: [L('In Lektion 4 arbeitet die KI in einem eigenen Ordner und fragt, bevor sie Programme installiert oder Befehle ausführt. Lies kurz, was sie vorhat, und erlaube nur, was zu deinem Auftrag passt. Im Zweifel: „Nein – erklär mir erst, wofür das ist.“', 'In lesson 4 the AI works in its own folder and asks before it installs programs or runs commands. Read briefly what it wants to do and only allow what fits your request. When in doubt: “No – first explain what it’s for.”')] },
      { q: L('Muss ich dafür bezahlen?', 'Do I have to pay for this?'),
        a: [L('Zum Üben in den Lektionen 1–3 reicht der kostenlose Plan. Für Lektion 4 und alle weiteren Anleitungen brauchst du ein Abo (Claude Pro oder ein ChatGPT-Abo mit Codex). Den aktuellen Preis siehst du beim Anbieter.', 'For practising in lessons 1–3 the free plan is enough. For lesson 4 and every further guide you need a paid plan (Claude Pro or a ChatGPT plan with Codex). You’ll see the current price at the provider.')] },
    ];
    case 'website': return [
      abmahnung(locale),
      { q: L('Was, wenn meine Website plötzlich weg ist?', 'What if my website suddenly disappears?'),
        a: [L('Dein Code liegt bei GitHub, die Website bei Cloudflare – beides getrennt gesichert. Sag der KI: „Meine Website ist nicht erreichbar, prüf bitte, woran es liegt.“ Häufigster Grund nach einem Jahr: Die Domain wurde nicht verlängert – dein Handbuch sagt, wo.', 'Your code is on GitHub, the website on Cloudflare – backed up separately. Tell the AI: “My website isn’t reachable, please check why.” Most common reason after a year: the domain wasn’t renewed – your handbook says where.')] },
      { q: L('Was, wenn ich den Computer wechsle?', 'What if I change computers?'),
        a: [L('Nichts geht verloren. Im letzten Schritt gibt es den Prompt „Neuer Computer“: KI einrichten, Prompt einfügen, weiterarbeiten.', 'Nothing gets lost. In the last step there’s the “New computer” prompt: set up the AI, paste the prompt, keep working.')] },
      { q: L('Darf ich Fotos aus dem Internet nehmen?', 'May I use photos from the internet?'),
        a: [L('Nur, wenn du die Rechte hast. Fremde Fotos ohne Erlaubnis sind ein klassischer Abmahngrund. Nimm eigene Fotos, solche, die du gekauft hast, oder freie Bilder mit klarer Lizenz – die KI fragt dich danach.', 'Only if you have the rights. Other people’s photos without permission are a classic reason for an Abmahnung. Use your own photos, ones you bought, or free images with a clear licence – the AI asks you about it.')] },
    ];
    case 'legal': return [
      abmahnung(locale),
      { q: L('Was, wenn sich jemand bei der Datenschutzbehörde beschwert?', 'What if someone complains to the data protection authority?'),
        a: [L('Dann meldet sich meist die Behörde deines Bundeslands mit Fragen. Antworte sachlich und fristgerecht, erkläre, was deine Website tut, und behebe gefundene Fehler. Deine Notizen aus dieser Anleitung (was die Website lädt, welche Texte, seit wann) sind dabei Gold wert. Bei Unsicherheit: Anwalt.', 'Usually your state’s authority gets in touch with questions. Reply factually and on time, explain what your website does, and fix any problems found. Your notes from this guide (what the website loads, which texts, since when) are worth gold here. If unsure: a lawyer.')],
        links: [{ href: DSK, label: L('Liste der Datenschutzbehörden ↗', 'List of data protection authorities ↗') }] },
      { q: L('Reicht nicht einfach ein Cookie-Banner?', 'Isn’t a cookie banner enough?'),
        a: [L('Nein. Ein Banner allein blockiert nichts. Am sichersten ist eine Website, die gar nichts von fremden Firmen lädt – genau darauf zielt Schritt 2.', 'No. A banner alone blocks nothing. The safest website loads nothing from other companies at all – that’s exactly what step 2 aims for.')] },
      { q: L('Was, wenn eRecht24 seine Texte ändert?', 'What if eRecht24 changes its texts?'),
        a: [L('Ohne Premium bekommst du keine Hinweise – deshalb einmal im Jahr der Update-Prompt. Mit Premium schreibt dir eRecht24; einbauen musst du (mit der KI) trotzdem selbst.', 'Without Premium you get no notices – hence the yearly update prompt. With Premium, eRecht24 writes to you; you (with the AI) still have to put the update on the website.')] },
    ];
    case 'seo': return [
      { q: L('Was, wenn Google mich trotzdem nicht zeigt?', 'What if Google still doesn’t show me?'),
        a: [L('Das dauert oft Wochen, und niemand kann Plätze garantieren – auch keine Agentur. Der Monats-Check zeigt dir, ob Google deine Seiten kennt. Seriös gegen unseriös: Wer dir „Platz 1“ verspricht, lügt.', 'It often takes weeks, and nobody can guarantee rankings – no agency either. The monthly check shows whether Google knows your pages. Honest vs. dodgy: anyone promising you “position 1” is lying.')] },
      { q: L('Was, wenn mir jemand eine schlechte Bewertung schreibt?', 'What if someone writes a bad review?'),
        a: [L('Ruhig und freundlich antworten, sachlich bleiben, Lösung anbieten – das lesen spätere Kunden mit. Lass dir von der KI einen Entwurf schreiben und lies ihn mit Abstand. Bewertungen niemals kaufen oder selbst schreiben.', 'Reply calmly and kindly, stick to facts, offer a solution – future customers read that too. Let the AI draft a reply and read it with some distance. Never buy or write reviews yourself.')] },
      { q: L('Rufen mich jetzt „SEO-Agenturen“ an?', 'Will “SEO agencies” start calling me?'),
        a: [L('Gut möglich. Lass dich auf nichts am Telefon ein, unterschreib nichts sofort, und frag die KI: „Ist dieses Angebot seriös?“', 'Quite possibly. Don’t agree to anything on the phone, sign nothing straight away, and ask the AI: “Is this offer legitimate?”')] },
    ];
    case 'ads': return [
      { q: L('Was, wenn mein Geld einfach verbrennt?', 'What if my money just burns away?'),
        a: [L('Du legst das Budget fest, Google berechnet im Monat höchstens 30,4 × dein Tagesbudget. Die Stopp-Regel aus deinem Plan sagt dir, wann Schluss ist. Pausieren kostet nichts und geht jederzeit.', 'You set the budget; Google charges at most 30.4 × your daily budget per month. The stop rule from your plan tells you when to stop. Pausing costs nothing and works any time.')] },
      { q: L('Was, wenn meine Karte abgelehnt wird?', 'What if my card is declined?'),
        a: [L('Dann können deine Anzeigen aufhören zu laufen, bis die Zahlung klappt. Im Abrechnungsbereich von Google Ads siehst du den Grund; meist hilft die Bank. Eine zweite Zahlungsmethode wird nur belastet, wenn die erste nicht geht.', 'Then your ads may stop running until the payment goes through. The billing area in Google Ads shows the reason; usually your bank can help. A backup payment method is only charged if the first one fails.')],
        links: [{ href: 'https://support.google.com/google-ads/answer/1723046', label: L('Google-Hilfe ↗', 'Google help ↗') }] },
      { q: L('Was, wenn Google meine Anzeige ablehnt?', 'What if Google rejects my ad?'),
        a: [L('Google nennt einen Grund. Lass die KI ihn lesen und erklären und gemeinsam die Anzeige anpassen – oft ist es nur ein Wort oder eine Aussage, die nicht auf der Seite steht.', 'Google gives a reason. Let the AI read and explain it and adjust the ad together – often it’s just one word or a claim that isn’t on the page.')] },
      { q: L('Warum bekomme ich Klicks, aber keine Anfragen?', 'Why do I get clicks but no inquiries?'),
        a: [L('Meist passt eins nicht: die Suchbegriffe, der Anzeigentext oder die Seite. Der Wochen-Check findet unpassende Suchbegriffe. Wenn es nach einem fairen Test nicht besser wird, ist das genau der Punkt, an dem sich professionelle Hilfe lohnt.', 'Usually one thing doesn’t fit: the search terms, the ad text or the page. The weekly check finds unsuitable search terms. If it doesn’t improve after a fair test, that’s exactly where professional help pays off.')] },
    ];
  }
}

/** The guide's own questions first, then the shared worries. */
export function faqFor(locale: Locale, id: SeriesId): FaqItem[] {
  return [...specific(locale, id), ...shared(locale)];
}
