/**
 * Guide 1 of the series: AI crash course. Starting point: someone who can copy phone photos to a USB stick.
 * End point: the chat app installed and used well, own files handled, and the AI running in the terminal –
 * so every later guide starts with "everything ready".
 *
 * Facts (read 2026-12-06): claude.com/download (Mac, Windows; apps on all plans incl. Free);
 * chatgpt.com/download; training opt-out: Claude privacy settings, ChatGPT Settings → Data controls →
 * "Improve the model for everyone". Anthropic's beginner tips: start simple, be specific, iterate, explore.
 */
import { FOLDER, startCommand, t } from './guide';
import type { Agent, Locale, Os } from './types';

export type BasicsStepId = 'start' | 'app' | 'ask' | 'files' | 'agent';
export const basicsSteps: BasicsStepId[] = ['start', 'app', 'ask', 'files', 'agent'];

export interface BasicsSituation { os: Os | null; agent: Agent | null }
export interface BasicsAnswered { os: Os; agent: Agent }
export interface SavedBasicsGuide { version: 1; situation: BasicsSituation; step: BasicsStepId; done: BasicsStepId[]; checks: string[] }

export const BASICS_STORAGE_KEY = 'diy-with-ai:basics-guide';

export function basicsStepMeta(locale: Locale, id: BasicsStepId) {
  const m: Record<BasicsStepId, [string, string, string, string]> = {
    start: ['Wo stehst du?', 'Start', 'Where are you starting from?', 'Start'],
    app: ['Lektion 1: App installieren & anmelden', 'App', 'Lesson 1: install the app & sign in', 'App'],
    ask: ['Lektion 2: Fragen wie ein Profi', 'Fragen', 'Lesson 2: ask like a pro', 'Ask'],
    files: ['Lektion 3: Mit eigenen Dateien arbeiten', 'Dateien', 'Lesson 3: work with your own files', 'Files'],
    agent: ['Lektion 4: Die KI, die für dich arbeitet', 'Terminal', 'Lesson 4: the AI that works for you', 'Terminal'],
  };
  const [dt, ds, et, es] = m[id];
  return { title: t(locale, dt, et), short: t(locale, ds, es) };
}

/** The chat app that belongs to the AI the visitor picked (Codex comes with a ChatGPT plan). */
export const appName = (agent: Agent) => (agent === 'claude' ? 'Claude' : 'ChatGPT');
export const appLinks = {
  claude: { download: 'https://claude.com/download', pricing: 'https://claude.com/pricing', privacy: 'https://www.anthropic.com/privacy', tips: 'https://support.claude.com/en/articles/8114491-get-started-with-claude' },
  codex: { download: 'https://chatgpt.com/download', pricing: 'https://chatgpt.com/pricing', privacy: 'https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance', tips: '' },
} as const;

export function privacySteps(locale: Locale, agent: Agent) {
  return agent === 'claude'
    ? t(locale, 'Öffne in der App die Einstellungen (unten links auf deinen Namen klicken → Einstellungen) und dort „Datenschutz“. Schalte aus, dass deine Chats zum Verbessern der Modelle verwendet werden.', 'In the app open the settings (click your name at the bottom left → Settings) and then “Privacy”. Switch off that your chats are used to improve the models.')
    : t(locale, 'Öffne in der App die Einstellungen → „Datenkontrollen“ und schalte „Das Modell für alle verbessern“ aus.', 'In the app open Settings → “Data controls” and switch off “Improve the model for everyone”.');
}

/* ---------- practice prompts (pasted into the chat app) ---------- */

export function weakPrompt(locale: Locale) {
  return t(locale, 'Schreib eine E-Mail an einen Kunden.', 'Write an email to a customer.');
}

export function strongPrompt(locale: Locale) {
  return t(locale,
    'Ich habe einen kleinen Malerbetrieb. Ein Kunde, Herr Weber, hat gefragt, wann wir sein Wohnzimmer streichen können. Schreib ihm eine kurze, freundliche E-Mail (höchstens 5 Sätze, „Sie“-Form): Wir können am Dienstag in zwei Wochen ab 8 Uhr, es dauert etwa einen Tag, er soll bitte die Möbel in die Mitte rücken. Schließ mit der Bitte um kurze Bestätigung.',
    'I run a small painting business. A customer, Mr Weber, asked when we can paint his living room. Write him a short, friendly email (at most 5 sentences): we can come on Tuesday in two weeks from 8 am, it takes about a day, and please move the furniture to the middle of the room. End by asking him to briefly confirm.');
}

