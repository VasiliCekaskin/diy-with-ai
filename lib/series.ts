/**
 * The guides form one series, in this order. Every cross-link (library, details box, "What's next?", finish
 * screens, handbook prompt) comes from this file, so order and wording can never drift apart.
 * Structure borrowed from good game-wiki quest pages: a details box up front (start point, difficulty, length,
 * requirements, what you need), rewards, "required for", and a clear next step.
 */
import { guideTimeText } from './timing';
import { adsGuidePath, adsGuideUrl, guideUrl, legalGuidePath, legalGuideUrl, seoGuidePath, seoGuideUrl, t, GUIDE_URL } from './guide';
import type { Locale } from './types';

export type SeriesId = 'basics' | 'website' | 'legal' | 'seo' | 'ads';
export const SERIES: SeriesId[] = ['basics', 'website', 'legal', 'seo', 'ads'];

export const basicsGuidePath = (locale: Locale) => `/${locale}/guides/ai-crash-course`;
export const basicsGuideUrl = (locale: Locale) => `${GUIDE_URL}${basicsGuidePath(locale)}`;

export type Difficulty = 1 | 2 | 3;

export interface SeriesGuide {
  id: SeriesId; part: number; path: string; url: string; title: string; short: string; why: string;
  difficulty: Difficulty; length: string; start: string;
  /** Things you must be able to do or have before starting – not guides. */
  skills: string[];
  /** Guides that must be done first (or the equivalent, e.g. "any live website"). */
  requires: { id: SeriesId; note: string }[];
  /** Guides that help but aren't required. */
  recommends: SeriesId[];
  need: string[];
  nice: string[];
  /** What keeps it running once you're done ("What's next?"). */
  routine: string[];
  optional?: boolean;
}

