/*
 * Animated "watch how it's done" illustrations for every step where the visitor has to act themselves.
 * Pure data: each demo is a list of frames (a full snapshot of a simulated screen + one plain caption).
 * components/StepDemo.tsx draws and plays them. Everything is per OS, per AI and per language, so a Mac
 * user never sees "Ctrl" and a Windows user never sees "⌘".
 *
 * Simulated screens are simplified on purpose. Where the real wording can differ (menus inside the AI,
 * version numbers) the caption says so, so nobody gets stuck because a screen looks slightly different.
 */

import { FOLDER, agentName, installCommand, quitCommand, startCommand, t, versionCommand } from './guide';
import type { Agent, Domain, Locale, Os } from './types';

export interface DemoCtx { locale: Locale; os: Os; agent: Agent }

/* ---------- screen model (all positions in % of the stage or of a window) ---------- */

export interface Pt { x: number; y: number }
export interface Rect { x: number; y: number; w: number; h: number }
export type LineKind = 'cmd' | 'out' | 'ok' | 'err' | 'ai' | 'you' | 'dim' | 'box';
export interface Line { text: string; kind: LineKind }
export interface Menu { title: string; items: string[]; sel: number }

export interface TermWin {
  kind: 'term'; id: string; rect: Rect; title: string; tabs: number;
  mode: 'shell' | 'ai'; lines: Line[]; input: string; menu?: Menu;
}
export type Page =
  | { kind: 'guide'; label: string; text: string; button: string; copied: boolean; link?: string }
  | { kind: 'store'; name: string; button: string }
  | { kind: 'download'; title: string; button: string }
  | { kind: 'example' }
  | { kind: 'site'; name: string; big: boolean; live: boolean; legal?: boolean }
  | { kind: 'action'; title: string; text: string; field?: string; button: string; done?: string };
export interface BrowserWin {
  kind: 'browser'; id: string; rect: Rect; url: string; tab: string; page: Page;
  dialog?: { title: string; ok: string; cancel: string };
  toast?: string; extIcon?: boolean; panel?: { title: string; button: string; done: boolean }; bubble?: string;
}
export interface FileItem { name: string; icon: 'img' | 'folder' | 'app' | 'doc' }
export interface FilesWin { kind: 'files'; id: string; rect: Rect; title: string; files: FileItem[] }
export type Win = TermWin | BrowserWin | FilesWin;
export type Overlay =
  | { kind: 'spotlight'; query: string; result?: string }
  | { kind: 'start'; query: string; result?: string }
  | { kind: 'uac'; app: string };
export interface Cursor { x: number; y: number; click: boolean; carry?: string }
export interface DemoState { os: Os; windows: Win[]; overlay?: Overlay; cursor: Cursor; keys?: string[] }
/** `cont` continues the previous caption (e.g. typing) and doesn't count as a new step; `alt` shows an "or" case. */
export interface Frame { caption: string; state: DemoState; ms: number; cont?: boolean; alt?: boolean }
export interface Demo { title: string; frames: Frame[] }

/** Window positions on the stage. The renderer uses the same numbers, so the cursor always lands on the thing it clicks. */
export const RECT = {
  browser: { x: 2, y: 7, w: 64, h: 79 },
  term: { x: 35, y: 16, w: 62, h: 73 },
  term2: { x: 27, y: 10, w: 62, h: 73 },
  files: { x: 46, y: 9, w: 50, h: 52 },
  files2: { x: 4, y: 38, w: 50, h: 50 },
  dmg: { x: 22, y: 18, w: 56, h: 52 },
} satisfies Record<string, Rect>;

/** Clickable spots inside a window (% of that window) or on the stage. */
export const ANCHOR = {
  browserBody: { x: 18, y: 62 }, copyBtn: { x: 82, y: 46 }, guideLink: { x: 40, y: 33 },
  storeBtn: { x: 80, y: 44 }, dialogOk: { x: 82, y: 47 }, puzzle: { x: 91, y: 14 }, panelBtn: { x: 83, y: 60 },
  downloadBtn: { x: 50, y: 66 }, bubble: { x: 76, y: 34 }, actionField: { x: 50, y: 55 }, actionBtn: { x: 50, y: 73 },
  reload: { x: 12, y: 14 }, rightEdge: { x: 99.5, y: 58 },
  termBody: { x: 52, y: 60 }, close: { x: 96, y: 4 },
  start: { x: 41, y: 96 }, uacYes: { x: 41, y: 70 },
} satisfies Record<string, Pt>;
export const fileAt = (i: number): Pt => ({ x: 20 + i * 26, y: 54 });

export const at = (r: Rect, p: Pt): Pt => ({ x: r.x + (r.w * p.x) / 100, y: r.y + (r.h * p.y) / 100 });

/* ---------- builder ---------- */

class Scene {
  frames: Frame[] = [];
  constructor(public c: DemoCtx, public s: DemoState) {}
  L(de: string, en: string) { return t(this.c.locale, de, en); }
  step(caption: string, change: (s: DemoState) => void = () => {}, opts: { ms?: number; cont?: boolean; alt?: boolean } = {}) {
    const next: DemoState = structuredClone(this.s);
    next.keys = undefined;
    next.cursor = { ...next.cursor, click: false };
    change(next);
    this.s = next;
    this.frames.push({ caption, state: next, ms: opts.ms ?? 2800, cont: opts.cont, alt: opts.alt });
    return this;
  }
}

const find = <T extends Win>(s: DemoState, id: string) => s.windows.find(w => w.id === id) as T | undefined;
const termOf = (s: DemoState, id = 'term') => find<TermWin>(s, id)!;
const browserOf = (s: DemoState) => find<BrowserWin>(s, 'browser')!;
const front = (s: DemoState, id: string) => {
  const i = s.windows.findIndex(w => w.id === id);
  if (i >= 0) s.windows.push(...s.windows.splice(i, 1));
};
const isFront = (s: DemoState, id: string) => s.windows[s.windows.length - 1]?.id === id;
const removeWin = (s: DemoState, id: string) => { s.windows = s.windows.filter(w => w.id !== id); };
const point = (s: DemoState, p: Pt, click = false) => { s.cursor = { ...s.cursor, x: p.x, y: p.y, click }; };
const pointIn = (s: DemoState, id: string, p: Pt, click = false) => { const w = find<Win>(s, id); if (w) point(s, at(w.rect, p), click); };

/* ---------- words that change per OS / AI ---------- */

const termName = (c: DemoCtx) => (c.os === 'mac' ? 'Terminal' : 'PowerShell');
const shellPrompt = (os: Os) => (os === 'mac' ? 'you@Mac ~ %' : 'PS C:\\Users\\you>');
const cmdKey = (c: DemoCtx) => (c.os === 'mac' ? '⌘' : t(c.locale, 'Strg', 'Ctrl'));
const copyBtn = (c: DemoCtx, kind: 'prompt' | 'command') => kind === 'prompt' ? t(c.locale, 'Prompt kopieren', 'Copy prompt') : t(c.locale, 'Kopieren', 'Copy');
const copiedBtn = (c: DemoCtx) => t(c.locale, '✓ Kopiert', '✓ Copied');
const guideUrlOf = (c: DemoCtx) => `diywithai.cekask.in/${c.locale}`;

function aiHeader(c: DemoCtx, folder: string): Line[] {
  return c.agent === 'claude'
    ? [{ text: '✻ Claude Code', kind: 'box' }, { text: `~/${folder}`, kind: 'dim' }]
    : [{ text: '>_ Codex', kind: 'box' }, { text: `~/${folder}`, kind: 'dim' }];
}

function newTerm(c: DemoCtx, id = 'term', mode: TermWin['mode'] = 'shell', folder = FOLDER): TermWin {
  return {
    kind: 'term', id, rect: id === 'term2' ? RECT.term2 : RECT.term, title: c.os === 'mac' ? 'Terminal' : 'Windows PowerShell', tabs: 1,
    mode, lines: mode === 'ai' ? aiHeader(c, folder) : [], input: '',
  };
}

function guideWin(c: DemoCtx, label: string, text: string, kind: 'prompt' | 'command', link?: string): BrowserWin {
  return {
    kind: 'browser', id: 'browser', rect: RECT.browser, url: guideUrlOf(c), tab: 'DIY with AI',
    page: { kind: 'guide', label, text, button: copyBtn(c, kind), copied: false, link },
  };
}

/** Start: this guide open in the browser (in front), optionally a terminal behind it. */
function scene(c: DemoCtx, guide: BrowserWin, termWin?: TermWin) {
  const windows: Win[] = termWin ? [termWin, guide] : [guide];
  return new Scene(c, { os: c.os, windows, cursor: { x: 50, y: 52, click: false } });
}

/* ---------- reusable pieces ---------- */

