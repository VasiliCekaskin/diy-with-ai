/**
 * "Work like a senior engineer" – every claim on the site, with proof.
 * Each rule quotes the exact sentence from the prompt the guide hands out. The test suite checks that
 * every quote really appears in that prompt, so a claim can't silently outlive the prompt it describes.
 */
import { buildPrompt, launchPrompt, previewPrompt, setupPrompt, t } from './guide';
import { adsLaunchPrompt, planPrompt } from './ads-guide';
import { textsPrompt } from './legal-guide';
import type { Answered, AdsAnswered, LegalAnswered, Locale } from './types';

type L = [string, string];

/** A representative situation; the quoted sentences are the same for every situation that reaches them. */
const W = { os: 'mac', agent: 'claude', installed: 'yes', domain: 'have' } as Answered;
const LG = { os: 'mac', agent: 'claude', installed: 'yes', site: 'diy', platform: null, country: 'de', plan: 'free' } as LegalAnswered;
const AD = { os: 'mac', agent: 'claude', installed: 'yes', site: 'diy', platform: null, account: 'new' } as AdsAnswered;

export const SOURCES = {
  setup: { label: ['Anleitung „Website“ · Schritt „Werkzeuge & Konten“', 'Guide “Website” · step “Tools & accounts”'] as L, text: (l: Locale) => setupPrompt(l, W) },
  build: { label: ['Anleitung „Website“ · Schritt „Website erstellen“', 'Guide “Website” · step “Create your website”'] as L, text: (l: Locale) => buildPrompt(l, W) },
  preview: { label: ['Anleitung „Website“ · Schritt „Anschauen“', 'Guide “Website” · step “Take a look”'] as L, text: (l: Locale) => previewPrompt(l, W) },
  launch: { label: ['Anleitung „Website“ · Schritt „Online stellen“', 'Guide “Website” · step “Go live”'] as L, text: (l: Locale) => launchPrompt(l, W) },
  legal: { label: ['Anleitung „Rechtstexte“ · Schritt „Texte erstellen & einbauen“', 'Guide “Legal texts” · step “Create & add the texts”'] as L, text: (l: Locale) => textsPrompt(l, LG) },
  adsPlan: { label: ['Anleitung „Anzeigen“ · Schritt „Anzeigen planen“', 'Guide “Ads” · step “Plan your ads”'] as L, text: (l: Locale) => planPrompt(l, AD) },
  adsLaunch: { label: ['Anleitung „Anzeigen“ · Schritt „Kampagne einrichten“', 'Guide “Ads” · step “Set up the campaign”'] as L, text: (l: Locale) => adsLaunchPrompt(l, AD) },
} as const;
export type SourceId = keyof typeof SOURCES;

export interface Rule {
  id: string;
  /** What engineers call it – shown small, so the word stops being scary. */
  practice: L;
  title: L;
  means: L;
  why: L;
  proof: { from: SourceId; quote: L }[];
  check: L;
  /** The capability, as a checklist line: "You can …". */
  can: L;
  /** Where to learn more. Verified 2026-12-06; see docs/provider-research.md. */
  learn: Link[];
}

/** One link per language where both exist; `lang` marks a page that exists in one language only. */
export interface Link { label: L; url: string | L; lang?: 'de' | 'en' }

const GH = (path: string, label: L): Link => ({ label, url: [`https://docs.github.com/de/${path}`, `https://docs.github.com/en/${path}`] });
const MDN = (path: string, label: L): Link => ({ label, url: [`https://developer.mozilla.org/de/docs/${path}`, `https://developer.mozilla.org/en-US/docs/${path}`] });
const DE = (url: string, label: L): Link => ({ label, url, lang: 'de' });
const EN = (url: string, label: L): Link => ({ label, url, lang: 'en' });

