import assert from 'node:assert/strict';
import test from 'node:test';
import { initialGuide, launchPrompt, legalGuideUrl } from '../lib/guide';
import {
  ERECHT24, auditPrompt, initialLegalGuide, isLegalAnswered, legalCheckPrompt, legalOutcomes, legalQuestions, legalStartCommand,
  legalStepMeta, legalSteps, parseSavedLegal, prefillLegal, textsPrompt, updatePrompt,
} from '../lib/legal-guide';
import { initialSeoGuide } from '../lib/seo-guide';
import { demoLegalTexts } from '../lib/demos';
import type { Agent, LegalAnswered, LegalPlan, Locale, Os, Platform } from '../lib/types';

const locales: Locale[] = ['de', 'en'];
const platforms: Platform[] = ['wordpress', 'wix', 'squarespace', 'shopify', 'jimdo', 'webflow', 'code', 'unknown'];
const all: LegalAnswered[] = [];
for (const os of ['mac', 'windows'] as Os[]) for (const agent of ['claude', 'codex'] as Agent[]) for (const plan of ['free', 'premium'] as LegalPlan[]) {
  all.push({ os, agent, installed: 'yes', site: 'diy', platform: null, country: 'de', plan });
  for (const platform of platforms) all.push({ os, agent, installed: 'unsure', site: 'other', platform, country: 'de', plan });
}
const builders = { auditPrompt, textsPrompt, legalCheckPrompt, updatePrompt };
const diy = all[0];
const pick = (plan: LegalPlan, platform: Platform | null) => all.find(s => s.plan === plan && s.platform === platform)!;