function openTerminal(sc: Scene, id = 'term') {
  const { c } = sc;
  if (c.os === 'mac') {
    sc.step(sc.L('Drück gleichzeitig ⌘ (Command) und die Leertaste.', 'Press ⌘ (Command) and the space bar at the same time.'),
      s => { s.keys = ['⌘', sc.L('Leertaste', 'Space')]; });
    sc.step(sc.L('In der Mitte erscheint ein Suchfeld. Tippe „Terminal“.', 'A search box appears in the middle. Type “Terminal”.'),
      s => { s.overlay = { kind: 'spotlight', query: 'Ter' }; }, { ms: 900 });
    sc.step(sc.L('In der Mitte erscheint ein Suchfeld. Tippe „Terminal“.', 'A search box appears in the middle. Type “Terminal”.'),
      s => { s.overlay = { kind: 'spotlight', query: 'Terminal', result: 'Terminal' }; }, { cont: true, ms: 2200 });
  } else {
    sc.step(sc.L('Klick unten in der Taskleiste auf das Windows-Symbol (Start) – je nach Windows in der Mitte oder ganz links.', 'Click the Windows symbol (Start) in the taskbar at the bottom – in the middle or far left, depending on your Windows.'),
      s => { point(s, ANCHOR.start); });
    sc.step(sc.L('Das Startmenü öffnet sich. Tippe einfach „PowerShell“.', 'The Start menu opens. Just type “PowerShell”.'),
      s => { point(s, ANCHOR.start, true); s.overlay = { kind: 'start', query: '' }; }, { ms: 1400 });
    sc.step(sc.L('Das Startmenü öffnet sich. Tippe einfach „PowerShell“.', 'The Start menu opens. Just type “PowerShell”.'),
      s => { s.overlay = { kind: 'start', query: 'PowerShell', result: 'Windows PowerShell' }; }, { cont: true, ms: 2200 });
  }
  sc.step(sc.L('Drück Enter.', 'Press Enter.'), s => { s.keys = ['Enter']; }, { ms: 1600 });
  sc.step(c.os === 'mac'
    ? sc.L('Das Terminal-Fenster ist offen. So sieht es aus – hier fügst du gleich alles ein.', 'The Terminal window is open. This is what it looks like – this is where you paste things.')
    : sc.L('Das PowerShell-Fenster ist offen (dunkel oder blau). Hier fügst du gleich alles ein.', 'The PowerShell window is open (dark or blue). This is where you paste things.'),
  s => { s.overlay = undefined; s.windows.push(newTerm(c, id)); });
}

/** Copy a box from this guide page. Brings the browser to the front first if needed. */
function copyFromGuide(sc: Scene, label: string, text: string, kind: 'prompt' | 'command') {
  const { c } = sc;
  if (!isFront(sc.s, 'browser')) {
    sc.step(sc.L('Klick auf das Browserfenster mit dieser Anleitung.', 'Click the browser window with this guide.'),
      s => { pointIn(s, 'browser', ANCHOR.browserBody, true); front(s, 'browser'); }, { ms: 2000 });
  }
  sc.step(sc.L(`Klick beim Kasten „${label}“ auf „${copyBtn(c, kind)}“.`, `In the box “${label}”, click “${copyBtn(c, kind)}”.`),
    s => { const b = browserOf(s); b.page = { kind: 'guide', label, text, button: copyBtn(c, kind), copied: false }; pointIn(s, 'browser', ANCHOR.copyBtn); });
  sc.step(sc.L('Der Knopf zeigt „✓ Kopiert“. Jetzt ist der Text kopiert – du musst nichts markieren.', 'The button shows “✓ Copied”. The text is now copied – you don’t need to select anything.'),
    s => { pointIn(s, 'browser', ANCHOR.copyBtn, true); const p = browserOf(s).page; if (p.kind === 'guide') { p.copied = true; p.button = copiedBtn(c); } });
}

function pasteKeysCaption(c: DemoCtx) {
  return c.os === 'mac'
    ? t(c.locale, 'Füge ein: Drück ⌘ + V.', 'Paste: press ⌘ + V.')
    : t(c.locale, 'Füge ein: Drück Strg + V (oder klick einmal mit der rechten Maustaste).', 'Paste: press Ctrl + V (or click once with the right mouse button).');
}

/** How a pasted text shows up: long prompts are collapsed by the AI, commands show in full. */
function pasteDisplay(c: DemoCtx, text: string, mode: TermWin['mode']) {
  const lineCount = text.split('\n').length;
  if (mode === 'ai' && (lineCount > 2 || text.length > 700)) {
    return { text: c.agent === 'claude' ? `[Pasted text #1 +${lineCount} lines]` : `[Pasted Content ${text.length} chars]`, collapsed: true };
  }
  return { text: text.length > 140 ? `${text.slice(0, 137)}…` : text, collapsed: false };
}

function commit(term: TermWin, os: Os) {
  term.lines.push(term.mode === 'shell' ? { text: `${shellPrompt(os)} ${term.input}`, kind: 'cmd' } : { text: `> ${term.input}`, kind: 'you' });
  term.input = '';
}

/** Click into the terminal, paste, press Enter. */
function pasteIntoTerm(sc: Scene, text: string, id = 'term') {
  const { c } = sc;
  const mode = termOf(sc.s, id).mode;
  const shown = pasteDisplay(c, text, mode);
  sc.step(sc.L(`Klick einmal in das ${termName(c)}-Fenster.`, `Click once inside the ${termName(c)} window.`),
    s => { pointIn(s, id, ANCHOR.termBody, true); front(s, id); }, { ms: 2200 });
  sc.step(pasteKeysCaption(c), s => { s.keys = [cmdKey(c), 'V']; termOf(s, id).input = shown.text; });
  if (shown.collapsed) {
    sc.step(sc.L('Lange Texte zeigt die KI so abgekürzt an. Das ist normal – der ganze Text ist drin.', 'The AI shows long texts shortened like this. That’s normal – the whole text is in there.'), () => {}, { ms: 3400 });
  }
  sc.step(sc.L('Drück Enter.', 'Press Enter.'), s => { s.keys = ['Enter']; commit(termOf(s, id), c.os); }, { ms: 1800 });
}

/** Type something short yourself (e.g. "/model", "done") into the AI. */
function typeIntoAi(sc: Scene, caption: string, text: string, id = 'term') {
  sc.step(caption, s => { front(s, id); pointIn(s, id, ANCHOR.termBody, true); termOf(s, id).input = text.slice(0, Math.ceil(text.length / 2)); }, { ms: 1000 });
  sc.step(caption, s => { termOf(s, id).input = text; }, { cont: true, ms: 1600 });
  sc.step(sc.L('Drück Enter.', 'Press Enter.'), s => { s.keys = ['Enter']; commit(termOf(s, id), sc.c.os); }, { ms: 1600 });
}

function aiSays(sc: Scene, caption: string, lines: string[], opts: { id?: string; ms?: number; kind?: LineKind } = {}) {
  sc.step(caption, s => { const term = termOf(s, opts.id); term.menu = undefined; for (const text of lines) term.lines.push({ text, kind: opts.kind ?? 'ai' }); }, { ms: opts.ms ?? 3400 });
}

function working(sc: Scene, id = 'term') {
  aiSays(sc, sc.L('Die KI arbeitet. Lass das Fenster offen und lies mit, was sie schreibt.', 'The AI is working. Leave the window open and read along with what it writes.'), ['✻ …'], { id, kind: 'dim', ms: 2600 });
}

/** A menu inside the AI: open it, move with the arrow keys, confirm with Enter. */
function pickInMenu(sc: Scene, menu: Menu, target: number, caption: string, done: string, id = 'term') {
  sc.step(caption, s => { termOf(s, id).menu = { ...menu, sel: menu.sel }; }, { ms: 2800 });
  for (let i = menu.sel; i !== target; i += target > menu.sel ? 1 : -1) {
    const next = i + (target > menu.sel ? 1 : -1);
    sc.step(sc.L('Mit den Pfeiltasten ↑ ↓ bewegst du die Auswahl.', 'Move the selection with the arrow keys ↑ ↓.'),
      s => { s.keys = [target > menu.sel ? '↓' : '↑']; termOf(s, id).menu!.sel = next; }, { ms: 1500 });
  }
  sc.step(sc.L('Drück Enter, um zu bestätigen.', 'Press Enter to confirm.'),
    s => { s.keys = ['Enter']; const term = termOf(s, id); term.lines.push({ text: `✓ ${done}`, kind: 'ok' }); term.menu = undefined; }, { ms: 2400 });
}

/* ================================================================== */
/* Step 1: set up the AI                                                */
/* ================================================================== */

export function demoOpenTerminal(c: DemoCtx): Demo {
  const sc = scene(c, guideWin(c, '', '', 'command'));
  openTerminal(sc);
  return { title: t(c.locale, `${termName(c)} öffnen`, `Open ${termName(c)}`), frames: sc.frames };
}

export function demoVersionCheck(c: DemoCtx): Demo {
  const label = t(c.locale, `Prüfen: in ${termName(c)} einfügen und Enter drücken`, `Check: paste into ${termName(c)} and press Enter`);
  const sc = scene(c, guideWin(c, label, versionCommand(c.agent), 'command'), newTerm(c));
  copyFromGuide(sc, label, versionCommand(c.agent), 'command');
  pasteIntoTerm(sc, versionCommand(c.agent));
  const version = c.agent === 'claude' ? '2.1.4 (Claude Code)' : 'codex-cli 0.64.0';
  sc.step(sc.L('Eine Versionsnummer erscheint (deine Zahl ist anders – egal). Alles gut, weiter!', 'A version number appears (your number will be different – that’s fine). All good, carry on!'),
    s => { termOf(s).lines.push({ text: version, kind: 'ok' }); }, { ms: 3600 });
  const cmd = c.agent === 'claude' ? 'claude' : 'codex';
  const error = c.os === 'mac'
    ? `zsh: command not found: ${cmd}`
    : t(c.locale, `${cmd} : Die Benennung „${cmd}“ wurde nicht als Name eines Cmdlet, einer Funktion, einer Skriptdatei oder eines ausführbaren Programms erkannt.`, `${cmd} : The term '${cmd}' is not recognized as the name of a cmdlet, function, script file, or operable program.`);
  sc.step(sc.L('Steht stattdessen so etwas da? Dann fehlt die Terminal-Version – installiere sie mit dem Befehl darunter.', 'Does it say something like this instead? Then the terminal version is missing – install it with the command below.'),
    s => { const term = termOf(s); term.lines.pop(); term.lines.push({ text: error, kind: 'err' }); }, { alt: true, ms: 4200 });
  return { title: t(c.locale, `Prüfen, ob ${agentName(c.agent)} da ist`, `Check that ${agentName(c.agent)} is there`), frames: sc.frames };
}

