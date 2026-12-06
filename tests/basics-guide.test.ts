import assert from 'node:assert/strict';
import test from 'node:test';
import {
  appName, basicsChecks, basicsStartCommand, basicsStepMeta, basicsSteps, checkPrompt, documentPrompt, firstJobPrompt, improvePrompt,
  initialBasicsGuide, interviewPrompt, letterPrompt, parseSavedBasics, photoPrompt, privacySteps, strongPrompt, weakPrompt,
} from '../lib/basics-guide';
import { demoAppInstall, demoAttachFile } from '../lib/demos';
import type { Agent, Locale, Os } from '../lib/types';

const locales: Locale[] = ['de', 'en'];

test('practice prompts exist in both languages and teach the pro habits', () => {
  for (const locale of locales) {
    for (const p of [weakPrompt, strongPrompt, interviewPrompt, improvePrompt, checkPrompt, photoPrompt, letterPrompt, documentPrompt]) assert.ok(p(locale).length > 20);
    assert.ok(strongPrompt(locale).length > weakPrompt(locale).length * 5, 'the strong prompt carries real context');
  }
  assert.match(interviewPrompt('en'), /ask me 5 questions – one at a time/);
  assert.match(checkPrompt('en'), /added or guessed/);
  assert.match(photoPrompt('en'), /\[\?\] after it instead of guessing/);
  assert.match(letterPrompt('en'), /exactly as written/);
  assert.match(firstJobPrompt('en', 'mac'), /Finder/);
  assert.match(firstJobPrompt('en', 'windows'), /File Explorer/);
  assert.match(firstJobPrompt('en', 'mac'), /never give you passwords/);
});

test('self-checks per lesson, privacy steps per app, start command prepares the website folder', () => {
  for (const locale of locales) for (const os of ['mac', 'windows'] as Os[]) for (const agent of ['claude', 'codex'] as Agent[]) {
    for (const id of basicsSteps.slice(1)) {
      const checks = basicsChecks(locale, id, { os, agent });
      assert.ok(checks.length >= 3, `${id} has a self-check`);
      assert.equal(new Set(checks.map(c => c.id)).size, checks.length);
      assert.ok(basicsStepMeta(locale, id).title.length > 5);
    }
    assert.ok(basicsChecks(locale, 'app', { os, agent }).some(c => c.text.includes(appName(agent))));
  }
  assert.match(privacySteps('en', 'codex'), /Improve the model for everyone/);
  assert.equal(basicsStartCommand({ os: 'mac', agent: 'claude' }), 'mkdir -p ~/my-website && cd ~/my-website && claude');
});

test('saved progress is validated, ticks included', () => {
  assert.deepEqual(parseSavedBasics('x'), initialBasicsGuide());
  const ok = parseSavedBasics({ version: 1, situation: { os: 'windows', agent: 'codex' }, step: 'files', done: ['app', 'zzz'], checks: ['app-open', '<script>', 42] });
  assert.equal(ok.step, 'files');
  assert.deepEqual(ok.done, ['app']);
  assert.deepEqual(ok.checks, ['app-open']);
  assert.equal(parseSavedBasics({ version: 1, situation: { os: 'linux' }, step: 'files' }).step, 'start');
});

test('crash-course demos: right app, right OS, readable', () => {
  for (const locale of locales) for (const os of ['mac', 'windows'] as Os[]) for (const agent of ['claude', 'codex'] as Agent[]) {
    const c = { locale, os, agent };
    for (const d of [demoAppInstall(c), demoAttachFile(c, 'note.jpg', photoPrompt(locale), 'ok list')]) {
      const text = JSON.stringify(d);
      assert.ok(text.includes(appName(agent)));
      if (agent === 'claude') assert.ok(!/ChatGPT|Codex/.test(text)); else assert.ok(!/Claude/.test(text));
      if (os === 'mac') assert.ok(!/Strg|Ctrl|PowerShell/.test(text)); else assert.ok(!/⌘|Finder/.test(text));
      assert.ok(!d.frames[0].cont);
      for (const f of d.frames) assert.ok(f.ms >= 800 && f.caption.length > 5 && f.caption.length < 200, f.caption);
    }
  }
});

test('time estimates: every step of every guide has one; pace is gentle; stored data is validated', async () => {
  const { ESTIMATES, paceOf, parseTimeLog, guideRange, stuckPrompt, formatRange } = await import('../lib/timing');
  const { basicsSteps } = await import('../lib/basics-guide');
  const { steps } = await import('../lib/guide');
  const { legalSteps } = await import('../lib/legal-guide');
  const { seoSteps } = await import('../lib/seo-guide');
  const { adsSteps } = await import('../lib/ads-guide');
  const all = { basics: basicsSteps, website: steps, legal: legalSteps, seo: seoSteps, ads: adsSteps } as const;
  for (const [g, ids] of Object.entries(all)) assert.deepEqual(Object.keys(ESTIMATES[g as keyof typeof all]).sort(), [...ids].sort(), `${g} estimates match its steps`);
  assert.equal(paceOf(5 * 60, [10, 20]), 'quick');
  assert.equal(paceOf(15 * 60, [10, 20]), 'onTrack');
  assert.equal(paceOf(25 * 60, [10, 20]), 'takingTime');
  assert.equal(paceOf(31 * 60, [10, 20]), 'stuck');
  assert.equal(paceOf(5 * 60, [1, 3]), 'takingTime', 'small steps still need +10 min before the bar shows');
  assert.equal(paceOf(14 * 60, [1, 3]), 'stuck');
  assert.equal(paceOf(10 * 60, [1, 3]), 'takingTime');
  assert.deepEqual(parseTimeLog({ basics: { app: 120, ask: -4, hack: 9 }, evil: { a: 1 } }), { basics: { app: 120 } });
  assert.deepEqual(parseTimeLog('x'), {});
  assert.ok(guideRange('website')[1] > guideRange('website')[0]);
  const { guideTime } = await import('../lib/timing');
  for (const g of ['basics', 'website', 'legal', 'seo', 'ads'] as const) {
    const x = guideTime(g);
    assert.ok(x.you >= 30 && x.you <= 70, `${g}: about an hour of your own time (${x.you})`);
    assert.ok(x.lo >= 50 && x.hi <= 195, `${g}: 1–3 hours in total (${x.lo}–${x.hi})`);
  }
  assert.match(formatRange('en', [10, 20]), /10–20 min/);
  assert.match(stuckPrompt('en', 'G', 'S', 'https://x'), /one action at a time/);
});

