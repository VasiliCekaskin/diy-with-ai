import type { Locale } from './types';

/*
 * The glossary: every technical word on the site, explained in one plain sentence.
 *
 * `match` lists the exact words in the site copy that link to the entry, per language.
 * Case rule: a word with any capital letter only matches exactly that spelling
 * (German nouns, acronyms such as "KI" or "SEO"); an all-lowercase word matches in any case.
 * The longest word wins where two overlap ("Cookie-Banner" before "Cookie").
 */

export type GlossaryGroup = 'ai' | 'web' | 'legal' | 'google' | 'flows';

interface Side { term: string; short: string; more?: string; match: string[] }
export interface GlossaryEntry { id: string; group: GlossaryGroup; de: Side; en: Side }

export const glossaryGroups: Record<GlossaryGroup, readonly [de: string, en: string]> = {
  ai: ['KI & Werkzeuge', 'AI & tools'],
  web: ['Website & Technik', 'Website & tech'],
  legal: ['Recht & Datenschutz', 'Law & privacy'],
  google: ['Google & Anzeigen', 'Google & ads'],
  flows: ['Abläufe & Automatisierung', 'Workflows & automation'],
};

export const glossary: GlossaryEntry[] = [
  /* ---------- AI & tools ---------- */
  { id: 'ai', group: 'ai',
    de: { term: 'KI (Künstliche Intelligenz)', match: ['KI'], short: 'Ein Computerprogramm, das Sprache versteht und Aufgaben erledigt, die du ihm in normalen Sätzen beschreibst.', more: 'In diesen Anleitungen ist damit Claude Code oder Codex gemeint: eine KI, die auf deinem Computer Dateien anlegen, Programme starten und Websites bedienen kann – immer erst nach deinem OK.' },
    en: { term: 'AI (artificial intelligence)', match: ['AI'], short: 'A computer program that understands language and does tasks you describe in normal sentences.', more: 'In these guides it means Claude Code or Codex: an AI that can create files, run programs and use websites on your computer – always only after your OK.' } },
  { id: 'prompt', group: 'ai',
    de: { term: 'Prompt', match: ['Prompt', 'Prompts'], short: 'Die Nachricht, die du deiner KI schickst – also deine Anweisung in normalen Worten.', more: 'Hier bekommst du bei jedem Schritt einen fertigen Prompt zum Kopieren. Du fügst ihn ein und drückst Enter.' },
    en: { term: 'Prompt', match: ['prompt', 'prompts'], short: 'The message you send to your AI – your instruction in plain words.', more: 'Every step here gives you a ready-made prompt to copy. You paste it and press Enter.' } },
  { id: 'model', group: 'ai',
    de: { term: 'Modell', match: ['Modell', 'Modelle'], short: 'Die „Denk-Version“ einer KI. Stärkere Modelle machen weniger Fehler, sind aber langsamer oder teurer.', more: 'In Claude Code und Codex wechselst du das Modell mit dem Befehl /model.' },
    en: { term: 'Model', match: ['model', 'models'], short: 'The “brain version” of an AI. Stronger models make fewer mistakes but are slower or cost more.', more: 'In Claude Code and Codex you switch the model with the /model command.' } },
  { id: 'claude-code', group: 'ai',
    de: { term: 'Claude Code', match: ['Claude Code'], short: 'Die KI-Hilfe von Anthropic, die im Terminal läuft und für dich am Computer arbeitet.', more: 'Du brauchst dafür ein bezahltes Claude-Abo.' },
    en: { term: 'Claude Code', match: ['Claude Code'], short: 'Anthropic’s AI helper that runs in the terminal and works on your computer for you.', more: 'It needs a paid Claude plan.' } },
  { id: 'codex', group: 'ai',
    de: { term: 'Codex', match: ['Codex'], short: 'Die KI-Hilfe von OpenAI (den Machern von ChatGPT), die im Terminal läuft – die Alternative zu Claude Code.', more: 'Du meldest dich mit deinem ChatGPT-Konto an.' },
    en: { term: 'Codex', match: ['Codex'], short: 'OpenAI’s AI helper (from the makers of ChatGPT) that runs in the terminal – the alternative to Claude Code.', more: 'You sign in with your ChatGPT account.' } },
  { id: 'terminal', group: 'ai',
    de: { term: 'Terminal / PowerShell', match: ['Terminal', 'PowerShell'], short: 'Ein Fenster, in das man Befehle als Text eintippt statt zu klicken. Auf dem Mac heißt es Terminal, unter Windows PowerShell.', more: 'Du musst dort nichts selbst schreiben: Du fügst nur ein, was hier steht, und startest damit deine KI.' },
    en: { term: 'Terminal / PowerShell', match: ['terminal', 'PowerShell'], short: 'A window where you type commands as text instead of clicking. On a Mac it’s called Terminal, on Windows PowerShell.', more: 'You don’t write anything yourself: you only paste what’s on this page to start your AI.' } },
  { id: 'command', group: 'ai',
    de: { term: 'Befehl', match: ['Befehl', 'Befehle', 'Befehlen'], short: 'Eine kurze Textzeile, die im Terminal ein Programm startet oder etwas einstellt.' },
    en: { term: 'Command', match: ['command', 'commands'], short: 'A short line of text that starts a program or changes a setting in the terminal.' } },
  { id: 'project-folder', group: 'ai',
    de: { term: 'Projektordner', match: ['Projektordner'], short: 'Der eine Ordner auf deinem Computer, in dem alles zu deinem Projekt liegt. Deine KI arbeitet nur darin.' },
    en: { term: 'Project folder', match: ['project folder', 'project folders'], short: 'The one folder on your computer that holds everything for your project. Your AI only works inside it.' } },
  { id: 'browser-extension', group: 'ai',
    de: { term: 'Browser-Erweiterung', match: ['Browser-Erweiterung', 'Erweiterung', 'Claude in Chrome'], short: 'Ein kleines Zusatzprogramm für Chrome oder Edge. „Claude in Chrome“ lässt die KI Webseiten für dich anklicken.' },
    en: { term: 'Browser extension', match: ['browser extension', 'extension', 'Claude in Chrome'], short: 'A small add-on for Chrome or Edge. “Claude in Chrome” lets the AI click through websites for you.' } },
  { id: 'mcp', group: 'ai',
    de: { term: 'MCP', match: ['MCP'], short: 'Ein Standard, über den eine KI zusätzliche Werkzeuge anschließen kann – zum Beispiel deinen Browser.', more: 'Die Abkürzung steht für „Model Context Protocol“.' },
    en: { term: 'MCP', match: ['MCP'], short: 'A standard that lets an AI plug in extra tools – your browser, for example.', more: 'Short for “Model Context Protocol”.' } },
  { id: 'context-file', group: 'ai',
    de: { term: 'CLAUDE.md / AGENTS.md', match: ['CLAUDE.md', 'AGENTS.md'], short: 'Eine Notizdatei im Projektordner mit den Regeln für deine KI. Sie liest sie bei jedem Start.' },
    en: { term: 'CLAUDE.md / AGENTS.md', match: ['CLAUDE.md', 'AGENTS.md'], short: 'A notes file in your project folder with the rules for your AI. It reads it every time it starts.' } },

  /* ---------- Website & tech ---------- */
  { id: 'domain', group: 'web',
    de: { term: 'Domain', match: ['Domain', 'Domains'], short: 'Die Internetadresse deiner Website, zum Beispiel dein-betrieb.de. Du mietest sie jährlich bei einem Anbieter.' },
    en: { term: 'Domain', match: ['domain', 'domains'], short: 'Your website’s address, for example your-business.com. You rent it yearly from a provider.' } },
  { id: 'dns', group: 'web',
    de: { term: 'DNS', match: ['DNS'], short: 'Das Telefonbuch des Internets: Es sagt jedem Browser, auf welchem Server deine Domain wohnt.', more: 'DNS-Einträge sind die einzelnen Zeilen darin – etwa für die Website oder für deine E-Mails.' },
    en: { term: 'DNS', match: ['DNS'], short: 'The internet’s phone book: it tells every browser which server your domain lives on.', more: 'DNS records are its individual lines – for your website or your email, for example.' } },
  { id: 'nameserver', group: 'web',
    de: { term: 'Nameserver', match: ['Nameserver'], short: 'Der Dienst, der das DNS-Telefonbuch für deine Domain führt. Wer die Nameserver stellt, verwaltet deine DNS-Einträge.' },
    en: { term: 'Nameserver', match: ['nameserver', 'nameservers'], short: 'The service that keeps the DNS phone book for your domain. Whoever runs your nameservers manages your DNS records.' } },
  { id: 'hosting', group: 'web',
    de: { term: 'Hosting', match: ['Hosting', 'gehostet'], short: 'Der Ort im Internet, an dem die Dateien deiner Website liegen, damit sie rund um die Uhr erreichbar ist.' },
    en: { term: 'Hosting', match: ['hosting', 'hosted'], short: 'The place on the internet where your website’s files live so it’s reachable around the clock.' } },
  { id: 'cloudflare', group: 'web',
    de: { term: 'Cloudflare', match: ['Cloudflare'], short: 'Der Anbieter, bei dem deine Website in der Website-Anleitung liegt. Für eine kleine Website reicht der kostenlose Tarif.' },
    en: { term: 'Cloudflare', match: ['Cloudflare'], short: 'The provider that hosts your website in the website guide. The free plan is enough for a small site.' } },
  { id: 'deploy', group: 'web',
    de: { term: 'Veröffentlichen (Deploy)', match: ['Deploy', 'Deployment', 'deployen', 'veröffentlichen', 'veröffentlicht', 'veröffentliche'], short: 'Eine neue Version deiner Website online stellen, sodass alle sie sehen.' },
    en: { term: 'Deploy', match: ['deploy', 'deploys', 'deployed', 'deployment'], short: 'Putting a new version of your website online so everyone can see it.' } },
  { id: 'preview', group: 'web',
    de: { term: 'Vorschau / localhost', match: ['Vorschau', 'localhost'], short: 'Deine Website läuft erst nur auf deinem eigenen Computer. Nur du siehst sie, bis du sie freigibst.', more: '„localhost“ ist die Adresse für „dieser Computer hier“.' },
    en: { term: 'Preview / localhost', match: ['preview', 'localhost'], short: 'Your website first runs only on your own computer. Only you can see it until you approve it.', more: '“localhost” is the address for “this computer right here”.' } },
  { id: 'node', group: 'web',
    de: { term: 'Node.js', match: ['Node.js'], short: 'Ein kostenloses Programm, das viele Web-Werkzeuge zum Laufen brauchen. Deine KI installiert es, wenn es fehlt.' },
    en: { term: 'Node.js', match: ['Node.js'], short: 'A free program many web tools need to run. Your AI installs it if it’s missing.' } },
  { id: 'git', group: 'web',
    de: { term: 'Git', match: ['Git'], short: 'Ein Programm, das jede Änderung an deinen Dateien speichert. So lässt sich alles rückgängig machen.' },
    en: { term: 'Git', match: ['Git'], short: 'A program that saves every change to your files, so everything can be undone.' } },
  { id: 'commit', group: 'web',
    de: { term: 'Commit', match: ['commit', 'commits', 'committen', 'Speicherpunkt', 'Speicherpunkte'], short: 'Ein gespeicherter Zwischenstand in Git – wie ein Speicherpunkt im Spiel, zu dem du jederzeit zurück kannst.' },
    en: { term: 'Commit', match: ['commit', 'commits'], short: 'A saved snapshot in Git – like a save point in a game you can always go back to.' } },
  { id: 'github', group: 'web',
    de: { term: 'GitHub', match: ['GitHub'], short: 'Eine Website, auf der deine Projektdateien samt aller Zwischenstände als Sicherung in deinem eigenen Konto liegen.' },
    en: { term: 'GitHub', match: ['GitHub'], short: 'A website that keeps your project files and every snapshot as a backup in your own account.' } },
  { id: 'repository', group: 'web',
    de: { term: 'Repository (Repo)', match: ['Repository', 'Repositorys', 'Repo', 'Repos'], short: 'Ein Projektordner, den Git verwaltet – samt seiner ganzen Änderungsgeschichte.' },
    en: { term: 'Repository (repo)', match: ['repository', 'repositories', 'repo', 'repos'], short: 'A project folder managed by Git – including its whole history of changes.' } },
  { id: 'backup', group: 'web',
    de: { term: 'Backup', match: ['Backup', 'Backups', 'Sicherung'], short: 'Eine Kopie deiner Daten an einem zweiten Ort, falls am ersten etwas schiefgeht.' },
    en: { term: 'Backup', match: ['backup', 'backups'], short: 'A copy of your data in a second place, in case something goes wrong in the first.' } },
  { id: 'api', group: 'web',
    de: { term: 'API (Schnittstelle)', match: ['API', 'APIs', 'Schnittstelle', 'Schnittstellen'], short: 'Ein offizieller Weg, über den zwei Programme miteinander reden, ohne dass ein Mensch klickt.' },
    en: { term: 'API', match: ['API', 'APIs'], short: 'An official way for two programs to talk to each other without a person clicking.' } },
  { id: 'credentials', group: 'web',
    de: { term: 'Zugangsdaten', match: ['Zugangsdaten'], short: 'Passwörter, Schlüssel und Codes, mit denen man in ein Konto kommt. Sie gehören nie in einen Prompt.' },
    en: { term: 'Credentials', match: ['credentials'], short: 'Passwords, keys and codes that get you into an account. They never go into a prompt.' } },
  { id: 'two-factor', group: 'web',
    de: { term: 'Zwei-Faktor-Anmeldung', match: ['Zwei-Faktor-Anmeldung', 'Zwei-Faktor'], short: 'Zum Passwort kommt ein zweiter Nachweis, meist ein Code vom Handy. Dein Passwort allein reicht dann nicht mehr.' },
    en: { term: 'Two-factor sign-in', match: ['two-factor'], short: 'A second proof on top of your password, usually a code from your phone. Your password alone is then no longer enough.' } },

  /* ---------- Law & privacy ---------- */
  { id: 'impressum', group: 'legal',
    de: { term: 'Impressum', match: ['Impressum'], short: 'Die Pflichtangaben, wer hinter einer geschäftlichen Website steht: Name, Anschrift, Kontakt.' },
    en: { term: 'Impressum (legal notice)', match: ['Impressum', 'legal notice'], short: 'The legally required details of who is behind a business website in Germany: name, address, contact.' } },
  { id: 'privacy-policy', group: 'legal',
    de: { term: 'Datenschutzerklärung', match: ['Datenschutzerklärung', 'Datenschutzerklärungen'], short: 'Der Text, der erklärt, welche Daten deine Website sammelt, warum und wer sie bekommt.' },
    en: { term: 'Privacy policy', match: ['privacy policy', 'privacy policies'], short: 'The text that explains which data your website collects, why, and who receives it.' } },
  { id: 'gdpr', group: 'legal',
    de: { term: 'DSGVO', match: ['DSGVO'], short: 'Die Datenschutz-Grundverordnung: das EU-Gesetz, das regelt, wie mit persönlichen Daten umgegangen werden muss.' },
    en: { term: 'GDPR', match: ['GDPR'], short: 'The General Data Protection Regulation: the EU law on how personal data must be handled.' } },
  { id: 'cookie', group: 'legal',
    de: { term: 'Cookie', match: ['Cookie', 'Cookies'], short: 'Eine kleine Datei, die eine Website im Browser ablegt, um Besucher:innen wiederzuerkennen.' },
    en: { term: 'Cookie', match: ['cookie', 'cookies'], short: 'A small file a website stores in the browser to recognize visitors again.' } },
  { id: 'cookie-banner', group: 'legal',
    de: { term: 'Cookie-Banner', match: ['Cookie-Banner'], short: 'Das Fenster, das vor dem Setzen bestimmter Cookies um Erlaubnis fragt. Ohne solche Cookies brauchst du keins.' },
    en: { term: 'Cookie banner', match: ['cookie banner', 'cookie banners'], short: 'The pop-up that asks for permission before certain cookies are set. Without such cookies you don’t need one.' } },
  { id: 'consent', group: 'legal',
    de: { term: 'Einwilligung', match: ['Einwilligung', 'Einwilligungen'], short: 'Die ausdrückliche Erlaubnis einer Person, bevor ihre Daten für etwas Bestimmtes genutzt werden.' },
    en: { term: 'Consent', match: ['consent'], short: 'A person’s explicit permission before their data is used for something specific.' } },
  { id: 'tracker', group: 'legal',
    de: { term: 'Tracker', match: ['Tracker', 'Tracking'], short: 'Ein Stück Code, das aufzeichnet, was Besucher:innen auf deiner Website tun – oft für fremde Firmen.' },
    en: { term: 'Tracker', match: ['tracker', 'trackers', 'tracking'], short: 'A piece of code that records what visitors do on your website – often for other companies.' } },
  { id: 'embed', group: 'legal',
    de: { term: 'Eingebettete Inhalte', match: ['eingebettet', 'eingebettete', 'eingebetteten', 'Einbettung'], short: 'Fremde Inhalte auf deiner Seite, etwa ein YouTube-Video oder eine Google-Karte. Sie laden Daten vom fremden Anbieter.' },
    en: { term: 'Embedded content', match: ['embed', 'embeds', 'embedded'], short: 'Someone else’s content on your page, such as a YouTube video or a Google map. It loads data from that provider.' } },
  { id: 'google-fonts', group: 'legal',
    de: { term: 'Google Fonts', match: ['Google Fonts'], short: 'Schriftarten von Google. Werden sie direkt von Google geladen, geht die IP-Adresse deiner Besucher:innen an Google.' },
    en: { term: 'Google Fonts', match: ['Google Fonts'], short: 'Typefaces from Google. Loaded straight from Google, they send your visitors’ IP address to Google.' } },
  { id: 'erecht24', group: 'legal',
    de: { term: 'eRecht24', match: ['eRecht24'], short: 'Ein deutscher Anbieter mit Generatoren für Impressum und Datenschutzerklärung – kostenlos oder als Premium-Mitgliedschaft.' },
    en: { term: 'eRecht24', match: ['eRecht24'], short: 'A German provider with generators for the Impressum and privacy policy – free or as a Premium membership.' } },
  { id: 'abmahnung', group: 'legal',
    de: { term: 'Abmahnung', match: ['Abmahnung', 'Abmahnungen'], short: 'Ein Schreiben (oft von einer Kanzlei), das einen Rechtsverstoß rügt und meist Geld fordert.' },
    en: { term: 'Abmahnung (warning letter)', match: ['warning letter', 'warning letters', 'Abmahnung'], short: 'A letter, often from a law firm, that points out a legal violation and usually demands money.' } },
  { id: 'abmahnschutz', group: 'legal',
    de: { term: 'Abmahnschutz', match: ['Abmahnschutz'], short: 'Eine Zusage von eRecht24, bei Abmahnungen wegen ihrer Texte zu helfen. Sie gilt nur, wenn du die Texte unverändert übernimmst.' },
    en: { term: 'Abmahnschutz (warning-letter cover)', match: ['Abmahnschutz'], short: 'eRecht24’s promise to help if you get a warning letter over their texts. It only applies if you use the texts unchanged.' } },

  /* ---------- Google & ads ---------- */
  { id: 'seo', group: 'google',
    de: { term: 'SEO', match: ['SEO'], short: 'Suchmaschinenoptimierung: alles, damit Google deine Website versteht und bei passenden Suchen zeigt – ohne zu bezahlen.' },
    en: { term: 'SEO', match: ['SEO'], short: 'Search engine optimization: everything that helps Google understand your site and show it for the right searches – without paying.' } },
  { id: 'sea', group: 'google',
    de: { term: 'SEA', match: ['SEA'], short: 'Suchmaschinenwerbung: bezahlte Anzeigen über den Suchergebnissen, bei Google über Google Ads.' },
    en: { term: 'SEA', match: ['SEA'], short: 'Search engine advertising: paid ads above the search results, on Google through Google Ads.' } },
  { id: 'search-console', group: 'google',
    de: { term: 'Google Search Console', match: ['Google Search Console', 'Search Console'], short: 'Ein kostenloses Google-Werkzeug, das dir zeigt, ob und wie deine Website in der Suche auftaucht.' },
    en: { term: 'Google Search Console', match: ['Google Search Console', 'Search Console'], short: 'A free Google tool that shows whether and how your website appears in search.' } },
  { id: 'index', group: 'google',
    de: { term: 'Index (indexiert)', match: ['Index', 'indexiert', 'Indexierung'], short: 'Googles Verzeichnis aller bekannten Seiten. Nur was im Index steht, kann in den Suchergebnissen erscheinen.' },
    en: { term: 'Index (indexed)', match: ['index', 'indexed', 'indexing'], short: 'Google’s directory of every page it knows. Only pages in the index can show up in search results.' } },
  { id: 'sitemap', group: 'google',
    de: { term: 'Sitemap', match: ['Sitemap', 'Sitemaps'], short: 'Eine Liste aller Seiten deiner Website, die du Google gibst, damit es keine übersieht.' },
    en: { term: 'Sitemap', match: ['sitemap', 'sitemaps'], short: 'A list of all your website’s pages that you hand to Google so it doesn’t miss any.' } },
  { id: 'robots-txt', group: 'google',
    de: { term: 'robots.txt', match: ['robots.txt'], short: 'Eine kleine Datei, die Suchmaschinen sagt, welche Bereiche deiner Website sie ansehen dürfen.' },
    en: { term: 'robots.txt', match: ['robots.txt'], short: 'A small file that tells search engines which parts of your website they may look at.' } },
  { id: 'page-title', group: 'google',
    de: { term: 'Seitentitel', match: ['Seitentitel'], short: 'Die blaue Überschrift, die Google für deine Seite in den Suchergebnissen zeigt.' },
    en: { term: 'Page title', match: ['page title', 'page titles'], short: 'The blue headline Google shows for your page in the search results.' } },
  { id: 'meta-description', group: 'google',
    de: { term: 'Meta-Beschreibung', match: ['Meta-Beschreibung', 'Meta-Beschreibungen'], short: 'Die zwei Zeilen Text unter dem Seitentitel in den Suchergebnissen.' },
    en: { term: 'Meta description', match: ['meta description', 'meta descriptions'], short: 'The two lines of text below the page title in the search results.' } },
  { id: 'alt-text', group: 'google',
    de: { term: 'Alt-Text', match: ['Alt-Text', 'Alt-Texte'], short: 'Eine kurze Bildbeschreibung im Hintergrund – für Menschen, die Bilder nicht sehen, und für Google.' },
    en: { term: 'Alt text', match: ['alt text', 'alt texts'], short: 'A short hidden description of an image – for people who can’t see images, and for Google.' } },
  { id: 'open-graph', group: 'google',
    de: { term: 'Open Graph', match: ['Open Graph'], short: 'Angaben, die bestimmen, mit welchem Bild und Text dein Link in WhatsApp oder sozialen Netzwerken erscheint.' },
    en: { term: 'Open Graph', match: ['Open Graph'], short: 'Details that decide which image and text your link shows when shared in WhatsApp or on social networks.' } },
  { id: 'business-profile', group: 'google',
    de: { term: 'Google-Unternehmensprofil', match: ['Google-Unternehmensprofil', 'Unternehmensprofil', 'Google Business Profile'], short: 'Dein kostenloser Eintrag bei Google Maps und in der Suche, mit Öffnungszeiten, Adresse und Bewertungen.' },
    en: { term: 'Google Business Profile', match: ['Google Business Profile', 'Business Profile'], short: 'Your free listing on Google Maps and in search, with opening hours, address and reviews.' } },
  { id: 'keyword', group: 'google',
    de: { term: 'Keyword', match: ['Keyword', 'Keywords'], short: 'Ein Wort oder eine Wortgruppe, bei der deine Seite oder Anzeige erscheinen soll, etwa „Maler Köln“.' },
    en: { term: 'Keyword', match: ['keyword', 'keywords'], short: 'A word or phrase your page or ad should appear for, such as “painter Cologne”.' } },
  { id: 'search-term', group: 'google',
    de: { term: 'Suchbegriff', match: ['Suchbegriff', 'Suchbegriffe', 'Suchbegriffen'], short: 'Das, was jemand tatsächlich bei Google eingetippt hat. Daran siehst du, ob deine Keywords passen.' },
    en: { term: 'Search term', match: ['search term', 'search terms'], short: 'What someone actually typed into Google. It shows you whether your keywords fit.' } },
  { id: 'negative-keyword', group: 'google',
    de: { term: 'Ausschließendes Keyword', match: ['ausschließende Keywords', 'ausschließendes Keyword', 'negative Keyword', 'negative Keywords'], short: 'Ein Wort, bei dem deine Anzeige ausdrücklich nicht erscheinen soll, etwa „kostenlos“ oder „Job“.' },
    en: { term: 'Negative keyword', match: ['negative keyword', 'negative keywords'], short: 'A word your ad should explicitly not appear for, such as “free” or “job”.' } },
  { id: 'google-ads', group: 'google',
    de: { term: 'Google Ads', match: ['Google Ads', 'Google-Ads'], short: 'Googles Werbeplattform. Du bezahlst, wenn jemand auf deine Anzeige klickt.' },
    en: { term: 'Google Ads', match: ['Google Ads'], short: 'Google’s advertising platform. You pay when someone clicks your ad.' } },
  { id: 'campaign', group: 'google',
    de: { term: 'Kampagne', match: ['Kampagne', 'Kampagnen'], short: 'Ein Werbepaket in Google Ads mit eigenem Budget, Ziel und Gebiet.' },
    en: { term: 'Campaign', match: ['campaign', 'campaigns'], short: 'An ad package in Google Ads with its own budget, goal and area.' } },
  { id: 'ad-group', group: 'google',
    de: { term: 'Anzeigengruppe', match: ['Anzeigengruppe', 'Anzeigengruppen'], short: 'Ein Fach innerhalb einer Kampagne: passende Keywords und die Anzeigen dazu.' },
    en: { term: 'Ad group', match: ['ad group', 'ad groups'], short: 'A compartment inside a campaign: matching keywords and the ads for them.' } },
  { id: 'daily-budget', group: 'google',
    de: { term: 'Tagesbudget', match: ['Tagesbudget'], short: 'Wie viel eine Kampagne im Durchschnitt pro Tag ausgeben darf. An einzelnen Tagen kann es etwas mehr sein.' },
    en: { term: 'Daily budget', match: ['daily budget', 'daily budgets'], short: 'How much a campaign may spend per day on average. Single days can run a little higher.' } },
  { id: 'bid', group: 'google',
    de: { term: 'Gebot', match: ['Gebot', 'Gebote', 'Geboten'], short: 'Wie viel du höchstens für einen Klick auf deine Anzeige zahlen willst.' },
    en: { term: 'Bid', match: ['bid', 'bids', 'bidding'], short: 'The most you’re willing to pay for one click on your ad.' } },
  { id: 'conversion', group: 'google',
    de: { term: 'Conversion', match: ['Conversion', 'Conversions'], short: 'Wenn jemand auf deiner Website das tut, was du dir wünschst – zum Beispiel eine Anfrage schickt.' },
    en: { term: 'Conversion', match: ['conversion', 'conversions'], short: 'When someone on your website does what you hoped for – sending an inquiry, for example.' } },
  { id: 'lead', group: 'google',
    de: { term: 'Lead (Anfrage)', match: ['Lead', 'Leads'], short: 'Eine echte Anfrage von möglichen Kund:innen – das Ziel aller Anleitungen hier.' },
    en: { term: 'Lead (inquiry)', match: ['Lead', 'Leads'], short: 'A real inquiry from a potential customer – the goal of every guide here.' } },
  { id: 'landing-page', group: 'google',
    de: { term: 'Zielseite', match: ['Zielseite', 'Zielseiten', 'Landingpage'], short: 'Die Seite deiner Website, auf der man nach dem Klick auf eine Anzeige landet.' },
    en: { term: 'Landing page', match: ['landing page', 'landing pages'], short: 'The page of your website people land on after clicking an ad.' } },
  { id: 'google-tag', group: 'google',
    de: { term: 'Google-Tag', match: ['Google-Tag', 'Google Tag'], short: 'Ein Code-Schnipsel von Google, das Besuche und Klicks auf deiner Website an Google meldet. In der EU braucht es dafür eine Einwilligung.' },
    en: { term: 'Google tag', match: ['Google tag', 'Google Tag'], short: 'A snippet of Google code that reports visits and clicks on your website to Google. In the EU it needs consent.' } },

  /* ---------- Workflows & automation ---------- */
  { id: 'workflow', group: 'flows',
    de: { term: 'Workflow (Arbeitsablauf)', match: ['Workflow', 'Workflows', 'Arbeitsablauf', 'Arbeitsabläufe'], short: 'Eine feste Abfolge von Schritten, mit der eine Aufgabe jedes Mal gleich erledigt wird.' },
    en: { term: 'Workflow', match: ['workflow', 'workflows'], short: 'A fixed sequence of steps that gets a task done the same way every time.' } },
  { id: 'automation', group: 'flows',
    de: { term: 'Automatisierung', match: ['Automatisierung', 'Automatisierungen'], short: 'Ein Workflow, den ein Programm ohne dein Zutun erledigt – etwa eine Anfrage direkt in deinen Kalender eintragen.' },
    en: { term: 'Automation', match: ['automation', 'automations'], short: 'A workflow a program carries out without you – putting an inquiry straight into your calendar, for example.' } },
  { id: 'webhook', group: 'flows',
    de: { term: 'Webhook', match: ['Webhook', 'Webhooks'], short: 'Eine automatische Nachricht von einem Programm an ein anderes, sobald etwas passiert – etwa „neue Buchung“.' },
    en: { term: 'Webhook', match: ['webhook', 'webhooks'], short: 'An automatic message one program sends another the moment something happens – “new booking”, for example.' } },
  { id: 'test-environment', group: 'flows',
    de: { term: 'Testumgebung', match: ['Testumgebung', 'Testumgebungen'], short: 'Eine abgetrennte Kopie zum Ausprobieren mit erfundenen Daten. Was hier schiefgeht, trifft keine echten Kund:innen.' },
    en: { term: 'Test environment', match: ['test environment', 'test environments'], short: 'A separate copy for trying things out with made-up data. Whatever breaks there doesn’t reach real customers.' } },
  { id: 'destination-system', group: 'flows',
    de: { term: 'Zielsystem', match: ['Zielsystem', 'Zielsysteme'], short: 'Das Programm, in dem eine Anfrage am Ende landen soll – dein Kalender, dein CRM oder dein Postfach.' },
    en: { term: 'Destination system', match: ['destination system', 'destination systems'], short: 'The program an inquiry should end up in – your calendar, your CRM or your inbox.' } },
];