/** The usual way to get a fresh terminal after installing: a new tab (Mac) or a new window (Windows). */
function freshTerminal(sc: Scene) {
  const { c } = sc;
  if (c.os === 'mac') {
    sc.step(sc.L('Jetzt ein frisches Terminal: Drück ⌘ + T. Im selben Fenster öffnet sich ein neuer Tab.', 'Now a fresh terminal: press ⌘ + T. A new tab opens in the same window.'),
      s => { s.keys = ['⌘', 'T']; const term = termOf(s); term.tabs = 2; term.lines = []; term.input = ''; });
    sc.step(sc.L('Ab jetzt arbeitest du in diesem neuen Tab.', 'From now on you work in this new tab.'), () => {}, { ms: 2400 });
  } else {
    sc.step(sc.L('Jetzt ein frisches Fenster: Schließ PowerShell mit dem X oben rechts.', 'Now a fresh window: close PowerShell with the X in the top right.'),
      s => { pointIn(s, 'term', ANCHOR.close); });
    sc.step(sc.L('Jetzt ein frisches Fenster: Schließ PowerShell mit dem X oben rechts.', 'Now a fresh window: close PowerShell with the X in the top right.'),
      s => { point(s, s.cursor, true); }, { cont: true, ms: 1400 });
    sc.step(sc.L('Das Fenster ist zu.', 'The window is closed.'), s => { removeWin(s, 'term'); }, { ms: 1600 });
    openTerminal(sc);
  }
}

export function demoInstall(c: DemoCtx): Demo {
  const label = t(c.locale, `${agentName(c.agent)} installieren`, `Install ${agentName(c.agent)}`);
  const cmd = installCommand(c.os, c.agent);
  const sc = scene(c, guideWin(c, label, cmd, 'command'), newTerm(c));
  copyFromGuide(sc, label, cmd, 'command');
  pasteIntoTerm(sc, cmd);
  sc.step(sc.L('Jetzt läuft Text durch. Nichts anklicken, einfach 1–3 Minuten warten.', 'Now text scrolls by. Don’t click anything, just wait 1–3 minutes.'),
    s => { termOf(s).lines.push({ text: '…', kind: 'dim' }, { text: '…', kind: 'dim' }, { text: '…', kind: 'dim' }); }, { ms: 3400 });
  sc.step(sc.L(`Fertig ist es, wenn unten wieder die Zeile mit „${c.os === 'mac' ? '%' : 'PS'}“ steht und du tippen kannst.`, `It’s finished when the line with “${c.os === 'mac' ? '%' : 'PS'}” is back at the bottom and you can type again.`),
    s => { termOf(s).lines.push({ text: '✓', kind: 'ok' }); }, { ms: 3600 });
  freshTerminal(sc);
  return { title: t(c.locale, `${agentName(c.agent)} installieren`, `Install ${agentName(c.agent)}`), frames: sc.frames };
}

/** Start command → first-run questions → sign-in in the browser → ready. Also used for "coming back later". */
export function demoStart(c: DemoCtx, folder = FOLDER, firstTime = true): Demo {
  const name = agentName(c.agent);
  const label = firstTime ? t(c.locale, `In ${termName(c)} einfügen und Enter drücken`, `Paste into ${termName(c)} and press Enter`) : t(c.locale, 'Start-Befehl', 'Start command');
  const cmd = startCommand(c.os, c.agent, false, folder);
  const sc = scene(c, guideWin(c, label, cmd, 'command'), newTerm(c));
  copyFromGuide(sc, label, cmd, 'command');
  pasteIntoTerm(sc, cmd);
  sc.step(sc.L(`${name} startet im selben Fenster.`, `${name} starts in the same window.`),
    s => { const term = termOf(s); term.mode = 'ai'; term.lines = aiHeader(c, folder); }, { ms: 2800 });
  if (firstTime) {
    const login: Menu = c.agent === 'claude'
      ? { title: 'Select login method:', items: ['1. Claude account with subscription', '2. Anthropic Console account'], sel: 0 }
      : { title: 'Sign in:', items: ['1. Sign in with ChatGPT', '2. Provide your own API key'], sel: 0 };
    sc.step(sc.L('Nur beim ersten Mal: ein paar Fragen. Die Auswahl bewegst du mit ↑ ↓, bestätigen mit Enter. (Kann bei dir etwas anders aussehen.)', 'First time only: a few questions. Move the selection with ↑ ↓ and confirm with Enter. (It may look a little different for you.)'),
      s => { termOf(s).menu = login; }, { ms: 4400 });
    sc.step(sc.L(`Bei der Anmeldung wählst du ${c.agent === 'claude' ? 'dein Claude-Konto' : '„Sign in with ChatGPT“'} und drückst Enter.`, `To sign in, choose ${c.agent === 'claude' ? 'your Claude account' : '“Sign in with ChatGPT”'} and press Enter.`),
      s => { s.keys = ['Enter']; termOf(s).menu = undefined; }, { ms: 2400 });
    const page: Page = c.agent === 'claude'
      ? { kind: 'action', title: t(c.locale, 'Claude Code verbinden', 'Connect Claude Code'), text: t(c.locale, 'Mit deinem Claude-Konto anmelden', 'Sign in with your Claude account'), button: 'Authorize' }
      : { kind: 'action', title: t(c.locale, 'Bei ChatGPT anmelden', 'Sign in to ChatGPT'), text: t(c.locale, 'Codex mit deinem Konto verbinden', 'Connect Codex to your account'), button: 'Continue' };
    sc.step(sc.L('Dein Browser öffnet sich von selbst. Melde dich an und klick auf den Bestätigen-Knopf.', 'Your browser opens by itself. Sign in and click the confirm button.'),
      s => { const b = browserOf(s); b.url = c.agent === 'claude' ? 'claude.ai/oauth/authorize' : 'auth.openai.com'; b.tab = name; b.page = page; front(s, 'browser'); pointIn(s, 'browser', ANCHOR.actionBtn); }, { ms: 3600 });
    sc.step(sc.L('Klick – fertig angemeldet. Geh danach zurück ins Terminal-Fenster.', 'Click – you’re signed in. Then go back to the terminal window.'),
      s => { pointIn(s, 'browser', ANCHOR.actionBtn, true); const p = browserOf(s).page; if (p.kind === 'action') p.done = t(c.locale, '✓ Angemeldet', '✓ Signed in'); }, { ms: 2800 });
    sc.step(sc.L(`Fragt ${name}, ob du diesem Ordner vertraust, wähle „Yes“ und drück Enter.`, `If ${name} asks whether you trust this folder, choose “Yes” and press Enter.`),
      s => { front(s, 'term'); pointIn(s, 'term', ANCHOR.termBody, true); termOf(s).menu = c.agent === 'claude'
        ? { title: 'Do you trust the files in this folder?', items: ['1. Yes, proceed', '2. No, exit'], sel: 0 }
        : { title: 'Allow Codex to work in this folder?', items: ['1. Yes', '2. No'], sel: 0 }; }, { ms: 3800 });
  }
  sc.step(sc.L(`${name} ist bereit und wartet auf deinen Text im Kasten unten.`, `${name} is ready and waits for your text in the box at the bottom.`),
    s => { s.keys = firstTime ? ['Enter'] : undefined; termOf(s).menu = undefined; }, { ms: 3400 });
  return { title: firstTime ? t(c.locale, `${name} starten`, `Start ${name}`) : t(c.locale, 'Später wiederkommen', 'Coming back later'), frames: sc.frames };
}