test('charity list: three areas, real https links, both languages, no invented percentage', async () => {
  const { CHARITIES, DONATION_PERCENT } = await import('../lib/charity');
  for (const area of ['animals', 'children', 'poverty']) assert.ok(CHARITIES.filter(c => c.area === area).length >= 3, area);
  for (const c of CHARITIES) {
    assert.ok(c.url.startsWith('https://') && c.donate.startsWith('https://'), c.name);
    assert.ok(c.what[0] !== c.what[1] && c.seal[0].length > 5, c.name);
  }
  assert.equal(DONATION_PERCENT, null, 'the percentage is set by the owner, never guessed');
});

test('recovery: every step of every guide has problems; prompts investigate first and keep the user in control', async () => {
  const { RECOVERY, recoveryPrompt, recoveryMode } = await import('../lib/recovery');
  const { ESTIMATES } = await import('../lib/timing');
  for (const [g, stepsOf] of Object.entries(ESTIMATES)) {
    for (const step of Object.keys(stepsOf)) {
      const list = RECOVERY[g as keyof typeof RECOVERY][step];
      assert.ok(list && list.length >= 1, `${g}/${step} has recovery problems`);
      const ids = list.map(p => p.id);
      assert.equal(new Set(ids).size, ids.length, `${g}/${step} ids unique`);
      for (const p of list) assert.ok(p.checks.length >= 1 && p.label[0] !== p.label[1], `${g}/${step}/${p.id}`);
    }
  }
  const base = { guide: 'website' as const, guideTitle: 'G', stepTitle: 'Tools', url: 'https://x', os: 'mac' as const, agent: 'claude' as const, folder: 'my-website' };
  const acc = RECOVERY.website.accounts.find(p => p.id === 'cloudflare')!;
  const en = recoveryPrompt('en', { ...base, step: 'accounts', problem: acc, userText: 'I have created the account but it still won’t work' });
  assert.match(en, /Find the cause yourself first/);
  assert.match(en, /wrangler@latest whoami/);
  assert.match(en, /“I have created the account but it still won’t work”/);
  assert.match(en, /ONE step at a time/);
  assert.match(en, /never show tokens/);
  assert.match(en, /~\/my-website/);
  const chat = recoveryPrompt('de', { ...base, step: 'agent', problem: null, userText: 'x'.repeat(900) });
  assert.equal(recoveryMode('website', 'agent'), 'chat');
  assert.match(chat, /Screenshot/);
  assert.ok(!chat.includes('x'.repeat(601)), 'user text is capped');
  assert.ok(!/cekask/.test(en + chat), 'no sales link inside prompts');
});

test('proof: every quoted sentence really appears in the prompt it cites, in both languages', async () => {
  const { RULES, SOURCES } = await import('../lib/proof');
  assert.ok(RULES.length >= 8);
  const ids = RULES.map(r => r.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const r of RULES) {
    assert.ok(r.proof.length >= 1, `${r.id} has evidence`);
    for (const p of r.proof) {
      assert.ok(SOURCES[p.from].text('de').includes(p.quote[0]), `${r.id}: DE quote missing in ${p.from}: ${p.quote[0]}`);
      assert.ok(SOURCES[p.from].text('en').includes(p.quote[1]), `${r.id}: EN quote missing in ${p.from}: ${p.quote[1]}`);
    }
  }
});

test('proof checklist: every rule has a "you can" line and https sources', async () => {
  const { RULES, linkUrl } = await import('../lib/proof');
  for (const r of RULES) {
    assert.ok(r.can && r.can[0] !== r.can[1], r.id);
    assert.ok(r.learn.length >= 1, `${r.id} has sources`);
    for (const l of r.learn) for (const loc of ['de', 'en'] as const) assert.match(linkUrl(loc, l), /^https:\/\//);
  }
});

test('every step answers why / what happens on my computer / how I stay in control', async () => {
  const { STEP_HELP, QUESTS } = await import('../lib/quest');
  const { STEP_TIME } = await import('../lib/timing');
  for (const [guide, steps] of Object.entries(STEP_TIME)) {
    assert.ok(QUESTS[guide as keyof typeof QUESTS], guide);
    for (const step of Object.keys(steps)) {
      const h = STEP_HELP[guide as keyof typeof STEP_HELP][step];
      assert.ok(h, `${guide}/${step}`);
      for (const k of ['why', 'computer', 'control', 'done'] as const) assert.ok(h[k][0] && h[k][1], `${guide}/${step}.${k}`);
    }
  }
});