export const glossaryHref = (locale: Locale, id: string) => `/${locale}/glossary#${id}`;

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const caseSensitive = (word: string) => word !== word.toLowerCase();

export interface GlossaryMatcher {
  /** Global regex over every match word of this language; group 1 is the word. */
  regex: RegExp;
  /** The entry a matched word links to, or null when the case rule rejects it. */
  resolve: (word: string) => GlossaryEntry | null;
}

/** One combined regex per language. Word boundaries are Unicode-aware, so "Domainname" does not match "Domain". */
export function glossaryMatcher(locale: Locale): GlossaryMatcher {
  const exact = new Map<string, GlossaryEntry>();
  const loose = new Map<string, GlossaryEntry>();
  for (const entry of glossary) {
    for (const word of entry[locale].match) (caseSensitive(word) ? exact : loose).set(caseSensitive(word) ? word : word.toLowerCase(), entry);
  }
  const words = [...exact.keys(), ...loose.keys()].sort((a, b) => b.length - a.length).map(escape);
  // Hyphenated compounds still link their base word: "KI-Agent" → KI, "DNS-Einträge" → DNS.
  const regex = new RegExp(`(?<![\\p{L}\\p{N}_])(${words.join('|')})(?![\\p{L}\\p{N}_])`, 'giu');
  return {
    regex,
    resolve: word => exact.get(word) ?? loose.get(word.toLowerCase()) ?? null,
  };
}

/** Split a text into plain parts and glossary hits. Pure, so the tests and the DOM linker share it. */
export function splitGlossary(text: string, matcher: GlossaryMatcher, skipId?: string): (string | { word: string; entry: GlossaryEntry })[] {
  const out: (string | { word: string; entry: GlossaryEntry })[] = [];
  let last = 0;
  matcher.regex.lastIndex = 0;
  for (const m of text.matchAll(matcher.regex)) {
    const entry = matcher.resolve(m[1]);
    if (!entry || entry.id === skipId) continue;
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push({ word: m[1], entry });
    last = m.index + m[1].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