export function seriesGuide(locale: Locale, id: SeriesId): SeriesGuide {
  const part = SERIES.indexOf(id) + 1;
  const L = (de: string, en: string) => t(locale, de, en);
  switch (id) {
    case 'basics': return {
      id, part, path: basicsGuidePath(locale), url: basicsGuideUrl(locale),
      title: L('KI-Crashkurs: KI nutzen wie ein Profi', 'AI crash course: use AI like a pro'), short: L('Crashkurs', 'Crash course'),
      why: L('Fang hier an: App installieren, richtig fragen, mit eigenen Dateien arbeiten – und am Ende ist deine KI für alle weiteren Anleitungen eingerichtet.', 'Start here: install the app, ask the right way, work with your own files – and at the end your AI is set up for every other guide.'),
      difficulty: 1, length: `${guideTimeText(locale, 'basics')} · ${L('danach jederzeit nutzbar', 'then use it any time')}`, start: L('Diese Seite und dein Computer', 'This page and your computer'),
      skills: [L('Du kannst eine Datei herunterladen und wiederfinden (z. B. Handyfotos auf einen USB-Stick kopieren).', 'You can download a file and find it again (e.g. copy phone photos to a USB stick).'), L('Du hast eine E-Mail-Adresse, auf die du zugreifen kannst.', 'You have an email address you can access.')],
      requires: [], recommends: [],
      need: [L('Einen Mac oder Windows-Computer mit Internet', 'A Mac or Windows computer with internet'), L('Ein Konto bei Claude oder ChatGPT (kostenlos zum Üben)', 'An account with Claude or ChatGPT (free for practising)')],
      nice: [L('Für Lektion 4 und alle weiteren Anleitungen: ein bezahltes Abo (Claude Pro oder ein ChatGPT-Abo mit Codex)', 'For lesson 4 and every further guide: a paid plan (Claude Pro or a ChatGPT plan with Codex)'), L('Ein Foto von einem handschriftlichen Zettel und ein Brief als PDF zum Üben', 'A photo of a handwritten note and a letter as a PDF to practise with')],
      routine: [L('Eine Woche lang jeden Tag eine kleine Aufgabe an die KI geben – ein Brief, eine Liste, eine Erklärung.', 'For a week, give the AI one small task a day – a letter, a list, an explanation.'), L('Vor jeder wichtigen Antwort fragen: „Was davon könnte falsch sein?“', 'Before relying on an important answer, ask: “What in this could be wrong?”')],
    };
    case 'website': return {
      id, part, path: `/${locale}/guides/business-website`, url: guideUrl(locale),
      title: L('Deine eigene Website', 'Your own website'), short: 'Website',
      why: L('Baue deine Website und bring sie online – mit fertigen Prompts, fast 0 €.', 'Build your website and put it online – with ready-made prompts, almost $0.'),
      difficulty: 2, length: `${guideTimeText(locale, 'website')} · ${L('Änderungen danach in Minuten', 'changes afterwards take minutes')}`, start: L('Diese Seite und dein Terminal', 'This page and your terminal'),
      skills: [L('Du kannst Text kopieren und einfügen.', 'You can copy and paste text.')],
      requires: [], recommends: ['basics'],
      need: [L('Ein KI-Abo (Claude Pro oder ChatGPT mit Codex)', 'An AI plan (Claude Pro or ChatGPT with Codex)'), L('Kostenlose Konten bei GitHub und Cloudflare (die KI hilft dir dabei)', 'Free accounts at GitHub and Cloudflare (the AI helps you)'), L('Texte und Fotos zu deinem Business', 'Texts and photos about your business')],
      nice: [L('Eine eigene Domain (kleiner Betrag pro Jahr) – oder erst mal die kostenlose Adresse', 'Your own domain (a small amount per year) – or the free address for now')],
      routine: [L('Etwas ändern: Start-Befehl einfügen, der KI sagen, was anders sein soll, dann „Veröffentliche meine Änderungen“.', 'Changing something: paste the start command, tell the AI what should change, then “publish my changes”.'), L('Alles Wichtige steht in deinem Handbuch im Ordner „my-website“.', 'Everything important is in your handbook in the “my-website” folder.')],
    };
    case 'legal': return {
      id, part, path: legalGuidePath(locale), url: legalGuideUrl(locale),
      title: L('Impressum & Datenschutz mit eRecht24', 'Impressum & privacy policy with eRecht24'), short: L('Rechtstexte', 'Legal texts'),
      why: L('Bevor du Besucher holst: Impressum und Datenschutzerklärung von eRecht24, passend zu deiner Website. Kostenlos.', 'Before you bring in visitors: an Impressum and privacy policy from eRecht24, matching your website. Free.'),
      difficulty: 2, length: `${guideTimeText(locale, 'legal')} · ${L('dann 1× im Jahr', 'then once a year')}`, start: L('Diese Seite und dein Terminal', 'This page and your terminal'),
      skills: [L('Dein Business sitzt in Deutschland.', 'Your business is based in Germany.')],
      requires: [{ id: 'website', note: L('oder irgendeine Website, die schon online ist', 'or any website that’s already online') }], recommends: ['basics'],
      need: [L('Deine Firmenangaben: Name, Rechtsform, Anschrift, Telefon, E-Mail', 'Your business details: name, legal form, address, phone, email'), L('Falls vorhanden: Registernummer und USt-IdNr.', 'If you have them: register number and VAT ID')],
      nice: [L('eRecht24 Premium für Update-Hinweise (kostenpflichtig, nur für Unternehmen)', 'eRecht24 Premium for update notices (paid, businesses only)')],
      routine: [L('Bei jeder Änderung an deiner Website (Formular, Video, Karte …) und einmal im Jahr: den Update-Prompt nutzen.', 'With every change to your website (form, video, map …) and once a year: use the update prompt.')],
    };
    case 'seo': return {
      id, part, path: seoGuidePath(locale), url: seoGuideUrl(locale),
      title: L('Bei Google gefunden werden', 'Get found on Google'), short: 'Google',
      why: L('Melde deine Website bei Google an und mach sie fit für die Suche. Kostenlos.', 'Register your website with Google and get it ready for search. Free.'),
      difficulty: 1, length: `${guideTimeText(locale, 'seo')} · ${L('dann 15 Minuten im Monat', 'then 15 minutes a month')}`, start: L('Diese Seite und dein Terminal', 'This page and your terminal'),
      skills: [L('Du hast ein Google-Konto (oder legst eins an).', 'You have a Google account (or create one).')],
      requires: [{ id: 'website', note: L('oder irgendeine Website, die schon online ist', 'or any website that’s already online') }], recommends: ['legal'],
      need: [L('Zugang zu deiner Website (bzw. ihrer Verwaltung)', 'Access to your website (or its admin area)')],
      nice: [L('Ein Google-Unternehmensprofil, wenn Kunden zu dir kommen oder du in deiner Gegend arbeitest', 'A Google Business Profile if customers come to you or you work locally')],
      routine: [L('Einmal im Monat: Start-Befehl einfügen und den Monats-Check machen.', 'Once a month: paste the start command and run the monthly check.')],
    };
    case 'ads': return {
      id, part, path: adsGuidePath(locale), url: adsGuideUrl(locale), optional: true,
      title: L('Google-Anzeigen (SEA), die Anfragen bringen', 'Google Ads (SEA) that bring inquiries'), short: L('Anzeigen', 'Ads'),
      why: L('Optional: eine kleine Suchkampagne mit festem Budget, das du bestimmst – und ein Wochen-Check, ob sie Anfragen bringt.', 'Optional: a small Search campaign with a fixed budget you decide – and a weekly check whether it brings inquiries.'),
      difficulty: 3, length: `${guideTimeText(locale, 'ads')} · ${L('dann 20 Minuten pro Woche', 'then 20 minutes a week')}`, start: L('Diese Seite und dein Terminal', 'This page and your terminal'),
      skills: [L('Du kannst ein Monatsbudget festlegen, das du für einen Test verschmerzen kannst.', 'You can set a monthly budget you could afford to lose on a test.')],
      requires: [{ id: 'website', note: L('oder irgendeine Website, die schon online ist', 'or any website that’s already online') }, { id: 'legal', note: L('Impressum und Datenschutz müssen stehen, bevor du für Besucher bezahlst', 'the Impressum and privacy policy must be in place before you pay for visitors') }],
      recommends: ['seo'],
      need: [L('Ein Google-Konto und eine Zahlungsmethode (die gibst nur du ein)', 'A Google account and a payment method (only you enter it)'), L('Ein Angebot, das du bewerben willst', 'One offer you want to advertise')],
      nice: [L('Ein Google-Unternehmensprofil', 'A Google Business Profile'), L('Professionelle Hilfe für Texte und Messung, wenn es wirklich zählen soll', 'Professional help with texts and measurement if it really has to count')],
      routine: [L('Jede Woche: Start-Befehl einfügen und den Wochen-Check machen.', 'Every week: paste the start command and do the weekly check.'), L('Bringt es nach einem fairen Test nichts: pausieren. Das ist kein Scheitern, sondern gespartes Geld.', 'If it brings nothing after a fair test: pause. That’s not failure, it’s money saved.')],
    };
  }
}

