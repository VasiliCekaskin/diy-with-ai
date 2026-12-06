import assert from 'node:assert/strict';
import test from 'node:test';
import { CONTACT_URL, adsGuideUrl, initialGuide, launchPrompt } from '../lib/guide';
import {
  adSubject, adsLaunchPrompt, adsOutcomes, adsQuestions, adsStartCommand, adsStepMeta, adsSteps, initialAdsGuide, isAdsAnswered, landingFile,
  parseSavedAds, planPrompt, prefillAds, weeklyPrompt,
} from '../lib/ads-guide';
import { initialLegalGuide } from '../lib/legal-guide';
import { demoAdsLaunch } from '../lib/demos';
import type { AdsAccount, AdsAnswered, Agent, Locale, Os, Platform } from '../lib/types';

const locales: Locale[] = ['de', 'en'];
const platforms: Platform[] = ['wordpress', 'wix', 'squarespace', 'shopify', 'jimdo', 'webflow', 'code', 'unknown'];
const all: AdsAnswered[] = [];
for (const os of ['mac', 'windows'] as Os[]) for (const agent of ['claude', 'codex'] as Agent[]) for (const account of ['new', 'have'] as AdsAccount[]) {
  all.push({ os, agent, installed: 'yes', site: 'diy', platform: null, account });
  for (const platform of platforms) all.push({ os, agent, installed: 'unsure', site: 'other', platform, account });
}
const builders = { planPrompt, adsLaunchPrompt, weeklyPrompt };
const diy = all[0];