export function interviewPrompt(locale: Locale) {
  return t(locale,
    'Ich möchte einen kurzen Text „Über uns“ für mein Business schreiben. Stell mir zuerst 5 Fragen – immer nur eine auf einmal, und warte auf meine Antwort. Schreib den Text erst danach: höchstens 80 Wörter, warm und einfach, nur mit Fakten, die ich dir genannt habe.',
    'I want to write a short “About us” text for my business. First ask me 5 questions – one at a time, and wait for my answer. Only then write the text: at most 80 words, warm and simple, only with facts I gave you.');
}

export function improvePrompt(locale: Locale) {
  return t(locale, 'Mach ihn kürzer und persönlicher. Ändere keine Fakten.', 'Make it shorter and more personal. Don’t change any facts.');
}

export function checkPrompt(locale: Locale) {
  return t(locale,
    'Lies deinen Text noch einmal kritisch: Was davon habe ich dir NICHT gesagt, sondern hast du ergänzt oder vermutet? Liste es auf, damit ich es prüfen kann.',
    'Read your text again critically: what in it did I NOT tell you, but you added or guessed? List it so I can check it.');
}

export function photoPrompt(locale: Locale) {
  return t(locale,
    'Auf dem Foto ist ein handschriftlicher Zettel. Schreib ihn sauber ab, als Liste. Wo du ein Wort nicht sicher lesen kannst, schreib [?] dahinter statt zu raten.',
    'The photo shows a handwritten note. Type it out neatly as a list. Where you can’t read a word for sure, write [?] after it instead of guessing.');
}

export function letterPrompt(locale: Locale) {
  return t(locale,
    'Erklär mir diesen Brief in einfachen Worten: Wer schreibt mir, was wollen die, was muss ich tun – und bis wann? Nenne Fristen und Beträge genau so, wie sie im Brief stehen, mit der Stelle, wo sie stehen. Wenn es um Recht, Geld oder Behörden geht, sag mir, ob ich besser eine Fachperson frage.',
    'Explain this letter to me in simple words: who is writing to me, what do they want, what do I have to do – and by when? Give deadlines and amounts exactly as written in the letter, with where they are. If it’s about law, money or authorities, tell me whether I should rather ask an expert.');
}

export function documentPrompt(locale: Locale) {
  return t(locale,
    'Mach mir aus unserem Gespräch eine Checkliste zum Ausdrucken: eine Seite, große Schrift, Kästchen zum Abhaken. Gib sie mir als Datei zum Herunterladen.',
    'Turn our conversation into a checklist I can print: one page, large text, boxes to tick. Give it to me as a file to download.');
}

/** Lesson 4 – the first job for the AI in the terminal: something small and visible on the computer. */
export function firstJobPrompt(locale: Locale, os: Os) {
  return t(locale,
    `Das ist meine erste Aufgabe für dich, ich bin Anfänger:in. Leg in diesem Ordner eine Datei „ERSTE-SCHRITTE.md“ an mit: einer kurzen Liste, was du auf meinem Computer für mich tun kannst und was nicht; wie ich dich wieder starte (Start-Befehl); und drei Regeln für mich (Passwörter nie an dich, erst lesen dann erlauben, bei Unsicherheit nachfragen). Öffne danach den Ordner im ${os === 'mac' ? 'Finder' : 'Explorer'}, damit ich die Datei sehe, und erklär mir in zwei Sätzen, was du gerade gemacht hast.`,
    `This is my first task for you; I’m a beginner. In this folder create a file “FIRST-STEPS.md” with: a short list of what you can and can’t do on my computer for me; how I start you again (start command); and three rules for me (never give you passwords, read first then allow, ask when unsure). Then open the folder in ${os === 'mac' ? 'Finder' : 'File Explorer'} so I can see the file, and explain in two sentences what you just did.`);
}

/* ---------- self-checks (ticked on the page, saved in the browser) ---------- */