export const seriesGuides = (locale: Locale) => SERIES.map(id => seriesGuide(locale, id));
export const partLabel = (locale: Locale, id: SeriesId) => t(locale, `Teil ${SERIES.indexOf(id) + 1} von ${SERIES.length}`, `Part ${SERIES.indexOf(id) + 1} of ${SERIES.length}`);
export const seriesName = (locale: Locale) => t(locale, 'Deine Website von A bis Z', 'Your website, start to finish');
export const difficultyLabel = (locale: Locale, d: Difficulty) =>
  [t(locale, 'Einsteiger', 'Beginner'), t(locale, 'Machbar', 'Doable'), t(locale, 'Anspruchsvoll', 'Challenging')][d - 1];

/** Guides that list `id` as a requirement – "required for". */
export function requiredFor(locale: Locale, id: SeriesId): SeriesGuide[] {
  return seriesGuides(locale).filter(g => g.requires.some(r => r.id === id) || g.recommends.includes(id));
}

/** The guide to suggest after `current`: the next one in order that isn't finished, wrapping round to earlier ones. */
export function nextInSeries(current: SeriesId, finished: SeriesId[]): SeriesId | null {
  const i = SERIES.indexOf(current);
  const order = [...SERIES.slice(i + 1), ...SERIES.slice(0, i)];
  return order.find(id => !finished.includes(id)) ?? null;
}
