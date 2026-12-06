/**
 * The "why" that keeps people going: every part and every step is tied back to one goal – inquiries (leads).
 * Each step answers the same three questions, every time, in plain words:
 * why am I doing this now, what is happening on my computer, how do I stay in control.
 */
import type { SeriesId } from './series';

type L = [string, string];

export interface Quest { goal: L; reward: L }
export interface StepHelp { why: L; computer: L; control: L; done: L }

export const QUESTS: Record<SeriesId, Quest> = {
  basics: { goal: ['Die KI ist dein Werkzeug für alles Weitere. Ohne Werkzeug keine Website – ohne Website keine Anfragen.', 'The AI is your tool for everything that follows. No tool, no website – no website, no inquiries.'],
    reward: ['Dein Werkzeug ist bereit.', 'Your tool is ready.'] },
  website: { goal: ['Ohne eigene Website können Kund:innen dich nicht prüfen und nicht anfragen.', 'Without your own website, customers can’t check you out or get in touch.'],
    reward: ['Kund:innen können dich finden und dir schreiben.', 'Customers can find you and write to you.'] },
  legal: { goal: ['Bevor du Besucher holst, muss deine Website rechtlich stehen – sonst riskierst du Abmahnungen statt Anfragen.', 'Before you bring in visitors, your website has to be legally sound – otherwise you risk warning letters instead of inquiries.'],
    reward: ['Du kannst ruhigen Gewissens Besucher holen.', 'You can bring in visitors with peace of mind.'] },
  seo: { goal: ['Die meisten Kund:innen suchen bei Google. Hier sorgst du dafür, dass sie dich finden.', 'Most customers search on Google. Here you make sure they find you.'],
    reward: ['Google kennt dich – kostenlose Besucher.', 'Google knows you – free visitors.'] },
  ads: { goal: ['Anzeigen bringen sofort Besucher – gegen Geld. Optional, wenn du schneller Anfragen willst.', 'Ads bring visitors right away – for money. Optional, if you want inquiries faster.'],
    reward: ['Anfragen auf Knopfdruck – mit deinem Budget.', 'Inquiries on demand – with your budget.'] },
};

const START: StepHelp = {
  why: ['Damit jeder Text in dieser Anleitung genau zu deinem Computer passt.', 'So every text in this guide fits your computer exactly.'],
  computer: ['Noch gar nichts. Du klickst nur Antworten an.', 'Nothing yet. You’re only clicking answers.'],
  control: ['Du kannst jede Antwort später ändern. Gespeichert wird nur in diesem Browser.', 'You can change any answer later. It’s only saved in this browser.'],
  done: ['Die Anleitung passt jetzt zu dir.', 'The guide now fits you.'],
};

const AGENT: StepHelp = {
  why: ['Deine KI macht gleich die Arbeit. Dafür muss sie auf deinem Computer laufen.', 'Your AI is about to do the work. For that it has to run on your computer.'],
  computer: ['Ein schwarzes oder weißes Textfenster (das Terminal) öffnet sich. Darin läuft deine KI – sie kann nur das, was du erlaubst.', 'A black or white text window (the terminal) opens. Your AI runs in it – and can only do what you allow.'],
  control: ['Esc-Taste drücken: Die KI hält sofort an. Fenster schließen: alles stoppt, nichts geht verloren.', 'Press the Esc key: the AI stops right away. Close the window: everything stops, nothing is lost.'],
  done: ['Deine KI läuft und hört auf dich.', 'Your AI is running and listens to you.'],
};

const STOP: L = ['Schreib jederzeit „Stopp, erklär mir das“. Esc-Taste: Die KI hält sofort an.', 'Type “Stop, explain that to me” any time. Esc key: the AI stops right away.'];