const LEARN: Record<string, { can: L; learn: Link[] }> = {
  control: { can: ['Du kannst jede Veröffentlichung selbst freigeben – oder stoppen.', 'You can approve – or stop – every release yourself.'], learn: [
    EN('https://code.claude.com/docs/en/permissions', ['Claude Code: Berechtigungen und Rückfragen', 'Claude Code: permissions and prompts']),
    EN('https://learn.chatgpt.com/codex/agent-approvals-security', ['Codex: Freigaben und Sicherheit', 'Codex: approvals and security']),
  ] },
  undo: { can: ['Du kannst jede Änderung rückgängig machen.', 'You can undo any change.'], learn: [
    { label: ['Git-Buch: Was ist Versionsverwaltung?', 'Pro Git: About version control'], url: ['https://git-scm.com/book/de/v2/Erste-Schritte-Was-ist-Versionsverwaltung%3F', 'https://git-scm.com/book/en/v2/Getting-Started-About-Version-Control'] },
    GH('get-started/using-git/about-git', ['GitHub: Informationen zu Git', 'GitHub: About Git']),
  ] },
  backup: { can: ['Du kannst einen kaputten Laptop verkraften, ohne etwas zu verlieren.', 'You can survive a broken laptop without losing anything.'], learn: [
    GH('repositories/creating-and-managing-repositories/about-repositories', ['GitHub: Repositorys und Sichtbarkeit (privat)', 'GitHub: repositories and visibility (private)']),
    DE('https://www.bsi.bund.de/DE/Themen/Verbraucherinnen-und-Verbraucher/Informationen-und-Empfehlungen/Cyber-Sicherheitsempfehlungen/cyber-sicherheitsempfehlungen_node.html', ['BSI: Basistipps, u. a. regelmäßige Sicherheitskopien', 'BSI (German federal IT security office): basic tips incl. regular backups']),
  ] },
  staging: { can: ['Du kannst deine Website ansehen, bevor sie sonst jemand sieht.', 'You can look at your website before anyone else sees it.'], learn: [
    MDN('Learn_web_development/Howto/Tools_and_setup/set_up_a_local_testing_server', ['MDN: Einen lokalen Testserver einrichten', 'MDN: Set up a local testing server']),
  ] },
  accounts: { can: ['Du kannst jederzeit gehen – oder alles an eine Agentur übergeben.', 'You can leave any time – or hand everything to an agency.'], learn: [
    GH('repositories/creating-and-managing-repositories/transferring-a-repository', ['GitHub: Ein Repository übertragen', 'GitHub: Transferring a repository']),
    GH('repositories/managing-your-repositorys-settings-and-features/repository-access-and-collaboration/permission-levels-for-a-personal-account-repository', ['GitHub: Wer darf was in deinem Repository?', 'GitHub: Who can do what in your repository']),
  ] },
  secrets: { can: ['Du kannst KI nutzen, ohne je ein Passwort herzugeben.', 'You can use AI without ever handing over a password.'], learn: [
    DE('https://www.bsi.bund.de/DE/Themen/Verbraucherinnen-und-Verbraucher/Informationen-und-Empfehlungen/Cyber-Sicherheitsempfehlungen/Accountschutz/Sichere-Passwoerter-erstellen/sichere-passwoerter-erstellen_node.html', ['BSI: Sichere Passwörter erstellen', 'BSI: Creating secure passwords']),
    DE('https://www.bsi.bund.de/DE/Themen/Verbraucherinnen-und-Verbraucher/Informationen-und-Empfehlungen/Cyber-Sicherheitsempfehlungen/Accountschutz/accountschutz_node.html', ['BSI: Online-Konten schützen', 'BSI: Protecting online accounts']),
    GH('authentication/securing-your-account-with-two-factor-authentication-2fa', ['GitHub: Zwei-Faktor-Anmeldung einschalten', 'GitHub: Turn on two-factor authentication']),
  ] },
  rollback: { can: ['Du kannst deine Domain umziehen, ohne E-Mails zu verlieren.', 'You can move your domain without losing email.'], learn: [
    EN('https://developers.cloudflare.com/dns/concepts/', ['Cloudflare: DNS-Grundbegriffe', 'Cloudflare: DNS concepts']),
    EN('https://developers.cloudflare.com/dns/manage-dns-records/reference/dns-record-types/', ['Cloudflare: DNS-Eintragstypen, z. B. MX für E-Mail', 'Cloudflare: DNS record types, e.g. MX for email']),
    EN('https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/', ['Cloudflare: Nameserver umstellen', 'Cloudflare: changing nameservers']),
  ] },
  handbook: { can: ['Du kannst in einem Jahr noch nachlesen, wie alles funktioniert.', 'You can look up how everything works a year from now.'], learn: [
    GH('get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax', ['GitHub: Texte formatieren mit Markdown', 'GitHub: formatting text with Markdown']),
    EN('https://www.markdownguide.org/basic-syntax/', ['Markdown Guide: Grundlagen', 'Markdown Guide: basic syntax']),
  ] },
  privacy: { can: ['Du kannst eine Website ohne Cookie-Banner betreiben.', 'You can run a website without a cookie banner.'], learn: [
    MDN('Web/HTTP/Guides/Cookies', ['MDN: Was Cookies sind und wofür sie genutzt werden', 'MDN: what cookies are and what they’re used for']),
    DE('https://www.gesetze-im-internet.de/ttdsg/__25.html', ['§ 25 TDDDG: Wann eine Einwilligung nötig ist', '§ 25 TDDDG (German law): when consent is required']),
    DE('https://datenschutz.hessen.de/datenschutz/internet-und-medien/haeufige-fragen-zu-cookies', ['Datenschutz Hessen: Häufige Fragen zu Cookies', 'Hesse data protection authority: cookie FAQ']),
  ] },
  truth: { can: ['Du kannst Rechtstexte einbauen, ohne dass etwas erfunden wird.', 'You can add legal texts without anything being made up.'], learn: [
    DE('https://www.gesetze-im-internet.de/ddg/__5.html', ['§ 5 DDG: Was ins Impressum gehört', '§ 5 DDG (German law): what an Impressum must contain']),
    DE('https://www.e-recht24.de/impressum-generator.html', ['eRecht24: Impressum-Generator', 'eRecht24: Impressum generator']),
    DE('https://www.e-recht24.de/muster-datenschutzerklaerung.html', ['eRecht24: Datenschutz-Generator', 'eRecht24: privacy policy generator']),
  ] },
  money: { can: ['Du kannst Werbung schalten, ohne dass das Budget davonläuft.', 'You can run ads without the budget running away.'], learn: [
    { label: ['Google Ads: Wie das Tagesbudget funktioniert', 'Google Ads: how the daily budget works'], url: ['https://support.google.com/google-ads/answer/6385083?hl=de', 'https://support.google.com/google-ads/answer/6385083?hl=en'] },
    { label: ['Google Ads: Tagesbudget festlegen und ändern', 'Google Ads: set and change the daily budget'], url: ['https://support.google.com/google-ads/answer/2375420?hl=de', 'https://support.google.com/google-ads/answer/2375420?hl=en'] },
  ] },
};