export function demoChromeDownload(c: DemoCtx): Demo {
  const sc = scene(c, guideWin(c, '', '', 'command'));
  const file = c.os === 'mac' ? 'googlechrome.dmg' : 'ChromeSetup.exe';
  sc.step(sc.L('Klick auf den Link „Chrome herunterladen“. Die offizielle Chrome-Seite öffnet sich.', 'Click the link “Download Chrome”. The official Chrome page opens.'),
    s => { const b = browserOf(s); b.url = 'google.com/chrome'; b.tab = 'Google Chrome'; b.page = { kind: 'download', title: 'Chrome', button: t(c.locale, 'Chrome herunterladen', 'Download Chrome') }; pointIn(s, 'browser', ANCHOR.downloadBtn); });
  sc.step(sc.L('Klick auf „Chrome herunterladen“.', 'Click “Download Chrome”.'),
    s => { pointIn(s, 'browser', ANCHOR.downloadBtn, true); }, { ms: 1800 });
  sc.step(sc.L(`Oben rechts erscheint die Datei „${file}“. Klick sie an, um sie zu öffnen.`, `The file “${file}” appears in the top right. Click it to open it.`),
    s => { browserOf(s).bubble = file; pointIn(s, 'browser', ANCHOR.bubble); }, { ms: 3200 });
  if (c.os === 'mac') {
    sc.step(sc.L('Ein Fenster öffnet sich. Zieh „Google Chrome“ mit gedrückter Maustaste auf den Ordner „Programme“.', 'A window opens. Drag “Google Chrome” onto the “Applications” folder while holding the mouse button.'),
      s => { point(s, s.cursor, true); browserOf(s).bubble = undefined; s.windows.push({ kind: 'files', id: 'dmg', rect: RECT.dmg, title: 'Google Chrome', files: [{ name: 'Google Chrome', icon: 'app' }, { name: t(c.locale, 'Programme', 'Applications'), icon: 'folder' }] }); pointIn(s, 'dmg', fileAt(0)); }, { ms: 3800 });
    sc.step(sc.L('Ein Fenster öffnet sich. Zieh „Google Chrome“ mit gedrückter Maustaste auf den Ordner „Programme“.', 'A window opens. Drag “Google Chrome” onto the “Applications” folder while holding the mouse button.'),
      s => { s.cursor.carry = 'Google Chrome'; pointIn(s, 'dmg', fileAt(1)); }, { cont: true, ms: 2200 });
    sc.step(sc.L('Fertig. Öffne Chrome danach mit ⌘ + Leertaste, „Chrome“ tippen, Enter.', 'Done. Then open Chrome with ⌘ + Space, type “Chrome”, Enter.'),
      s => { s.cursor.carry = undefined; removeWin(s, 'dmg'); }, { ms: 3400 });
  } else {
    sc.step(sc.L('Windows fragt, ob die App Änderungen vornehmen darf. Klick auf „Ja“.', 'Windows asks whether the app may make changes. Click “Yes”.'),
      s => { point(s, s.cursor, true); browserOf(s).bubble = undefined; s.overlay = { kind: 'uac', app: 'Google Chrome' }; point(s, ANCHOR.uacYes); }, { ms: 3600 });
    sc.step(sc.L('Chrome installiert sich und öffnet sich danach von selbst.', 'Chrome installs itself and then opens on its own.'),
      s => { point(s, ANCHOR.uacYes, true); s.overlay = undefined; const b = browserOf(s); b.url = 'google.com'; b.tab = t(c.locale, 'Neuer Tab', 'New tab'); b.page = { kind: 'action', title: 'Google Chrome', text: t(c.locale, 'Willkommen bei Chrome', 'Welcome to Chrome'), button: '✓' }; }, { ms: 3400 });
  }
  return { title: t(c.locale, 'Chrome installieren', 'Install Chrome'), frames: sc.frames };
}

export function demoChromeExtension(c: DemoCtx): Demo {
  const sc = scene(c, guideWin(c, '', '', 'command', 'Claude in Chrome ↗'));
  sc.step(sc.L('Öffne diese Anleitung in Chrome und klick auf den Link „Claude in Chrome“.', 'Open this guide in Chrome and click the link “Claude in Chrome”.'),
    s => { pointIn(s, 'browser', ANCHOR.guideLink); });
  sc.step(sc.L('Die offizielle Seite im Chrome Web Store öffnet sich.', 'The official page in the Chrome Web Store opens.'),
    s => { pointIn(s, 'browser', ANCHOR.guideLink, true); const b = browserOf(s); b.url = 'chromewebstore.google.com'; b.tab = 'Chrome Web Store'; b.page = { kind: 'store', name: 'Claude', button: t(c.locale, 'Zu Chrome hinzufügen', 'Add to Chrome') }; }, { ms: 2600 });
  sc.step(sc.L('Klick auf den blauen Knopf „Zu Chrome hinzufügen“.', 'Click the blue button “Add to Chrome”.'),
    s => { pointIn(s, 'browser', ANCHOR.storeBtn); });
  sc.step(sc.L('Chrome fragt nach. Klick auf „Erweiterung hinzufügen“.', 'Chrome asks to confirm. Click “Add extension”.'),
    s => { pointIn(s, 'browser', ANCHOR.storeBtn, true); browserOf(s).dialog = { title: t(c.locale, '„Claude“ hinzufügen?', 'Add “Claude”?'), ok: t(c.locale, 'Erweiterung hinzufügen', 'Add extension'), cancel: t(c.locale, 'Abbrechen', 'Cancel') }; }, { ms: 2200 });
  sc.step(sc.L('Chrome fragt nach. Klick auf „Erweiterung hinzufügen“.', 'Chrome asks to confirm. Click “Add extension”.'),
    s => { pointIn(s, 'browser', ANCHOR.dialogOk); }, { cont: true, ms: 1600 });
  sc.step(sc.L('Fertig installiert. Oben rechts ist jetzt das Puzzle-Symbol für Erweiterungen.', 'Installed. In the top right there’s now the puzzle icon for extensions.'),
    s => { pointIn(s, 'browser', ANCHOR.dialogOk, true); const b = browserOf(s); b.dialog = undefined; b.extIcon = true; b.toast = t(c.locale, '„Claude“ wurde zu Chrome hinzugefügt', '“Claude” has been added to Chrome'); if (b.page.kind === 'store') b.page.button = t(c.locale, 'Aus Chrome entfernen', 'Remove from Chrome'); }, { ms: 3200 });
  sc.step(sc.L('Klick auf das Puzzle-Symbol und dann auf „Claude“. (Öffnet sich Claude schon von selbst, überspring das.)', 'Click the puzzle icon, then “Claude”. (If Claude already opened by itself, skip this.)'),
    s => { browserOf(s).toast = undefined; pointIn(s, 'browser', ANCHOR.puzzle); }, { ms: 3400 });
  sc.step(sc.L('Claude öffnet sich am Rand. Klick auf „Anmelden“ und nimm dasselbe Claude-Konto wie im Terminal.', 'Claude opens at the side. Click “Log in” and use the same Claude account as in the terminal.'),
    s => { pointIn(s, 'browser', ANCHOR.puzzle, true); browserOf(s).panel = { title: 'Claude', button: t(c.locale, 'Anmelden', 'Log in'), done: false }; }, { ms: 2400 });
  sc.step(sc.L('Claude öffnet sich am Rand. Klick auf „Anmelden“ und nimm dasselbe Claude-Konto wie im Terminal.', 'Claude opens at the side. Click “Log in” and use the same Claude account as in the terminal.'),
    s => { pointIn(s, 'browser', ANCHOR.panelBtn); }, { cont: true, ms: 2200 });
  sc.step(sc.L('Angemeldet. Chrome darf offen bleiben – weiter geht’s im Terminal.', 'Signed in. Leave Chrome open – next you go back to the terminal.'),
    s => { pointIn(s, 'browser', ANCHOR.panelBtn, true); browserOf(s).panel!.done = true; }, { ms: 3400 });
  return { title: t(c.locale, 'Chrome-Erweiterung hinzufügen', 'Add the Chrome extension'), frames: sc.frames };
}

export function demoChromeCommand(c: DemoCtx, folder = FOLDER): Demo {
  const sc = scene(c, guideWin(c, '', '', 'command'), newTerm(c, 'term', 'ai', folder));
  typeIntoAi(sc, sc.L('Klick ins Terminal-Fenster und tippe /chrome (mit Schrägstrich).', 'Click into the terminal window and type /chrome (with the slash).'), '/chrome');
  pickInMenu(sc, { title: 'Claude in Chrome', items: ['Reconnect extension', 'Enabled by default'], sel: 0 }, 1,
    sc.L('Ein Menü erscheint. Es kann bei dir etwas anders aussehen – gesucht ist „Enabled by default“.', 'A menu appears. It may look slightly different for you – you’re looking for “Enabled by default”.'), 'Enabled by default');
  sc.step(sc.L('Fertig. Steht „Enabled by default“ schon auf an, musst du nichts tun. Das Menü schließt du mit Esc.', 'Done. If “Enabled by default” is already on, there’s nothing to do. Close the menu with Esc.'), s => { s.keys = ['Esc']; }, { ms: 3600 });
  return { title: t(c.locale, '/chrome einschalten', 'Switch on /chrome'), frames: sc.frames };
}

/* ---------- generic: copy a prompt into the running AI ---------- */

function promptScene(c: DemoCtx, label: string, text: string, folder = FOLDER) {
  const sc = scene(c, guideWin(c, label, text, 'prompt'), newTerm(c, 'term', 'ai', folder));
  copyFromGuide(sc, label, text, 'prompt');
  pasteIntoTerm(sc, text);
  return sc;
}

export function demoBrowserTest(c: DemoCtx, label: string, text: string, folder = FOLDER): Demo {
  const sc = promptScene(c, label, text, folder);
  working(sc);
  sc.step(sc.L('Fragt die KI um Erlaubnis? Lies kurz und wähle „Yes“ mit Enter.', 'Does the AI ask for permission? Read it briefly and choose “Yes” with Enter.'),
    s => { termOf(s).menu = { title: 'Do you want to proceed?', items: ['1. Yes', '2. No'], sel: 0 }; }, { ms: 3600 });
  sc.step(c.agent === 'claude'
    ? sc.L('Chrome zeigt von selbst die Seite „Example Domain“ – die KI steuert ihn.', 'Chrome shows the page “Example Domain” by itself – the AI is driving it.')
    : sc.L('Ein eigenes Chrome-Fenster öffnet sich von selbst mit „Example Domain“ – Codex steuert es.', 'A separate Chrome window opens by itself with “Example Domain” – Codex is driving it.'),
  s => { s.keys = ['Enter']; termOf(s).menu = undefined; const b = browserOf(s); b.url = 'example.com'; b.tab = 'Example Domain'; b.page = { kind: 'example' }; front(s, 'browser'); }, { ms: 3600 });
  sc.step(sc.L('Im Terminal antwortet die KI mit „Example Domain“. Geschafft – der Browser ist verbunden!', 'In the terminal the AI answers “Example Domain”. Done – the browser is connected!'),
    s => { front(s, 'term'); termOf(s).lines.push({ text: t(c.locale, '● Die große Überschrift lautet „Example Domain“.', '● The big heading is “Example Domain”.'), kind: 'ai' }); }, { ms: 4200 });
  return { title: t(c.locale, 'Browser-Test', 'Browser test'), frames: sc.frames };
}