test('every Ads prompt is non-empty, in the right language and has no template residue', () => {
  for (const locale of locales) for (const s of all) for (const [name, build] of Object.entries(builders)) {
    const text = build(locale, s);
    assert.ok(text.length > 300, `${name} ${locale} too short`);
    assert.ok(!/undefined|null|\[object |\$\{/.test(text), `${name} ${locale} has template residue`);
  }
  for (const build of Object.values(builders)) assert.notEqual(build('de', diy), build('en', diy));
  for (const id of adsSteps) for (const locale of locales) assert.ok(adsStepMeta(locale, id).title.length > 2);
});

test('money rules: the human pays, switches on and approves every change', () => {
  for (const s of all) for (const build of Object.values(builders)) {
    const p = build('en', s);
    for (const must of ['payment details, creating the account, accepting terms and switching a campaign on are ALWAYS done by me', 'never change budget, bids, area or keywords without my explicit OK', 'no Display Network', 'don’t turn on AI Max', 'no made-up prices, reviews', 'Don’t promise me inquiries']) {
      assert.ok(p.includes(must), `missing “${must}”`);
    }
    assert.ok(!p.includes(CONTACT_URL), 'the AI never advertises the author – the contact hint lives on the page only');
  }
});

test('plan: interview, budget maths, cookie-free lead counting, match types, RSA limits, stop rule', () => {
  for (const s of all) {
    const p = planPrompt('en', s);
    for (const must of ['ONE offer', '÷ 30.4', 'up to twice', 'We deliberately do NOT add the Google tag', adSubject('en'), 'noindex', 'phrase match', 'exact match', 'no broad match', 'negative keywords', '15 headlines (max 30 characters)', '4 descriptions (max 90 characters)', '“Presence”', 'Maximize clicks', 'stop rule', 'nothing is created in Google Ads yet']) {
      assert.ok(p.includes(must), `missing “${must}” for ${JSON.stringify(s)}`);
    }
  }
  assert.ok(planPrompt('en', diy).includes(`site/${landingFile('en')}`) && planPrompt('en', diy).includes('sitemap.xml'));
  assert.ok(planPrompt('de', diy).includes('site/angebot.html'));
});

test('launch: account by the human, built paused, summary, human switches on', () => {
  const fresh = adsLaunchPrompt('en', all.find(s => s.account === 'new')!);
  assert.ok(fresh.includes('I create the account myself') && fresh.includes('can’t be changed later') && fresh.includes('don’t watch'));
  assert.ok(adsLaunchPrompt('en', all.find(s => s.account === 'have')!).includes('you don’t change anything about them'));
  for (const s of all) {
    const p = adsLaunchPrompt('en', s);
    for (const must of ['Display Network OFF', 'PAUSED', 'pause it immediately', 'summary at a glance', 'I switch the campaign on myself', 'No Google tag', 'call reporting']) assert.ok(p.includes(must), `missing “${must}”`);
  }
});

test('weekly check: cost per suitable inquiry, search terms, honest stop advice, how to cancel', () => {
  for (const s of all) {
    const p = weeklyPrompt('en', s);
    for (const must of ['cost per suitable inquiry', 'Search terms', 'stop rule', 'Cancel my account', 'costs until then are still billed']) assert.ok(p.includes(must), `missing “${must}”`);
  }
});

test('start questions, saved progress and prefill', () => {
  assert.deepEqual(adsQuestions('en', initialAdsGuide().situation).account.options.map(o => o.value), ['new', 'have']);
  const base = { os: 'mac', agent: 'claude', installed: 'yes', site: 'diy', platform: null, account: 'new' } as const;
  assert.ok(isAdsAnswered({ ...base }));
  assert.ok(!isAdsAnswered({ ...base, account: null }));
  assert.ok(!isAdsAnswered({ ...base, site: 'other' }));
  assert.deepEqual(parseSavedAds('x'), initialAdsGuide());
  assert.equal(parseSavedAds({ version: 1, situation: { ...base, account: 'gold' }, step: 'launch', done: [] }).step, 'start');
  assert.equal(parseSavedAds({ version: 1, situation: base, step: 'launch', done: ['plan', 'x'] }).done.join(), 'plan');
  const website = { ...initialGuide(), situation: { os: 'windows' as const, agent: 'codex' as const, installed: 'no' as const, domain: 'have' as const }, done: ['agent' as const, 'launch' as const] };
  assert.deepEqual(prefillAds(website, null, null), { os: 'windows', agent: 'codex', installed: 'yes', site: 'diy', platform: null, account: null });
  const legal = { ...initialLegalGuide(), situation: { os: 'mac' as const, agent: 'claude' as const, installed: 'unsure' as const, site: 'other' as const, platform: 'wix' as const, country: 'de' as const, plan: 'free' as const } };
  assert.deepEqual(prefillAds(null, legal, null), { os: 'mac', agent: 'claude', installed: 'unsure', site: 'other', platform: 'wix', account: null });
});

test('start command, outcomes, cross-links and demo', () => {
  assert.equal(adsStartCommand(diy), 'mkdir -p ~/my-website && cd ~/my-website && claude');
  assert.ok(adsStartCommand(all.find(s => s.platform === 'wix')!).includes('my-ads'));
  assert.ok(adsOutcomes('en', diy).some(o => o.title.includes('MY-WEBSITE.md')));
  assert.ok(launchPrompt('en', { os: 'mac', agent: 'claude', installed: 'yes', domain: 'have' }).includes(adsGuideUrl('en')));
  for (const locale of locales) for (const account of ['new', 'have'] as AdsAccount[]) {
    const s = all.find(x => x.account === account && x.agent === 'codex')!;
    const d = demoAdsLaunch({ locale, os: s.os, agent: 'codex' }, 'Prompt', adsLaunchPrompt(locale, s), account);
    const captions = d.frames.map(f => f.caption).join(' ');
    assert.match(captions, locale === 'de' ? /PAUSIERT/ : /PAUSED/);
    assert.match(captions, locale === 'de' ? /klickst DU/ : /do YOU click/);
    assert.ok(!/Claude/.test(JSON.stringify(d)));
    for (const f of d.frames) assert.ok(f.ms >= 800 && f.caption.length < 200, f.caption);
  }
});