export function basicsChecks(locale: Locale, step: BasicsStepId, s: BasicsAnswered): { id: string; text: string }[] {
  const app = appName(s.agent);
  const c: Record<BasicsStepId, [string, string, string][]> = {
    start: [],
    app: [
      ['app-open', `Die ${app}-App öffnet sich auf meinem Computer.`, `The ${app} app opens on my computer.`],
      ['app-login', 'Ich bin angemeldet und sehe ein Eingabefeld.', 'I’m signed in and see an input box.'],
      ['app-hello', 'Ich habe „Hallo, was kannst du?“ geschrieben und eine Antwort bekommen.', 'I wrote “Hello, what can you do?” and got an answer.'],
      ['app-privacy', 'Ich habe die Datenschutz-Einstellung angeschaut.', 'I’ve looked at the privacy setting.'],
    ],
    ask: [
      ['ask-compare', 'Ich habe die schwache und die starke Anfrage verglichen.', 'I compared the weak and the strong request.'],
      ['ask-interview', 'Die KI hat mir Fragen gestellt, bevor sie geschrieben hat.', 'The AI asked me questions before writing.'],
      ['ask-improve', 'Ich habe ein Ergebnis mit einem zweiten Satz verbessert.', 'I improved a result with a follow-up sentence.'],
      ['ask-check', 'Ich habe die KI gefragt, was sie ergänzt oder vermutet hat.', 'I asked the AI what it added or guessed.'],
    ],
    files: [
      ['files-photo', 'Ich habe ein Foto hochgeladen und den Text sauber zurückbekommen.', 'I uploaded a photo and got the text back neatly.'],
      ['files-letter', 'Ich habe mir einen Brief erklären lassen und Fristen im Original geprüft.', 'I had a letter explained and checked the deadlines in the original.'],
      ['files-download', 'Ich habe eine Datei von der KI heruntergeladen und in meinem Ordner wiedergefunden.', 'I downloaded a file from the AI and found it again in my folder.'],
    ],
    agent: [
      ['agent-runs', `${s.agent === 'claude' ? 'Claude Code' : 'Codex'} läuft in meinem ${s.os === 'mac' ? 'Terminal' : 'PowerShell'}-Fenster.`, `${s.agent === 'claude' ? 'Claude Code' : 'Codex'} runs in my ${s.os === 'mac' ? 'Terminal' : 'PowerShell'} window.`],
      ['agent-browser', 'Der Browser-Test hat „Example Domain“ gezeigt.', 'The browser test showed “Example Domain”.'],
      ['agent-file', 'Die KI hat eine Datei angelegt und ich habe sie im Ordner gesehen.', 'The AI created a file and I saw it in the folder.'],
      ['agent-restart', 'Ich weiß, wie ich die KI wieder starte (Start-Befehl).', 'I know how to start the AI again (start command).'],
    ],
  };
  return c[step].map(([id, de, en]) => ({ id, text: t(locale, de, en) }));
}

/* ---------- saved progress ---------- */

export const initialBasicsGuide = (): SavedBasicsGuide => ({ version: 1, situation: { os: null, agent: null }, step: 'start', done: [], checks: [] });
export const isBasicsAnswered = (s: BasicsSituation): s is BasicsAnswered => s.os !== null && s.agent !== null;

export function parseSavedBasics(raw: unknown): SavedBasicsGuide {
  const base = initialBasicsGuide();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Record<string, unknown>;
  if (r.version !== 1) return base;
  const sit = (r.situation && typeof r.situation === 'object' ? r.situation : {}) as Record<string, unknown>;
  const situation: BasicsSituation = {
    os: sit.os === 'mac' || sit.os === 'windows' ? sit.os : null,
    agent: sit.agent === 'claude' || sit.agent === 'codex' ? sit.agent : null,
  };
  const ok = isBasicsAnswered(situation);
  const done = ok && Array.isArray(r.done) ? basicsSteps.filter(id => (r.done as unknown[]).includes(id)) : [];
  const checks = Array.isArray(r.checks) ? (r.checks as unknown[]).filter((x): x is string => typeof x === 'string' && /^[a-z-]{3,30}$/.test(x)) : [];
  let step = typeof r.step === 'string' && (basicsSteps as string[]).includes(r.step) ? (r.step as BasicsStepId) : 'start';
  if (step !== 'start' && !ok) step = 'start';
  return { version: 1, situation, step, done, checks };
}

/** The crash course prepares the website folder, so guide 2 starts exactly where this one ends. */
export const basicsStartCommand = (s: BasicsAnswered) => startCommand(s.os, s.agent, false, FOLDER);