export function demoModel(c: DemoCtx, folder = FOLDER): Demo {
  const sc = scene(c, guideWin(c, '', '', 'command'), newTerm(c, 'term', 'ai', folder));
  typeIntoAi(sc, sc.L('Klick ins Terminal-Fenster und tippe /model (mit Schrägstrich).', 'Click into the terminal window and type /model (with the slash).'), '/model');
  if (c.agent === 'claude') {
    pickInMenu(sc, { title: 'Select model', items: ['Opus', 'Sonnet', 'Haiku'], sel: 2 }, 1,
      sc.L('Eine Liste erscheint (die Namen können bei dir etwas anders sein). Sonnet oder Opus – nicht Haiku.', 'A list appears (the names may differ slightly for you). Sonnet or Opus – not Haiku.'), 'Sonnet');
  } else {
    pickInMenu(sc, { title: 'Select model', items: ['newest GPT model (recommended)', 'GPT … mini'], sel: 1 }, 0,
      sc.L('Eine Liste erscheint. Nimm das Modell mit „recommended“ (empfohlen) – nicht „mini“.', 'A list appears. Take the model marked “recommended” – not “mini”.'), 'newest GPT model');
    pickInMenu(sc, { title: 'Select reasoning effort', items: ['Low', 'Medium', 'High'], sel: 0 }, 1,
      sc.L('Danach fragt Codex nach dem Denkaufwand: Medium oder High – nicht Low.', 'Then Codex asks for the reasoning effort: Medium or High – not Low.'), 'Medium');
  }
  return { title: t(c.locale, 'Starkes Modell wählen', 'Pick a strong model'), frames: sc.frames };
}

/** The two restart variants from restartOptions(): index 0 = close & reopen, 1 = new tab / second window. */
export function demoRestart(c: DemoCtx, variant: 0 | 1, folder = FOLDER): Demo {
  const name = agentName(c.agent);
  const label = t(c.locale, `${name} fortsetzen`, `Resume ${name}`);
  const resume = startCommand(c.os, c.agent, true, folder);
  const sc = scene(c, guideWin(c, label, resume, 'command'), newTerm(c, 'term', 'ai', folder));
  front(sc.s, 'term');
  typeIntoAi(sc, sc.L(`Tippe ${quitCommand(c.agent)} in das Fenster der KI.`, `Type ${quitCommand(c.agent)} into the AI window.`), quitCommand(c.agent));
  sc.step(sc.L('Die KI ist beendet. Euer Gespräch bleibt gespeichert.', 'The AI has stopped. Your conversation is saved.'),
    s => { const term = termOf(s); term.mode = 'shell'; term.lines.push({ text: '…', kind: 'dim' }); }, { ms: 2800 });
  let target = 'term';
  if (c.os === 'mac' && variant === 0) {
    sc.step(sc.L('Drück ⌘ + Q. Das beendet Terminal ganz.', 'Press ⌘ + Q. That quits Terminal completely.'), s => { s.keys = ['⌘', 'Q']; removeWin(s, 'term'); });
    openTerminal(sc);
  } else if (c.os === 'mac') {
    sc.step(sc.L('Drück ⌘ + T. Im selben Fenster öffnet sich ein frischer Tab.', 'Press ⌘ + T. A fresh tab opens in the same window.'),
      s => { s.keys = ['⌘', 'T']; const term = termOf(s); term.tabs = 2; term.lines = []; });
  } else if (variant === 0) {
    sc.step(sc.L('Schließ das Fenster mit dem X oben rechts.', 'Close the window with the X in the top right.'), s => { pointIn(s, 'term', ANCHOR.close); }, { ms: 2000 });
    sc.step(sc.L('Schließ das Fenster mit dem X oben rechts.', 'Close the window with the X in the top right.'), s => { point(s, s.cursor, true); }, { cont: true, ms: 1400 });
    sc.step(sc.L('Das Fenster ist zu.', 'The window is closed.'), s => { removeWin(s, 'term'); }, { ms: 1600 });
    openTerminal(sc);
  } else {
    openTerminal(sc, 'term2');
    target = 'term2';
  }
  copyFromGuide(sc, label, resume, 'command');
  pasteIntoTerm(sc, resume, target);
  sc.step(sc.L(`${name} ist wieder da und macht genau da weiter, wo ihr wart.`, `${name} is back and continues exactly where you left off.`),
    s => { const term = termOf(s, target); term.mode = 'ai'; term.lines = [...aiHeader(c, folder), { text: t(c.locale, '● Weiter geht’s – wo waren wir?', '● Let’s carry on – where were we?'), kind: 'ai' }]; }, { ms: 4000 });
  return { title: t(c.locale, `${name} neu starten`, `Restart ${name}`), frames: sc.frames };
}

/* ================================================================== */
/* Prompts in steps 2–6 and the Google guide                            */
/* ================================================================== */

/** Copy → paste → Enter → the AI works → the AI asks something → you answer. */
export function demoPrompt(c: DemoCtx, label: string, text: string, opts: { folder?: string; replies?: string[]; youType?: string; doneCaption?: string } = {}): Demo {
  const sc = promptScene(c, label, text, opts.folder);
  working(sc);
  if (opts.replies?.length) aiSays(sc, sc.L('Lies, was die KI schreibt. Sie sagt dir, wenn du etwas tun musst.', 'Read what the AI writes. It tells you when you need to do something.'), opts.replies.map(r => `● ${r}`));
  if (opts.youType) typeIntoAi(sc, sc.L(`Antworte in den Kasten unten, z. B. „${opts.youType}“.`, `Answer in the box at the bottom, e.g. “${opts.youType}”.`), opts.youType);
  if (opts.doneCaption) sc.step(opts.doneCaption, () => {}, { ms: 3600 });
  return { title: label, frames: sc.frames };
}

/** Installers ask for permission: the Mac password (invisible while typing) or the Windows "Yes" box. */
export function demoInstallPermission(c: DemoCtx): Demo {
  const sc = scene(c, guideWin(c, '', '', 'command'), newTerm(c, 'term', 'ai'));
  front(sc.s, 'term');
  aiSays(sc, sc.L('Die KI installiert Programme und sagt dir vorher Bescheid, wenn du etwas bestätigen musst.', 'The AI installs programs and tells you beforehand when you need to confirm something.'),
    [t(c.locale, c.os === 'mac' ? '● Gleich fragt dein Mac nach deinem Passwort.' : '● Gleich fragt Windows, ob es Änderungen erlauben soll.', c.os === 'mac' ? '● Your Mac will ask for your password in a moment.' : '● Windows will ask whether to allow changes in a moment.')]);
  if (c.os === 'mac') {
    sc.step(sc.L('Es steht „Password:“ da. Tippe dein Mac-Passwort (das zum Entsperren deines Macs).', 'It says “Password:”. Type your Mac password (the one you unlock your Mac with).'),
      s => { pointIn(s, 'term', ANCHOR.termBody, true); termOf(s).lines.push({ text: 'Password: 🔑', kind: 'out' }); }, { ms: 3800 });
    sc.step(sc.L('Beim Tippen erscheint NICHTS – keine Punkte, keine Sterne. Das ist Absicht. Einfach blind weitertippen.', 'NOTHING appears while you type – no dots, no stars. That’s on purpose. Just keep typing blind.'),
      s => { s.keys = ['•', '•', '•', '•']; }, { ms: 4600 });
    sc.step(sc.L('Drück Enter. Vertippt? Dann fragt es einfach noch einmal.', 'Press Enter. Typo? Then it just asks again.'), s => { s.keys = ['Enter']; termOf(s).lines.push({ text: '…', kind: 'dim' }); }, { ms: 3200 });
    sc.step(sc.L('Öffnet sich ein Apple-Fenster („Installieren“), klick darauf und warte, bis es fertig ist.', 'If an Apple window opens (“Install”), click it and wait until it’s finished.'), () => {}, { ms: 3400 });
  } else {
    sc.step(sc.L('Windows fragt: „Möchten Sie zulassen, dass diese App Änderungen vornimmt?“ Klick auf „Ja“.', 'Windows asks: “Do you want to allow this app to make changes?” Click “Yes”.'),
      s => { s.overlay = { kind: 'uac', app: 'Windows Package Manager' }; point(s, ANCHOR.uacYes); }, { ms: 4200 });
    sc.step(sc.L('Klick – die Installation läuft weiter. Das kann bei jedem Programm einmal kommen.', 'Click – the installation continues. This can come once for each program.'),
      s => { point(s, ANCHOR.uacYes, true); s.overlay = undefined; termOf(s).lines.push({ text: '…', kind: 'dim' }); }, { ms: 3400 });
  }
  return { title: t(c.locale, 'Wenn der Computer um Erlaubnis fragt', 'When your computer asks for permission'), frames: sc.frames };
}