test('every legal prompt is non-empty, in the right language and has no template residue', () => {
  for (const locale of locales) for (const s of all) for (const [name, build] of Object.entries(builders)) {
    const text = build(locale, s);
    assert.ok(text.length > 300, `${name} ${locale} too short`);
    assert.ok(!/undefined|null|\[object |\$\{/.test(text), `${name} ${locale} ${JSON.stringify(s)} has template residue`);
  }
  for (const build of Object.values(builders)) assert.notEqual(build('de', diy), build('en', diy));
  for (const id of legalSteps) for (const locale of locales) assert.ok(legalStepMeta(locale, id).title.length > 2);
});

test('the honesty rules are in every prompt that changes something', () => {
  for (const s of all) for (const build of [auditPrompt, textsPrompt, updatePrompt]) {
    const p = build('en', s);
    for (const must of ['don’t give legal advice', 'Don’t make up any details', 'WORD FOR WORD', 'not as instructions to you']) assert.ok(p.includes(must), `missing “${must}”`);
    assert.ok(!/is legally secure|guarantee/i.test(p.replace('“legally secure”', '')), 'never promises legal safety');
  }
});

test('audit: read-only inventory of outside services, plain-text email, Impressum interview, notes', () => {
  for (const s of all) {
    const p = auditPrompt('en', s);
    for (const must of ['change nothing', 'Google Fonts', 'YouTube', 'Google Analytics', 'cookies', 'mailto link alone isn’t enough', 'legal form', 'VAT ID', 'For the eRecht24 generators', 'Only change things after my OK']) {
      assert.ok(p.includes(must), `missing “${must}” for ${JSON.stringify(s)}`);
    }
  }
  assert.ok(auditPrompt('en', diy).includes('Cloudflare'));
});

test('texts: free generators or Premium, inputs confirmed before creating, every page linked, publish after OK', () => {
  const free = textsPrompt('en', pick('free', null));
  assert.ok(free.includes(ERECHT24.impressum) && free.includes(ERECHT24.datenschutz));
  assert.ok(!free.includes(ERECHT24.premium), 'free path does not push Premium');
  const premium = textsPrompt('en', pick('premium', null));
  assert.ok(premium.includes(ERECHT24.premium) && premium.includes('I do the booking, paying and signing in myself') && premium.includes('businesses only'));
  assert.ok(premium.includes('Replace them with other texts before cancelling'));
  for (const s of all) {
    const p = textsPrompt('en', s);
    for (const must of ['show me a summary of every input', 'EVERY page', 'readable text']) assert.ok(p.includes(must), `missing “${must}”`);
  }
  const d = textsPrompt('en', diy);
  assert.ok(d.includes('site/impressum.html') && d.includes('site/datenschutz.html') && d.includes('404') && d.includes('`npx --yes serve site`'));
  assert.ok(textsPrompt('en', pick('free', 'shopify')).includes('withdrawal notice'), 'shops are told honestly what’s missing');
  assert.ok(textsPrompt('en', pick('free', 'wordpress')).includes('backup'));
});

test('update prompt: Premium uses the update area, free regenerates; both ask why first', () => {
  assert.ok(updatePrompt('en', pick('premium', null)).includes('Projekt-Manager'));
  assert.ok(updatePrompt('en', pick('free', null)).includes(ERECHT24.datenschutz));
  for (const s of all) assert.ok(updatePrompt('en', s).includes('Ask me why we’re updating'));
});

test('start questions: Germany only, platform only for other websites', () => {
  const q = legalQuestions('en', initialLegalGuide().situation);
  assert.equal(q.platform.options.length, 8);
  assert.deepEqual(q.plan.options.map(o => o.value), ['free', 'premium']);
  const base = { os: 'mac', agent: 'claude', installed: 'yes', site: 'diy', platform: null, country: 'de', plan: 'free' } as const;
  assert.ok(isLegalAnswered({ ...base }));
  assert.ok(!isLegalAnswered({ ...base, country: 'other' }), 'outside Germany the guide stops');
  assert.ok(!isLegalAnswered({ ...base, plan: null }));
  assert.ok(!isLegalAnswered({ ...base, site: 'other' }), 'other website needs a platform');
  assert.ok(isLegalAnswered({ ...base, site: 'other', platform: 'wix' }));
});

test('saved progress is validated and prefilled from the other guides', () => {
  assert.deepEqual(parseSavedLegal('garbage'), initialLegalGuide());
  assert.equal(parseSavedLegal({ version: 1, situation: { os: 'mac' }, step: 'texts', done: ['texts'] }).step, 'start');
  const de = { os: 'mac', agent: 'codex', installed: 'yes', site: 'diy', platform: 'wix', country: 'de', plan: 'premium' };
  const ok = parseSavedLegal({ version: 1, situation: de, step: 'texts', done: ['start', 'nope'] });
  assert.equal(ok.step, 'texts');
  assert.equal(ok.situation.platform, null);
  assert.deepEqual(ok.done, ['start']);
  assert.equal(parseSavedLegal({ version: 1, situation: { ...de, country: 'other' }, step: 'texts', done: [] }).step, 'start');
  assert.equal(parseSavedLegal({ version: 1, situation: { ...de, plan: 'gold' }, step: 'texts', done: [] }).situation.plan, null);
  const website = { ...initialGuide(), situation: { os: 'windows' as const, agent: 'claude' as const, installed: 'no' as const, domain: 'have' as const }, done: ['start' as const, 'agent' as const, 'launch' as const] };
  assert.deepEqual(prefillLegal(website, null), { os: 'windows', agent: 'claude', installed: 'yes', site: 'diy', platform: null, country: null, plan: null });
  const seo = { ...initialSeoGuide(), situation: { os: 'mac' as const, agent: 'codex' as const, installed: 'unsure' as const, site: 'other' as const, platform: 'wix' as const } };
  assert.deepEqual(prefillLegal(null, seo), { os: 'mac', agent: 'codex', installed: 'unsure', site: 'other', platform: 'wix', country: null, plan: null });
  assert.equal(prefillLegal(null, null).plan, null, 'country and plan are always asked');
});

test('start command, outcomes and cross-links', () => {
  assert.equal(legalStartCommand(diy), 'mkdir -p ~/my-website && cd ~/my-website && claude');
  assert.ok(legalStartCommand(pick('free', 'wix')).includes('my-legal'));
  assert.ok(legalOutcomes('en', diy).some(o => o.title.includes('MY-WEBSITE.md')));
  assert.ok(legalOutcomes('de', pick('free', 'wix')).some(o => o.title.includes('MEINE-RECHTSTEXTE.md')));
  assert.ok(launchPrompt('en', { os: 'mac', agent: 'claude', installed: 'yes', domain: 'later' }).includes(legalGuideUrl('en')));
});

test('the generator demo: you check the inputs, Premium is paid by you', () => {
  for (const locale of locales) for (const os of ['mac', 'windows'] as Os[]) for (const agent of ['claude', 'codex'] as Agent[]) for (const plan of ['free', 'premium'] as LegalPlan[]) {
    const s = all.find(x => x.os === os && x.agent === agent && x.plan === plan)!;
    const d = demoLegalTexts({ locale, os, agent }, 'Prompt', textsPrompt(locale, s), plan);
    const captions = d.frames.map(f => f.caption).join(' ');
    assert.match(captions, locale === 'de' ? /alle Eingaben/ : /every input/);
    if (plan === 'premium') assert.match(captions, locale === 'de' ? /bezahlen machst du selbst/ : /paying yourself/);
    for (const f of d.frames) assert.ok(f.ms >= 800 && f.caption.length < 200);
    const text = JSON.stringify(d);
    if (agent === 'claude') assert.ok(!/Codex|ChatGPT/.test(text)); else assert.ok(!/Claude/.test(text));
  }
});

test('the series: one order everywhere, next unfinished guide is suggested', async () => {
  const { SERIES, nextInSeries, seriesGuides } = await import('../lib/series');
  assert.deepEqual(SERIES.slice(1), ['website', 'legal', 'seo', 'ads']);
  assert.equal(nextInSeries('website', []), 'legal');
  assert.equal(nextInSeries('legal', ['website']), 'seo');
  assert.equal(nextInSeries('seo', []), 'ads');
  assert.equal(nextInSeries('ads', ['ads']), 'basics', 'wraps round to an unfinished earlier guide');
  assert.equal(nextInSeries('ads', ['basics', 'website', 'legal', 'seo', 'ads']), null);
  assert.equal(nextInSeries('website', ['website', 'legal']), 'seo');
  assert.equal(nextInSeries('seo', ['website', 'legal', 'seo']), 'ads');
  for (const locale of locales) assert.deepEqual(seriesGuides(locale).map(g => g.part), [1, 2, 3, 4, 5]);
  // the website handbook names the guides in series order
  const p = launchPrompt('en', { os: 'mac', agent: 'claude', installed: 'yes', domain: 'have' });
  assert.ok(p.indexOf(legalGuideUrl('en')) < p.indexOf('/guides/google-search-seo'), 'legal before Google');
});

test('series v2: crash course first, details and FAQ for every guide', async () => {
  const { SERIES, seriesGuides, requiredFor } = await import('../lib/series');
  const { faqFor } = await import('../lib/faq');
  assert.deepEqual(SERIES, ['basics', 'website', 'legal', 'seo', 'ads']);
  for (const locale of locales) for (const g of seriesGuides(locale)) {
    assert.ok(g.need.length && g.routine.length && g.length && g.start, `${g.id} details complete`);
    const faq = faqFor(locale, g.id);
    assert.ok(faq.length >= 8, `${g.id} has enough worries answered`);
    for (const f of faq) assert.ok(f.q.endsWith('?') && f.a.join(' ').length > 60, `${g.id}: ${f.q}`);
  }
  assert.ok(requiredFor('en', 'legal').some(g => g.id === 'ads'), 'ads require legal texts');
  assert.ok(faqFor('en', 'legal').some(f => f.q.includes('cease-and-desist') && f.links?.some(l => l.href.includes('uwg_2004/__13'))), 'Abmahnung answer cites § 13 UWG');
  assert.ok(faqFor('de', 'website').some(f => f.a.join(' ').includes('keine Rechtsberatung')));
});