export const STEP_HELP: Record<SeriesId, Record<string, StepHelp>> = {
  basics: {
    start: START,
    app: { why: ['Mit der App übst du gefahrlos – das ist die Grundlage für alles, was später Anfragen bringt.', 'With the app you practise safely – the basis for everything that later brings inquiries.'],
      computer: ['Du installierst ein ganz normales Programm, wie jedes andere auch.', 'You install a normal program, like any other.'],
      control: ['Du kannst die App jederzeit wieder löschen. In den Einstellungen schaltest du ab, dass deine Chats zum Training genutzt werden.', 'You can delete the app any time. In the settings you switch off that your chats are used for training.'],
      done: ['Deine KI-App ist eingerichtet.', 'Your AI app is set up.'] },
    ask: { why: ['Wer gut fragt, bekommt gute Texte – auch für deine Website und deine Kund:innen.', 'Ask well and you get good texts – for your website and your customers too.'],
      computer: ['Nichts. Du schreibst nur mit der KI.', 'Nothing. You’re only chatting with the AI.'],
      control: ['Gefällt dir eine Antwort nicht: „Nochmal, kürzer“ oder „Frag mich erst“. Du entscheidest, was du verwendest.', 'Don’t like an answer: “Again, shorter” or “Ask me first”. You decide what you use.'],
      done: ['Du kannst fragen wie ein Profi.', 'You can ask like a pro.'] },
    files: { why: ['Fotos, Preislisten, Briefe – daraus macht die KI später deine Website.', 'Photos, price lists, letters – that’s what the AI later turns into your website.'],
      computer: ['Du schickst der KI eine Datei. Auf deinem Computer ändert sich nichts.', 'You send the AI a file. Nothing changes on your computer.'],
      control: ['Schick nur, was du auch einer fremden Person zeigen würdest. Die Originaldatei bleibt unverändert bei dir.', 'Only send what you’d show a stranger. The original file stays unchanged with you.'],
      done: ['Du kannst mit eigenen Dateien arbeiten.', 'You can work with your own files.'] },
    agent: { ...AGENT, why: ['Ab jetzt baut die KI für dich – die Website, die später Anfragen bringt.', 'From now on the AI builds for you – the website that later brings inquiries.'], done: ['Deine KI arbeitet auf deinem Computer.', 'Your AI works on your computer.'] },
  },
  website: {
    start: START, agent: AGENT,
    accounts: { why: ['Hier wird deine Website gespeichert und ins Internet gestellt – auf deinen Namen.', 'This is where your website is stored and put online – in your name.'],
      computer: ['Die KI installiert ein paar kostenlose Werkzeuge und öffnet Anmeldeseiten im Browser.', 'The AI installs a few free tools and opens sign-up pages in your browser.'],
      control: ['Passwörter und Codes tippst nur du – im Browser, nie im Chat. Jedes Konto läuft auf deinen Namen.', 'Only you type passwords and codes – in the browser, never in the chat. Every account is in your name.'],
      done: ['Deine Konten sind eingerichtet.', 'Your accounts are set up.'] },
    build: { why: ['Jetzt entsteht das, was Kund:innen sehen: dein Angebot und wie man dich erreicht.', 'Now the thing customers see is made: your offer and how to reach you.'],
      computer: ['Die KI legt in einem Ordner auf deinem Computer die Seiten deiner Website an. Noch ist nichts online.', 'The AI creates your website’s pages in a folder on your computer. Nothing is online yet.'],
      control: ['Die KI fragt dich zuerst aus und wartet auf dein OK. Jede Version wird gespeichert – „Mach das rückgängig“ geht immer.', 'The AI interviews you first and waits for your OK. Every version is saved – “undo that” always works.'],
      done: ['Deine Website ist gebaut.', 'Your website is built.'] },
    preview: { why: ['Prüf, ob alles stimmt, bevor Kund:innen es sehen.', 'Check everything is right before customers see it.'],
      computer: ['Deine Website öffnet sich im Browser – aber nur auf deinem Computer. Niemand sonst sieht sie.', 'Your website opens in your browser – but only on your computer. Nobody else sees it.'],
      control: ['Sag in normalen Worten, was anders sein soll. Neu laden – fertig.', 'Say in plain words what should be different. Reload – done.'],
      done: ['Deine Website sieht aus, wie du willst.', 'Your website looks how you want.'] },
    launch: { why: ['Erst wenn sie online ist, können Anfragen kommen.', 'Only once it’s online can inquiries come in.'],
      computer: ['Die KI lädt deine Website hoch und schreibt dein Handbuch. Du bekommst eine echte Adresse.', 'The AI uploads your website and writes your handbook. You get a real address.'],
      control: ['Die KI fragt: „Soll die Website jetzt öffentlich werden?“ Ohne dein Ja passiert nichts.', 'The AI asks: “Should the website go public now?” Nothing happens without your yes.'],
      done: ['Deine Website ist online.', 'Your website is online.'] },
  },
  legal: {
    start: START, agent: AGENT,
    audit: { why: ['Die KI findet, was rechtlich Ärger machen könnte – bevor ein Besucher es findet.', 'The AI finds what could cause legal trouble – before a visitor does.'],
      computer: ['Die KI liest deine Website nur. Sie ändert nichts.', 'The AI only reads your website. It changes nothing.'],
      control: ['Du bekommst eine einfache Liste. Du entscheidest, was geändert wird.', 'You get a simple list. You decide what gets changed.'],
      done: ['Du weißt, was zu tun ist.', 'You know what needs doing.'] },
    texts: { why: ['Mit Impressum und Datenschutz darfst du Besucher holen – die Grundlage für Anfragen.', 'With an Impressum and privacy policy you can bring in visitors – the basis for inquiries.'],
      computer: ['Du füllst mit der KI den Generator von eRecht24 aus. Die KI baut die Texte Wort für Wort ein.', 'You fill in eRecht24’s generator with the AI. The AI adds the texts word for word.'],
      control: ['Deine Angaben kommen nur von dir. Online geht es erst nach deinem OK.', 'Your details only come from you. It goes online only after your OK.'],
      done: ['Deine Rechtstexte sind online.', 'Your legal texts are online.'] },
    keep: { why: ['Gesetze ändern sich. Aktuelle Texte schützen deine Anfragen vor Ärger.', 'Laws change. Up-to-date texts keep your inquiries out of trouble.'],
      computer: ['Nichts, bis du den Update-Prompt nutzt.', 'Nothing until you use the update prompt.'],
      control: ['Einmal im Jahr oder bei Änderungen – du bestimmst, wann.', 'Once a year or when things change – you decide when.'],
      done: ['Deine Texte bleiben aktuell.', 'Your texts stay current.'] },
  },
  seo: {
    start: START, agent: AGENT,
    console: { why: ['Hier sagst du Google: „Mich gibt es.“ Erst dann können Suchende dich finden.', 'Here you tell Google: “I exist.” Only then can searchers find you.'],
      computer: ['Die KI öffnet die Google Search Console im Browser und trägt einen Bestätigungs-Code ein.', 'The AI opens Google Search Console in your browser and adds a confirmation code.'],
      control: ['Du meldest dich selbst bei Google an. Die KI zeigt dir vorher, was sie einträgt.', 'You sign in to Google yourself. The AI shows you what it adds first.'],
      done: ['Google kennt deine Website.', 'Google knows your website.'] },
    seo: { why: ['Bessere Titel und Texte heißt: mehr Menschen klicken auf dich statt auf die Konkurrenz.', 'Better titles and texts mean more people click on you instead of the competition.'],
      computer: ['Die KI prüft jede Seite und schlägt Verbesserungen vor.', 'The AI checks every page and suggests improvements.'],
      control: ['Nur was du mit OK bestätigst, wird geändert – und lässt sich rückgängig machen.', 'Only what you OK gets changed – and it can be undone.'],
      done: ['Deine Website ist fit für Google.', 'Your website is ready for Google.'] },
    keep: { why: ['Ein kurzer Blick im Monat zeigt, ob Google dich zeigt – und wofür.', 'A quick look each month shows whether Google shows you – and for what.'],
      computer: ['Nichts, bis du den Monats-Check startest.', 'Nothing until you start the monthly check.'],
      control: ['10 Minuten, einmal im Monat. Du entscheidest, ob du etwas änderst.', '10 minutes, once a month. You decide whether to change anything.'],
      done: ['Du bleibst sichtbar.', 'You stay visible.'] },
  },
  ads: {
    start: START, agent: AGENT,
    plan: { why: ['Ein klarer Plan verhindert, dass Geld für Klicks ohne Anfragen draufgeht.', 'A clear plan stops money going on clicks without inquiries.'],
      computer: ['Die KI fragt dich aus und schreibt einen Plan. In Google Ads passiert noch nichts – es kostet nichts.', 'The AI interviews you and writes a plan. Nothing happens in Google Ads yet – it costs nothing.'],
      control: ['Du legst das Budget fest. Ohne dein OK zum Plan geht es nicht weiter.', 'You set the budget. Without your OK on the plan, nothing goes further.'],
      done: ['Dein Plan steht.', 'Your plan is ready.'] },
    launch: { why: ['Hier wird aus dem Plan eine Kampagne, die Anfragen bringen soll.', 'Here the plan becomes a campaign meant to bring inquiries.'],
      computer: ['Die KI richtet die Kampagne in Google Ads ein und speichert sie pausiert. Noch kostet nichts.', 'The AI sets up the campaign in Google Ads and saves it paused. Nothing costs money yet.'],
      control: ['Zahlungsdaten gibst nur du ein. Einschalten tust nur du – mit einem Klick, und genauso pausierst du.', 'Only you enter payment details. Only you switch it on – with one click, and you pause it the same way.'],
      done: ['Deine Kampagne ist bereit.', 'Your campaign is ready.'] },
    measure: { why: ['Nur wer zählt, weiß, ob die Anzeigen Anfragen bringen – oder nur Geld kosten.', 'Only by counting do you know whether ads bring inquiries – or just cost money.'],
      computer: ['Die KI liest deine Zahlen in Google Ads und zählt deine Anfragen.', 'The AI reads your numbers in Google Ads and counts your inquiries.'],
      control: ['Jede Woche ein kurzer Check. Bringt es nichts: pausieren. Das kostet ab dann nichts mehr.', 'A short check each week. If it brings nothing: pause. From then on it costs nothing.'],
      done: ['Du weißt, was dir eine Anfrage kostet.', 'You know what an inquiry costs you.'] },
  },
};

export { STOP };