/** GitHub one-time code + Cloudflare "Allow" – the two sign-ins people get stuck on. */
export function demoSignIns(c: DemoCtx): Demo {
  const sc = scene(c, guideWin(c, '', '', 'command'), newTerm(c, 'term', 'ai'));
  front(sc.s, 'term');
  aiSays(sc, sc.L('Für GitHub zeigt dir die KI einen Code aus 8 Zeichen. Schreib ihn dir ab oder lass das Fenster offen.', 'For GitHub the AI shows you an 8-character code. Note it down or keep the window open.'),
    ['! First copy your one-time code: 4F2A-9C1E', t(c.locale, '● Gib im Browser diesen Code ein.', '● Enter this code in the browser.')]);
  sc.step(sc.L('Der Browser zeigt die GitHub-Seite. Tippe den Code genau so ab.', 'The browser shows the GitHub page. Type the code in exactly as shown.'),
    s => { const b = browserOf(s); b.url = 'github.com/login/device'; b.tab = 'GitHub'; b.page = { kind: 'action', title: 'Device Activation', text: t(c.locale, 'Code eingeben', 'Enter the code'), field: '', button: 'Continue' }; front(s, 'browser'); pointIn(s, 'browser', ANCHOR.actionField, true); }, { ms: 3000 });
  sc.step(sc.L('Der Browser zeigt die GitHub-Seite. Tippe den Code genau so ab.', 'The browser shows the GitHub page. Type the code in exactly as shown.'),
    s => { const p = browserOf(s).page; if (p.kind === 'action') p.field = '4F2A-9C1E'; pointIn(s, 'browser', ANCHOR.actionBtn); }, { cont: true, ms: 2200 });
  sc.step(sc.L('Klick auf „Continue“ und danach auf „Authorize“.', 'Click “Continue” and then “Authorize”.'),
    s => { pointIn(s, 'browser', ANCHOR.actionBtn, true); const p = browserOf(s).page; if (p.kind === 'action') { p.field = undefined; p.title = 'Authorize GitHub CLI'; p.text = 'GitHub CLI'; p.button = 'Authorize'; } }, { ms: 3000 });
  sc.step(sc.L('Klick auf „Continue“ und danach auf „Authorize“.', 'Click “Continue” and then “Authorize”.'),
    s => { pointIn(s, 'browser', ANCHOR.actionBtn, true); const p = browserOf(s).page; if (p.kind === 'action') p.done = t(c.locale, '✓ Verbunden', '✓ Connected'); }, { cont: true, ms: 2400 });
  sc.step(sc.L('Bei Cloudflare öffnet sich eine Seite „Allow Wrangler…“. Klick auf „Allow“.', 'For Cloudflare a page “Allow Wrangler…” opens. Click “Allow”.'),
    s => { const b = browserOf(s); b.url = 'dash.cloudflare.com/oauth2/auth'; b.tab = 'Cloudflare'; b.page = { kind: 'action', title: 'Allow Wrangler to make changes to your Cloudflare account?', text: 'Wrangler', button: 'Allow' }; pointIn(s, 'browser', ANCHOR.actionBtn); }, { ms: 3600 });
  sc.step(sc.L('Klick – verbunden. Passwörter tippst du nur im Browser ein, nie in den Chat.', 'Click – connected. You only type passwords in the browser, never into the chat.'),
    s => { pointIn(s, 'browser', ANCHOR.actionBtn, true); const p = browserOf(s).page; if (p.kind === 'action') p.done = t(c.locale, '✓ Verbunden', '✓ Connected'); }, { ms: 3400 });
  typeIntoAi(sc, sc.L('Zurück im Terminal: Schreib „fertig“, damit die KI weitermacht.', 'Back in the terminal: write “done” so the AI carries on.'), t(c.locale, 'fertig', 'done'));
  return { title: t(c.locale, 'Bei GitHub und Cloudflare anmelden', 'Signing in to GitHub and Cloudflare'), frames: sc.frames };
}

export function demoImages(c: DemoCtx): Demo {
  const folder = t(c.locale, 'bilder', 'images');
  const sc = scene(c, guideWin(c, '', '', 'command'), newTerm(c, 'term', 'ai'));
  front(sc.s, 'term');
  aiSays(sc, sc.L(`Die KI legt den Ordner „${folder}“ an und öffnet ihn für dich.`, `The AI creates the folder “${folder}” and opens it for you.`),
    [t(c.locale, `● Ich habe den Ordner ${folder} geöffnet. Leg dein Logo und deine Fotos hinein.`, `● I’ve opened the folder ${folder}. Put your logo and photos in it.`)]);
  sc.step(sc.L(`Das Ordnerfenster „${folder}“ ist offen und noch leer.`, `The folder window “${folder}” is open and still empty.`),
    s => { s.windows.push({ kind: 'files', id: 'files', rect: RECT.files, title: folder, files: [] }); }, { ms: 3000 });
  sc.step(sc.L(`Öffne den Ordner mit deinen Fotos (z. B. „Downloads“) – im ${c.os === 'mac' ? 'Finder' : 'Explorer'}.`, `Open the folder with your photos (e.g. “Downloads”) – in ${c.os === 'mac' ? 'Finder' : 'File Explorer'}.`),
    s => { s.windows.push({ kind: 'files', id: 'files2', rect: RECT.files2, title: 'Downloads', files: [{ name: 'logo.png', icon: 'img' }, { name: 'foto-1.jpg', icon: 'img' }] }); pointIn(s, 'files2', fileAt(0)); }, { ms: 3400 });
  sc.step(sc.L(`Zieh das Logo mit gedrückter Maustaste in den Ordner „${folder}“.`, `Drag the logo into the folder “${folder}” while holding the mouse button.`),
    s => { pointIn(s, 'files2', fileAt(0), true); }, { ms: 1400 });
  sc.step(sc.L(`Zieh das Logo mit gedrückter Maustaste in den Ordner „${folder}“.`, `Drag the logo into the folder “${folder}” while holding the mouse button.`),
    s => { s.cursor.carry = 'logo.png'; pointIn(s, 'files', fileAt(0)); }, { cont: true, ms: 2200 });
  sc.step(sc.L('Loslassen. Genauso mit den Fotos.', 'Let go. Do the same with the photos.'),
    s => { s.cursor.carry = undefined; const f = find<FilesWin>(s, 'files')!; const f2 = find<FilesWin>(s, 'files2')!; f.files.push(f2.files.shift()!); }, { ms: 2600 });
  sc.step(sc.L('Loslassen. Genauso mit den Fotos.', 'Let go. Do the same with the photos.'),
    s => { const f = find<FilesWin>(s, 'files')!; const f2 = find<FilesWin>(s, 'files2')!; f.files.push(f2.files.shift()!); pointIn(s, 'files', fileAt(1)); }, { cont: true, ms: 2200 });
  typeIntoAi(sc, sc.L('Zurück im Terminal: Schreib „fertig“.', 'Back in the terminal: write “done”.'), t(c.locale, 'fertig', 'done'));
  return { title: t(c.locale, 'Logo und Fotos hineinlegen', 'Adding your logo and photos'), frames: sc.frames };
}

export function demoPreview(c: DemoCtx, label: string, text: string): Demo {
  const sc = promptScene(c, label, text);
  const site = t(c.locale, 'Bäckerei Sonne', 'Sunny Bakery');
  sc.step(sc.L('Dein Browser öffnet deine Website. Die Adresse beginnt mit „localhost“ – das siehst nur du.', 'Your browser opens your website. The address starts with “localhost” – only you can see it.'),
    s => { const b = browserOf(s); b.url = 'localhost:3000'; b.tab = site; b.page = { kind: 'site', name: site, big: false, live: false }; front(s, 'browser'); }, { ms: 4000 });
  typeIntoAi(sc, sc.L('Etwas ändern? Sag es der KI in normalen Worten.', 'Want something changed? Tell the AI in everyday words.'), t(c.locale, 'Mach die Überschrift größer', 'Make the heading bigger'));
  aiSays(sc, sc.L('Die KI ändert es und sagt dir, dass du die Seite neu laden sollst.', 'The AI changes it and tells you to reload the page.'), [t(c.locale, '● Erledigt – lade die Seite bitte neu.', '● Done – please reload the page.')]);
  sc.step(c.os === 'mac' ? sc.L('Neu laden: Klick auf den Kreispfeil oben links (oder ⌘ + R).', 'Reload: click the circle arrow in the top left (or ⌘ + R).') : sc.L('Neu laden: Klick auf den Kreispfeil oben links (oder F5).', 'Reload: click the circle arrow in the top left (or F5).'),
    s => { front(s, 'browser'); pointIn(s, 'browser', ANCHOR.reload); }, { ms: 2400 });
  sc.step(sc.L('Die Änderung ist da.', 'The change is there.'),
    s => { pointIn(s, 'browser', ANCHOR.reload, true); const p = browserOf(s).page; if (p.kind === 'site') p.big = true; }, { ms: 2800 });
  sc.step(sc.L('Handy-Ansicht: Zieh den rechten Rand des Browserfensters mit gedrückter Maustaste nach links.', 'Phone view: drag the right edge of the browser window to the left while holding the mouse button.'),
    s => { pointIn(s, 'browser', ANCHOR.rightEdge, true); }, { ms: 2400 });
  sc.step(sc.L('Handy-Ansicht: Zieh den rechten Rand des Browserfensters mit gedrückter Maustaste nach links.', 'Phone view: drag the right edge of the browser window to the left while holding the mouse button.'),
    s => { const b = browserOf(s); b.rect = { ...b.rect, w: 24 }; pointIn(s, 'browser', ANCHOR.rightEdge, true); }, { cont: true, ms: 3000 });
  return { title: t(c.locale, 'Website anschauen', 'Look at your website'), frames: sc.frames };
}

