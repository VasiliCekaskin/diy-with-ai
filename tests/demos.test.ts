import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ANCHOR, RECT, at, demoBrowserTest, demoChromeCommand, demoChromeDownload, demoChromeExtension, demoGoogleSignIn, demoImages,
  demoInstall, demoInstallPermission, demoLaunch, demoModel, demoOpenTerminal, demoPreview, demoPrompt, demoRestart, demoSignIns,
  demoStart, demoVersionCheck, type Demo, type DemoCtx, type DemoState,
} from '../lib/demos';
import { browserTestPrompt, buildPrompt, codexBrowserPrompt, launchPrompt, previewPrompt, restartOptions, setupPrompt } from '../lib/guide';
import type { Agent, Answered, Domain, Locale, Os } from '../lib/types';

const ctxs: DemoCtx[] = [];
for (const locale of ['de', 'en'] as Locale[]) for (const os of ['mac', 'windows'] as Os[]) for (const agent of ['claude', 'codex'] as Agent[])
  ctxs.push({ locale, os, agent });

function allDemos(c: DemoCtx): Demo[] {
  const s: Answered = { os: c.os, agent: c.agent, installed: 'no', domain: 'want' };
  const demos = [
    demoOpenTerminal(c), demoVersionCheck(c), demoInstall(c), demoStart(c), demoStart(c, 'my-website', false), demoModel(c),
    demoRestart(c, 0), demoRestart(c, 1), demoBrowserTest(c, 'Prompt', browserTestPrompt(c.locale)),
    demoPrompt(c, 'Prompt', setupPrompt(c.locale, s), { replies: ['x'], youType: 'done', doneCaption: 'You are done with this one.' }),
    demoInstallPermission(c), demoSignIns(c), demoImages(c), demoPreview(c, 'Prompt', previewPrompt(c.locale, s)),
    demoGoogleSignIn(c, 'Prompt', buildPrompt(c.locale, s), 'website-seo'),
    ...(['have', 'want', 'later'] as Domain[]).map(d => demoLaunch(c, 'Prompt', launchPrompt(c.locale, { ...s, domain: d }), d)),
  ];
  if (c.agent === 'claude') demos.push(demoChromeDownload(c), demoChromeExtension(c), demoChromeCommand(c));
  else demos.push(demoPrompt(c, 'Prompt', codexBrowserPrompt(c.locale, s)));
  return demos;
}

const everyText = (d: Demo) => JSON.stringify(d);