const RULE_LIST: Omit<Rule, 'can' | 'learn'>[] = [
  { id: 'control', practice: ['Freigabe vor Veröffentlichung', 'Release approval'],
    title: ['Du gibst frei – nicht die KI', 'You approve – not the AI'],
    means: ['Nichts geht online, kostet Geld oder wird gelöscht, bevor du „ja“ geschrieben hast. Die KI macht die Arbeit, du triffst die Entscheidungen.', 'Nothing goes live, costs money or gets deleted before you’ve typed “yes”. The AI does the work, you make the decisions.'],
    why: ['Eine KI kann sich irren. Solange etwas nur auf deinem Computer liegt, ist ein Fehler egal – sobald es öffentlich ist oder Geld kostet, nicht mehr. Deshalb bauen Profis vor jede Veröffentlichung eine Freigabe.', 'An AI can be wrong. As long as something only lives on your computer, a mistake doesn’t matter – once it’s public or costs money, it does. That’s why professionals put an approval in front of every release.'],
    proof: [
      { from: 'setup', quote: ['Frag mich vorher, bevor etwas Geld kostet, öffentlich wird oder gelöscht wird.', 'Ask me first before anything costs money, becomes public or gets deleted.'] },
      { from: 'launch', quote: ['Frag mich: „Soll die Website jetzt öffentlich werden?“ Nach meinem Ja:', 'ask me: “Should the website go public now?” After my yes:'] },
    ],
    check: ['Im Schritt „Online stellen“ hält die KI an und stellt genau diese Frage. Bis du antwortest, passiert nichts.', 'In the “Go live” step the AI stops and asks exactly this question. Until you answer, nothing happens.'] },
  { id: 'undo', practice: ['Versionsverwaltung (Git)', 'Version control (Git)'],
    title: ['Alles lässt sich rückgängig machen', 'Everything can be undone'],
    means: ['Jede gute Version deiner Website wird gespeichert. Gefällt dir eine Änderung nicht, sagst du: „Geh zurück zur Version von gestern.“', 'Every good version of your website is saved. Don’t like a change? Say: “Go back to yesterday’s version.”'],
    why: ['Ohne Rückweg traut man sich nichts zu ändern – und dann veraltet die Website. Profis arbeiten nie ohne „Rückgängig“.', 'Without a way back you don’t dare change anything – and the website goes stale. Professionals never work without “undo”.'],
    proof: [
      { from: 'build', quote: ['speichere eine erste Version (`git commit`)', 'save a first version (`git commit`)'] },
      { from: 'preview', quote: ['speichere jede gute Version mit `git commit`', 'save every good version with `git commit`'] },
    ],
    check: ['Sag deiner KI: „Zeig mir die Liste meiner gespeicherten Versionen.“', 'Tell your AI: “Show me the list of my saved versions.”'] },
  { id: 'backup', practice: ['Externes Backup', 'Off-site backup'],
    title: ['Eine Kopie außer Haus', 'A copy off-site'],
    means: ['Dein ganzer Code liegt zusätzlich privat in deinem GitHub-Konto. Geht dein Laptop kaputt, ist nichts verloren.', 'All your code also sits privately in your GitHub account. If your laptop breaks, nothing is lost.'],
    why: ['Festplatten sterben, Laptops werden gestohlen. Wer nur eine Kopie hat, hat keine.', 'Hard drives die, laptops get stolen. One copy is no copy.'],
    proof: [{ from: 'launch', quote: ['Erstelle ein **privates** Repository in meinem GitHub-Konto', 'create a **private** repository in my GitHub account'] }],
    check: ['Melde dich bei github.com an: Unter deinen Repositories steht dein Projekt mit dem Vermerk „Private“.', 'Sign in at github.com: your project is listed under your repositories, marked “Private”.'] },
  { id: 'staging', practice: ['Testumgebung', 'Staging'],
    title: ['Erst ansehen, dann veröffentlichen', 'Look first, publish second'],
    means: ['Du siehst deine komplette Website zuerst auf deinem eigenen Computer – niemand sonst kann sie sehen.', 'You see your whole website on your own computer first – nobody else can see it.'],
    why: ['Fehler findet man am besten, bevor Kund:innen sie finden.', 'The best time to find mistakes is before customers do.'],
    proof: [{ from: 'preview', quote: ['Sag mir in einem Satz: Das sehe nur ich, auf meinem Computer.', 'Tell me in one sentence: only I can see this, on my computer.'] }],
    check: ['In der Vorschau beginnt die Adresse mit „localhost“ – das heißt: nur dieser Computer.', 'In the preview the address starts with “localhost” – meaning: this computer only.'] },
  { id: 'accounts', practice: ['Kein Lock-in', 'No lock-in'],
    title: ['Deine Konten, deine Freiheit', 'Your accounts, your freedom'],
    means: ['Jedes Konto läuft auf deinen Namen, und dein Handbuch listet sie alle auf – mit Kosten. Niemand kann dich aussperren.', 'Every account is in your name, and your handbook lists all of them – with costs. Nobody can lock you out.'],
    why: ['Wer die Zugänge hat, hat die Website. Hält sie jemand anderes, hängst du von ihm ab – beim Preis, beim Tempo, beim Kündigen.', 'Whoever holds the logins holds the website. If someone else has them, you depend on them – for price, speed and leaving.'],
    proof: [
      { from: 'setup', quote: ['Diese Dinge mache immer ich selbst: Konto registrieren, Passwörter, Bestätigungscodes aus E-Mail/SMS, Zahlungsdaten und Käufe bestätigen.', 'I always do these myself: registering accounts, passwords, confirmation codes from email/SMS, payment details and confirming purchases.'] },
      { from: 'launch', quote: ['**Meine Konten:** jedes Konto, das ich wegen der Website habe', '**My accounts:** every account I have because of the website'] },
    ],
    check: ['Öffne dein Handbuch (MEINE-WEBSITE.md): Abschnitt „Meine Konten“.', 'Open your handbook (MY-WEBSITE.md): section “My accounts”.'] },
  { id: 'secrets', practice: ['Umgang mit Zugangsdaten', 'Secrets handling'],
    title: ['Passwörter bekommt die KI nie', 'The AI never gets your passwords'],
    means: ['Anmelden tust du selbst im Browser. Die KI fragt nie nach Passwörtern und zeigt nie Zugangsschlüssel.', 'You sign in yourself in the browser. The AI never asks for passwords and never shows access keys.'],
    why: ['Was in einem Chat steht, kann irgendwann woanders landen. Profis schreiben Geheimnisse nirgends hin, wo sie nicht hingehören.', 'What’s in a chat can end up somewhere else one day. Professionals never put secrets where they don’t belong.'],
    proof: [
      { from: 'setup', quote: ['Bitte mich nie, Passwörter oder Codes hier in den Chat zu schreiben.', 'Never ask me to type passwords or codes into this chat.'] },
      { from: 'setup', quote: ['Zeig oder speichere nie Zugangsschlüssel/Tokens.', 'Never show or save access keys/tokens.'] },
    ],
    check: ['Fragt dich eine KI je nach einem Passwort: nicht eingeben. Das ist das Warnsignal.', 'If an AI ever asks you for a password: don’t type it. That’s the warning sign.'] },
  { id: 'rollback', practice: ['Sicherung vor Umbau', 'Backup before change'],
    title: ['Erst notieren, dann umstellen', 'Write it down, then switch'],
    means: ['Bevor deine Domain umzieht, schreibt die KI alle alten Einstellungen auf – und prüft, dass deine E-Mails weiter funktionieren.', 'Before your domain moves, the AI writes down every old setting – and checks your email keeps working.'],
    why: ['Der häufigste Schaden bei einem Umzug ist nicht die Website, sondern verlorene E-Mails. Mit den alten Einstellungen kann man jederzeit zurück.', 'The most common damage in a move isn’t the website, it’s lost email. With the old settings you can always go back.'],
    proof: [{ from: 'launch', quote: ['Bevor du irgendetwas änderst: Notiere alle aktuellen Nameserver und DNS-Einträge der Domain', 'Before you change anything: write down all current nameservers and DNS records of the domain'] }],
    check: ['Im Handbuch steht der Abschnitt „Alte Einstellungen“.', 'Your handbook has a section “Old settings”.'] },
  { id: 'handbook', practice: ['Dokumentation', 'Documentation'],
    title: ['Ein Handbuch – auch für den Ausstieg', 'A handbook – including the way out'],
    means: ['Am Ende steht in einer Datei, was wo liegt, was es kostet, wie du etwas änderst und wie du alles wieder loswirst.', 'At the end one file says what’s where, what it costs, how to change things and how to get rid of everything.'],
    why: ['Was nicht aufgeschrieben ist, weiß in einem Jahr niemand mehr – auch du nicht. Und eine Agentur kann damit sofort übernehmen.', 'What isn’t written down, nobody knows a year later – not even you. And an agency can take over with it right away.'],
    proof: [
      { from: 'launch', quote: ['Zum Schluss: Schreib die Datei `MEINE-WEBSITE.md`', 'Finally: write the file `MY-WEBSITE.md`'] },
      { from: 'launch', quote: ['**Alles wieder loswerden:** Schritt für Schritt', '**Getting rid of everything:** step by step'] },
    ],
    check: ['Die Datei liegt in deinem Projektordner und auf GitHub.', 'The file is in your project folder and on GitHub.'] },
  { id: 'privacy', practice: ['Datenschutz durch Technik', 'Privacy by design'],
    title: ['Kein Cookie-Banner nötig', 'No cookie banner needed'],
    means: ['Deine Website lädt nichts von Google & Co. nach und setzt keine Cookies – deshalb braucht sie kein Cookie-Banner.', 'Your website loads nothing from Google & co. and sets no cookies – so it needs no cookie banner.'],
    why: ['Weniger fremde Dienste heißt: weniger Datenschutz-Pflichten, weniger Abmahn-Risiko, schnellere Seite.', 'Fewer third-party services means fewer privacy duties, less risk of warning letters and a faster site.'],
    proof: [{ from: 'build', quote: ['Keine Tracker, keine Cookies, keine eingebetteten Google-Fonts/Maps/YouTube – Schriften lokal speichern. So braucht die Seite keinen Cookie-Banner.', 'No trackers, no cookies, no embedded Google Fonts/Maps/YouTube – store fonts locally. That way the site needs no cookie banner.'] }],
    check: ['Öffne deine Website: Es erscheint kein Cookie-Banner. Die Anleitung „Rechtstexte“ lässt die KI das noch einmal prüfen.', 'Open your website: no cookie banner appears. The “Legal texts” guide has the AI check this again.'] },
  { id: 'truth', practice: ['Keine erfundenen Angaben', 'No made-up data'],
    title: ['Die KI erfindet nichts', 'The AI makes nothing up'],
    means: ['Rechtstexte kommen wortgetreu von eRecht24, deine Angaben nur von dir. Fehlt etwas, fragt die KI.', 'Legal texts come word for word from eRecht24, your details only from you. If something is missing, the AI asks.'],
    why: ['Gerade bei Impressum und Datenschutz ist ein erfundener Satz schlimmer als gar keiner.', 'Especially in an Impressum or privacy policy, an invented sentence is worse than none.'],
    proof: [
      { from: 'legal', quote: ['Erfinde keine Angaben.', 'Don’t make up any details.'] },
      { from: 'legal', quote: ['Die Texte von eRecht24 übernimmst du WORTGETREU', 'You take eRecht24’s texts WORD FOR WORD'] },
    ],
    check: ['Vergleiche den Text auf deiner Website mit dem aus dem Generator – er ist identisch.', 'Compare the text on your website with the one from the generator – it’s identical.'] },
  { id: 'money', practice: ['Kostenkontrolle', 'Cost control'],
    title: ['Kein Euro ohne dich', 'Not a cent without you'],
    means: ['Bei Anzeigen gibst du Zahlungsdaten selbst ein, die Kampagne wird pausiert gespeichert, und nur du schaltest sie ein. Budget ändert die KI nie allein.', 'With ads you enter payment details yourself, the campaign is saved paused, and only you switch it on. The AI never changes the budget on its own.'],
    why: ['Werbekonten können schnell Geld ausgeben. Eine feste Obergrenze und dein Klick als letzter Schritt schützen vor Überraschungen.', 'Ad accounts can spend money fast. A fixed cap and your click as the last step protect you from surprises.'],
    proof: [
      { from: 'adsLaunch', quote: ['Speichere die Kampagne PAUSIERT.', 'Save the campaign PAUSED.'] },
      { from: 'adsPlan', quote: ['Du änderst nie Budget, Gebote, Gebiet oder Keywords ohne mein ausdrückliches OK', 'You never change budget, bids, area or keywords without my explicit OK'] },
    ],
    check: ['In Google Ads steht deine neue Kampagne auf „Pausiert“, bis du selbst auf „Aktivieren“ klickst.', 'In Google Ads your new campaign shows “Paused” until you click “Enable” yourself.'] },
];

export const RULES: Rule[] = RULE_LIST.map(r => ({ ...r, ...LEARN[r.id] }));

export const linkUrl = (locale: Locale, l: Link) => typeof l.url === 'string' ? l.url : t(locale, l.url[0], l.url[1]);

export const ruleText = (locale: Locale, x: L) => t(locale, x[0], x[1]);
export const proofSource = (locale: Locale, id: SourceId) => t(locale, ...SOURCES[id].label);