export function demoLaunch(c: DemoCtx, label: string, text: string, domain: Domain): Demo {
  const sc = promptScene(c, label, text);
  working(sc);
  const site = t(c.locale, 'Bäckerei Sonne', 'Sunny Bakery');
  if (domain === 'want') {
    sc.step(sc.L('Beim Domain-Kauf öffnet die KI die Cloudflare-Seite. Bezahlen klickst immer du selbst – die KI wartet.', 'When buying the domain, the AI opens the Cloudflare page. You always click to pay yourself – the AI waits.'),
      s => { const b = browserOf(s); b.url = 'dash.cloudflare.com'; b.tab = 'Cloudflare'; b.page = { kind: 'action', title: t(c.locale, 'Domain registrieren', 'Register domain'), text: t(c.locale, 'deine-domain.de · Preis pro Jahr', 'your-domain.com · price per year'), button: t(c.locale, 'Kaufen', 'Purchase') }; front(s, 'browser'); pointIn(s, 'browser', ANCHOR.actionBtn); }, { ms: 4400 });
    typeIntoAi(sc, sc.L('Danach im Terminal: „fertig“ schreiben.', 'Then in the terminal: write “done”.'), t(c.locale, 'fertig', 'done'));
  }
  aiSays(sc, sc.L('Bevor etwas öffentlich wird, fragt dich die KI immer.', 'Before anything goes public, the AI always asks you.'), [t(c.locale, '● Soll die Website jetzt öffentlich werden?', '● Should the website go public now?')]);
  typeIntoAi(sc, sc.L('Wenn alles passt: Schreib „ja“.', 'If everything looks right: write “yes”.'), t(c.locale, 'ja', 'yes'));
  sc.step(sc.L('Die KI öffnet deine Live-Adresse. Jetzt kann jeder deine Website sehen!', 'The AI opens your live address. Now everyone can see your website!'),
    s => { const b = browserOf(s); b.url = domain === 'later' ? 'my-website.you.workers.dev' : t(c.locale, 'deine-domain.de', 'your-domain.com'); b.tab = site; b.page = { kind: 'site', name: site, big: true, live: true }; front(s, 'browser'); }, { ms: 4400 });
  return { title: label, frames: sc.frames };
}

/** Google guide step 2: the AI drives Search Console; signing in to Google is yours. */
export function demoGoogleSignIn(c: DemoCtx, label: string, text: string, folder: string): Demo {
  const sc = promptScene(c, label, text, folder);
  working(sc);
  aiSays(sc, sc.L('Die KI öffnet die Google Search Console und bittet dich, dich anzumelden.', 'The AI opens Google Search Console and asks you to sign in.'), [t(c.locale, '● Bitte melde dich im Browser bei Google an und schreib dann „fertig“.', '● Please sign in to Google in the browser, then write “done”.')]);
  sc.step(sc.L('Im Browser: Gib deine Google-E-Mail und dein Passwort ein. Das machst immer du selbst.', 'In the browser: enter your Google email and password. You always do this yourself.'),
    s => { const b = browserOf(s); b.url = 'accounts.google.com'; b.tab = 'Google'; b.page = { kind: 'action', title: t(c.locale, 'Anmelden', 'Sign in'), text: 'Google Search Console', field: 'you@gmail.com', button: t(c.locale, 'Weiter', 'Next') }; front(s, 'browser'); pointIn(s, 'browser', ANCHOR.actionBtn); }, { ms: 4200 });
  sc.step(sc.L('Angemeldet.', 'Signed in.'), s => { pointIn(s, 'browser', ANCHOR.actionBtn, true); const p = browserOf(s).page; if (p.kind === 'action') { p.field = undefined; p.done = t(c.locale, '✓ Angemeldet', '✓ Signed in'); } }, { ms: 2400 });
  typeIntoAi(sc, sc.L('Zurück im Terminal: Schreib „fertig“. Den Rest klickt die KI.', 'Back in the terminal: write “done”. The AI clicks the rest.'), t(c.locale, 'fertig', 'done'));
  return { title: label, frames: sc.frames };
}

/** Legal guide step 3: the AI fills eRecht24's generator in the browser; you check every input and pay yourself. */
export function demoLegalTexts(c: DemoCtx, label: string, text: string, plan: 'free' | 'premium', folder = FOLDER): Demo {
  const sc = promptScene(c, label, text, folder);
  working(sc);
  if (plan === 'premium') {
    sc.step(sc.L('Die KI öffnet die Tarife von eRecht24 und liest dir Preis und Laufzeit vor. Buchen und bezahlen machst du selbst.', 'The AI opens eRecht24’s plans and reads you the price and term. You do the booking and paying yourself.'),
      s => { const b = browserOf(s); b.url = 'e-recht24.de/mitglieder/tarife-fuer-webseitenbetreiber'; b.tab = 'eRecht24'; b.page = { kind: 'action', title: 'eRecht24 Premium', text: t(c.locale, 'Preis und Laufzeit prüfen', 'Check price and term'), button: t(c.locale, 'Tarif wählen', 'Choose plan') }; front(s, 'browser'); pointIn(s, 'browser', ANCHOR.actionBtn); }, { ms: 4400 });
    typeIntoAi(sc, sc.L('Fertig gebucht und angemeldet? Schreib „fertig“.', 'Booked and signed in? Write “done”.'), t(c.locale, 'fertig', 'done'));
  }
  sc.step(sc.L('Die KI füllt den Generator in deinem Browser aus – nur mit deinen Angaben aus Schritt 2.', 'The AI fills in the generator in your browser – only with your details from step 2.'),
    s => { const b = browserOf(s); b.url = plan === 'premium' ? 'e-recht24.de/mitglieder' : 'e-recht24.de/muster-datenschutzerklaerung.html'; b.tab = 'eRecht24'; b.page = { kind: 'action', title: t(c.locale, 'Datenschutz-Generator', 'Privacy policy generator'), text: t(c.locale, 'Hoster · Kontakt per E-Mail', 'Host · contact by email'), field: 'Cloudflare', button: t(c.locale, 'Weiter', 'Next') }; front(s, 'browser'); }, { ms: 4000 });
  aiSays(sc, sc.L('Bevor etwas erstellt wird, zeigt dir die KI alle Eingaben. Prüf sie in Ruhe – stimmt etwas nicht, sag es.', 'Before anything is created, the AI shows you every input. Check them calmly – if something is wrong, say so.'),
    [t(c.locale, '● Das trage ich ein: Name, Anschrift, E-Mail, Hoster Cloudflare, Kontakt per E-Mail. Passt das?', '● This is what I’ll enter: name, address, email, host Cloudflare, contact by email. Is that right?')]);
  typeIntoAi(sc, sc.L('Alles richtig? Schreib „ok“.', 'All correct? Write “ok”.'), 'ok');
  sc.step(sc.L('Die Texte stehen wortgetreu auf deiner Website – unten auf jeder Seite verlinkt. Online geht es erst nach deinem OK.', 'The texts are on your website word for word – linked at the bottom of every page. It only goes live after your OK.'),
    s => { const b = browserOf(s); b.url = 'localhost:3000'; b.tab = t(c.locale, 'Bäckerei Sonne', 'Sunny Bakery'); b.page = { kind: 'site', name: t(c.locale, 'Bäckerei Sonne', 'Sunny Bakery'), big: true, live: false, legal: true }; front(s, 'browser'); }, { ms: 4600 });
  return { title: label, frames: sc.frames };
}

/** Ads guide step 3: you create the account and enter payment yourself; the AI builds the campaign paused; you switch it on. */
export function demoAdsLaunch(c: DemoCtx, label: string, text: string, account: 'new' | 'have', folder = FOLDER): Demo {
  const sc = promptScene(c, label, text, folder);
  working(sc);
  sc.step(account === 'new'
    ? sc.L('Die KI öffnet Google Ads. Konto anlegen und Zahlungsdaten eingeben machst nur du – die KI schaut nicht zu und wartet.', 'The AI opens Google Ads. Creating the account and entering payment details is only for you – the AI doesn’t look and waits.')
    : sc.L('Die KI öffnet Google Ads. Anmelden machst du selbst – die KI wartet.', 'The AI opens Google Ads. You sign in yourself – the AI waits.'),
    s => { const b = browserOf(s); b.url = 'ads.google.com'; b.tab = 'Google Ads'; b.page = account === 'new'
      ? { kind: 'action', title: t(c.locale, 'Zahlungsdaten', 'Payment details'), text: t(c.locale, 'Gibst nur du ein', 'Only you enter these'), field: '•••• •••• ••••', button: t(c.locale, 'Speichern', 'Save') }
      : { kind: 'action', title: 'Google Ads', text: t(c.locale, 'Mit deinem Google-Konto anmelden', 'Sign in with your Google account'), button: t(c.locale, 'Weiter', 'Next') };
      front(s, 'browser'); pointIn(s, 'browser', ANCHOR.actionBtn); }, { ms: 4600 });
  typeIntoAi(sc, sc.L('Fertig? Schreib „fertig“ ins Terminal.', 'Done? Write “done” in the terminal.'), t(c.locale, 'fertig', 'done'));
  sc.step(sc.L('Die KI baut die Kampagne nach deinem Plan – PAUSIERT. Noch zeigt Google nichts und es kostet nichts.', 'The AI builds the campaign from your plan – PAUSED. Google shows nothing yet and it costs nothing.'),
    s => { const b = browserOf(s); b.url = 'ads.google.com/aw/campaigns'; b.page = { kind: 'action', title: t(c.locale, 'Suchkampagne · Pausiert', 'Search campaign · Paused'), text: t(c.locale, 'Nur Google-Suche · Budget wie vereinbart', 'Google Search only · budget as agreed'), button: t(c.locale, 'Aktivieren', 'Enable') }; front(s, 'browser'); }, { ms: 4400 });
  aiSays(sc, sc.L('Die KI zeigt dir alles auf einen Blick: Budget, Gebiet, Keywords, Anzeigentexte. Lies es in Ruhe.', 'The AI shows you everything at a glance: budget, area, keywords, ad texts. Read it calmly.'),
    [t(c.locale, '● Kampagne steht (pausiert): Budget wie vereinbart · Gebiet aus dem Plan · 2 Anzeigen · ausschließende Keywords drin. Alles richtig?', '● Campaign is ready (paused): budget as agreed · area from the plan · 2 ads · negative keywords added. All correct?')]);
  sc.step(sc.L('Erst wenn alles stimmt, klickst DU auf „Aktivieren“. Google prüft die Anzeigen dann meist etwa einen Tag.', 'Only when everything is right do YOU click “Enable”. Google then usually reviews the ads for about a day.'),
    s => { const b = browserOf(s); if (b.page.kind === 'action') b.page = { ...b.page, done: t(c.locale, '✓ Aktiv · in Prüfung', '✓ Enabled · under review') }; front(s, 'browser'); pointIn(s, 'browser', ANCHOR.actionBtn, true); }, { ms: 4600 });
  return { title: label, frames: sc.frames };
}