test('every demo has a title, several steps and a readable caption on every frame', () => {
  for (const c of ctxs) for (const d of allDemos(c)) {
    assert.ok(d.title.length > 3, `${JSON.stringify(c)} title`);
    assert.ok(d.frames.length >= 3, `${d.title} too short`);
    assert.ok(!d.frames[0].cont, `${d.title}: the first frame must start a step`);
    for (const f of d.frames) {
      assert.ok(f.caption.length > 5 && f.caption.length < 200, `${d.title}: caption “${f.caption}”`);
      assert.ok(f.ms >= 800, `${d.title}: frame too fast to read`);
      assert.ok(!/undefined|null|\[object |\$\{/.test(f.caption), `${d.title}: template residue in “${f.caption}”`);
    }
    // a continuation frame keeps the caption of the step it belongs to
    d.frames.forEach((f, i) => { if (f.cont) assert.equal(f.caption, d.frames[i - 1].caption, `${d.title}: cont frame changes caption`); });
  }
});

test('Mac demos never show Windows keys or programs, and the other way round', () => {
  for (const c of ctxs) for (const d of allDemos(c)) {
    const text = everyText(d);
    if (c.os === 'mac') {
      assert.ok(!/Ctrl|Strg|PowerShell|Taskleiste|taskbar|\bF5\b/.test(text), `${d.title} (mac) mentions Windows`);
    } else {
      assert.ok(!/⌘|Command|Finder|Leertaste|space bar/.test(text), `${d.title} (windows) mentions Mac`);
    }
  }
});

test('Claude demos never mention Codex and the other way round', () => {
  for (const c of ctxs) for (const d of allDemos(c)) {
    const text = everyText(d);
    if (c.agent === 'claude') assert.ok(!/Codex|codex|ChatGPT/.test(text), `${d.title} (claude) mentions Codex`);
    else assert.ok(!/Claude/.test(text), `${d.title} (codex) mentions Claude`);
  }
});

test('German demos are German and English demos are English', () => {
  for (const c of ctxs) for (const d of allDemos(c)) {
    const captions = d.frames.map(f => f.caption).join(' ');
    if (c.locale === 'de') assert.match(captions, /\b(Drück|Klick|die|und|das)\b/, `${d.title} not German`);
    else {
      assert.match(captions, /\b(Press|Click|the|and)\b/, `${d.title} not English`);
      assert.doesNotMatch(captions, /\b(Drück|Klick|und|nicht)\b/, `${d.title} has German words`);
    }
  }
});

function inside(state: DemoState) {
  const { x, y } = state.cursor;
  return x >= 0 && x <= 100 && y >= 0 && y <= 100;
}

test('the cursor always stays on the screen, and every click lands on a window or the taskbar', () => {
  for (const c of ctxs) for (const d of allDemos(c)) for (const f of d.frames) {
    assert.ok(inside(f.state), `${d.title}: cursor off screen at “${f.caption}”`);
    if (!f.state.cursor.click || f.state.overlay) continue;
    const { x, y } = f.state.cursor;
    const hit = f.state.windows.some(w => x >= w.rect.x && x <= w.rect.x + w.rect.w && y >= w.rect.y && y <= w.rect.y + w.rect.h)
      || (c.os === 'windows' && y >= 92);
    assert.ok(hit, `${d.title}: click into nothing at “${f.caption}” (${x}, ${y})`);
  }
});

test('the window ids in a frame are unique and pasting always shows something in the terminal', () => {
  for (const c of ctxs) for (const d of allDemos(c)) for (const f of d.frames) {
    const ids = f.state.windows.map(w => w.id);
    assert.equal(new Set(ids).size, ids.length, `${d.title}: duplicate window`);
    if (f.state.keys?.join('') === `${c.os === 'mac' ? '⌘' : c.locale === 'de' ? 'Strg' : 'Ctrl'}V`) {
      const typed = f.state.windows.some(w => w.kind === 'term' && w.input.length > 0);
      assert.ok(typed, `${d.title}: paste shows nothing`);
    }
  }
});

test('long prompts show the collapsed paste placeholder, with an explanation', () => {
  for (const c of ctxs) {
    const d = demoPrompt(c, 'Prompt', setupPrompt(c.locale, { os: c.os, agent: c.agent, installed: 'yes', domain: 'have' }));
    const text = everyText(d);
    assert.match(text, c.agent === 'claude' ? /\[Pasted text #1 \+\d+ lines\]/ : /\[Pasted Content \d+ chars\]/);
    assert.ok(d.frames.some(f => /abgekürzt|shortened/.test(f.caption)), 'placeholder is explained');
  }
});

test('commands are shown in the terminal exactly as on the page', () => {
  for (const c of ctxs) {
    const d = demoStart(c);
    const typed = d.frames.flatMap(f => f.state.windows).filter(w => w.kind === 'term').flatMap(w => w.kind === 'term' ? [w.input, ...w.lines.map(l => l.text)] : []);
    const cmd = c.os === 'mac' ? 'mkdir -p ~/my-website && cd ~/my-website' : 'mkdir -Force ~\\my-website';
    assert.ok(typed.some(t => t.includes(cmd)), `start command not shown for ${JSON.stringify(c)}`);
  }
});

test('there is one restart demo per restart option', () => {
  for (const c of ctxs) assert.equal(restartOptions(c.locale, c.os, c.agent).length, 2);
});

test('the Mac password demo says nothing shows while typing; Windows shows the Yes box', () => {
  for (const c of ctxs) {
    const d = demoInstallPermission(c);
    if (c.os === 'mac') assert.ok(d.frames.some(f => /NICHTS|NOTHING/.test(f.caption)));
    else assert.ok(d.frames.some(f => f.state.overlay?.kind === 'uac'));
  }
});

test('anchors used for clicks are inside their windows', () => {
  for (const p of Object.values(ANCHOR)) assert.ok(p.x >= 0 && p.x <= 100 && p.y >= 0 && p.y <= 100);
  for (const r of Object.values(RECT)) {
    const corner = at(r, { x: 100, y: 100 });
    assert.ok(corner.x <= 100 && corner.y <= 92, 'windows stay above the taskbar');
  }
});