/** Crash course lesson 1: download the chat app, install it, sign in. */
export function demoAppInstall(c: DemoCtx): Demo {
  const app = c.agent === 'claude' ? 'Claude' : 'ChatGPT';
  const site = c.agent === 'claude' ? 'claude.com/download' : 'chatgpt.com/download';
  const sc = scene(c, guideWin(c, '', '', 'command'));
  sc.step(sc.L(`Klick auf den Link „${app} herunterladen“. Die offizielle Download-Seite öffnet sich.`, `Click the link “Download ${app}”. The official download page opens.`),
    s => { const b = browserOf(s); b.url = site; b.tab = app; b.page = { kind: 'download', title: app, button: t(c.locale, `Für ${c.os === 'mac' ? 'macOS' : 'Windows'} herunterladen`, `Download for ${c.os === 'mac' ? 'macOS' : 'Windows'}`) }; pointIn(s, 'browser', ANCHOR.downloadBtn); });
  sc.step(sc.L('Klick auf den Download-Knopf für deinen Computer.', 'Click the download button for your computer.'),
    s => { pointIn(s, 'browser', ANCHOR.downloadBtn, true); }, { ms: 1800 });
  sc.step(sc.L('Oben rechts erscheint der fertige Download. Klick ihn an, um ihn zu öffnen.', 'The finished download appears in the top right. Click it to open it.'),
    s => { browserOf(s).bubble = t(c.locale, `${app} – fertig`, `${app} – done`); pointIn(s, 'browser', ANCHOR.bubble); }, { ms: 3200 });
  if (c.os === 'mac') {
    sc.step(sc.L(`Erscheint ein Fenster mit ${app} und dem Ordner „Programme“: Zieh ${app} mit gedrückter Maustaste auf „Programme“.`, `If a window with ${app} and the “Applications” folder appears: drag ${app} onto “Applications” while holding the mouse button.`),
      s => { point(s, s.cursor, true); browserOf(s).bubble = undefined; s.windows.push({ kind: 'files', id: 'dmg', rect: RECT.dmg, title: app, files: [{ name: app, icon: 'app' }, { name: t(c.locale, 'Programme', 'Applications'), icon: 'folder' }] }); pointIn(s, 'dmg', fileAt(0)); }, { ms: 3800 });
    sc.step(sc.L(`Erscheint ein Fenster mit ${app} und dem Ordner „Programme“: Zieh ${app} mit gedrückter Maustaste auf „Programme“.`, `If a window with ${app} and the “Applications” folder appears: drag ${app} onto “Applications” while holding the mouse button.`),
      s => { s.cursor.carry = app; pointIn(s, 'dmg', fileAt(1)); }, { cont: true, ms: 2200 });
    sc.step(sc.L(`Öffne ${app} mit ⌘ + Leertaste, „${app}“ tippen, Enter.`, `Open ${app} with ⌘ + Space, type “${app}”, Enter.`),
      s => { s.cursor.carry = undefined; removeWin(s, 'dmg'); s.overlay = { kind: 'spotlight', query: app, result: app }; }, { ms: 3400 });
  } else {
    sc.step(sc.L('Fragt Windows, ob die App Änderungen vornehmen darf, klick auf „Ja“. Dann installiert sie sich.', 'If Windows asks whether the app may make changes, click “Yes”. Then it installs itself.'),
      s => { point(s, s.cursor, true); browserOf(s).bubble = undefined; s.overlay = { kind: 'uac', app }; point(s, ANCHOR.uacYes); }, { ms: 3800 });
    sc.step(sc.L('Fragt Windows, ob die App Änderungen vornehmen darf, klick auf „Ja“. Dann installiert sie sich.', 'If Windows asks whether the app may make changes, click “Yes”. Then it installs itself.'),
      s => { point(s, ANCHOR.uacYes, true); }, { cont: true, ms: 1400 });
  }
  sc.step(sc.L(`${app} öffnet sich. Melde dich an oder leg ein Konto an – mit deiner E-Mail-Adresse und den Schritten auf dem Bildschirm.`, `${app} opens. Sign in or create an account – with your email address and the steps on screen.`),
    s => { s.overlay = undefined; const b = browserOf(s); b.url = app; b.tab = app; b.page = { kind: 'action', title: t(c.locale, `Willkommen bei ${app}`, `Welcome to ${app}`), text: t(c.locale, 'Mit E-Mail anmelden', 'Sign in with email'), field: 'du@beispiel.de', button: t(c.locale, 'Weiter', 'Continue') }; front(s, 'browser'); pointIn(s, 'browser', ANCHOR.actionBtn); }, { ms: 4600 });
  sc.step(sc.L('Geschafft: Du siehst ein Eingabefeld. Schreib „Hallo, was kannst du?“ und drück Enter.', 'Done: you see an input box. Write “Hello, what can you do?” and press Enter.'),
    s => { const b = browserOf(s); b.page = { kind: 'action', title: app, text: t(c.locale, 'Wie kann ich helfen?', 'How can I help?'), field: t(c.locale, 'Hallo, was kannst du?', 'Hello, what can you do?'), button: '↑' }; pointIn(s, 'browser', ANCHOR.actionBtn, true); }, { ms: 4200 });
  return { title: t(c.locale, `${app} installieren & anmelden`, `Install ${app} & sign in`), frames: sc.frames };
}

/** Crash course lesson 3: drag a file from Downloads into the chat, ask, get an answer. */
export function demoAttachFile(c: DemoCtx, file: string, question: string, answer: string): Demo {
  const app = c.agent === 'claude' ? 'Claude' : 'ChatGPT';
  const sc = scene(c, guideWin(c, '', '', 'command'));
  sc.step(sc.L(`Öffne die ${app}-App und starte einen neuen Chat.`, `Open the ${app} app and start a new chat.`),
    s => { const b = browserOf(s); b.url = app; b.tab = app; b.page = { kind: 'action', title: app, text: t(c.locale, 'Neuer Chat', 'New chat'), field: ' ', button: '↑' }; });
  sc.step(sc.L(`Öffne den Ordner, in dem die Datei liegt (z. B. „Downloads“), und zieh „${file}“ mit gedrückter Maustaste ins Chatfenster.`, `Open the folder the file is in (e.g. “Downloads”) and drag “${file}” into the chat window while holding the mouse button.`),
    s => { s.windows.push({ kind: 'files', id: 'files2', rect: RECT.files2, title: 'Downloads', files: [{ name: file, icon: file.endsWith('.pdf') ? 'doc' : 'img' }] }); pointIn(s, 'files2', fileAt(0)); }, { ms: 3800 });
  sc.step(sc.L(`Öffne den Ordner, in dem die Datei liegt (z. B. „Downloads“), und zieh „${file}“ mit gedrückter Maustaste ins Chatfenster.`, `Open the folder the file is in (e.g. “Downloads”) and drag “${file}” into the chat window while holding the mouse button.`),
    s => { point(s, s.cursor, true); s.cursor.carry = file; pointIn(s, 'browser', ANCHOR.actionField); }, { cont: true, ms: 2400 });
  sc.step(sc.L('Die Datei hängt jetzt an. Alternativ: auf das Büroklammer- bzw. Plus-Zeichen klicken und die Datei auswählen.', 'The file is now attached. Alternatively: click the paperclip or plus sign and choose the file.'),
    s => { s.cursor.carry = undefined; removeWin(s, 'files2'); const b = browserOf(s); b.page = { kind: 'action', title: app, text: `📎 ${file}`, field: ' ', button: '↑' }; front(s, 'browser'); }, { ms: 3400 });
  sc.step(sc.L('Füge deine Anfrage ein und klick auf den Pfeil zum Senden.', 'Paste your request and click the arrow to send.'),
    s => { const b = browserOf(s); if (b.page.kind === 'action') b.page = { ...b.page, field: question.slice(0, 40) + '…' }; pointIn(s, 'browser', ANCHOR.actionBtn, true); }, { ms: 3600 });
  sc.step(sc.L('Die Antwort erscheint. Prüf Wichtiges (Fristen, Beträge) immer im Original nach.', 'The answer appears. Always check important things (deadlines, amounts) in the original.'),
    s => { const b = browserOf(s); if (b.page.kind === 'action') b.page = { ...b.page, done: answer }; }, { ms: 4800 });
  return { title: t(c.locale, `Datei an ${app} geben: ${file}`, `Give a file to ${app}: ${file}`), frames: sc.frames };
}
