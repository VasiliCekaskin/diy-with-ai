import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { glossary, glossaryGroups, glossaryMatcher, splitGlossary } from '../lib/glossary';
import type { Locale } from '../lib/types';

const locales: Locale[] = ['de', 'en'];
const hits = (locale: Locale, text: string) =>
  splitGlossary(text, glossaryMatcher(locale)).flatMap(p => (typeof p === 'string' ? [] : [`${p.word}→${p.entry.id}`]));

test('entries are unique, complete and in a known group', () => {
  const ids = glossary.map(e => e.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const e of glossary) {
    assert.match(e.id, /^[a-z0-9-]+$/, e.id);
    assert.ok(e.group in glossaryGroups, e.id);
    for (const l of locales) {
      assert.ok(e[l].term.trim() && e[l].short.trim(), `${e.id}/${l}`);
      assert.ok(e[l].match.length > 0, `${e.id}/${l} needs a match word`);
    }
  }
});

test('no word links to two entries', () => {
  for (const l of locales) {
    const seen = new Map<string, string>();
    for (const e of glossary) for (const w of e[l].match) {
      const key = w === w.toLowerCase() ? w : `=${w}`;
      assert.ok(!seen.has(key) || seen.get(key) === e.id, `${l}: "${w}" is in ${seen.get(key)} and ${e.id}`);
      seen.set(key, e.id);
    }
  }
});

test('every entry is actually mentioned somewhere in the site copy', () => {
  const read = (dir: string) => readdirSync(dir).filter(f => /\.tsx?$/.test(f) && f !== 'glossary.ts' && f !== 'Glossary.tsx').map(f => readFileSync(`${dir}/${f}`, 'utf8')).join('\n');
  const copy = read('lib') + read('components');
  for (const l of locales) {
    const matcher = glossaryMatcher(l);
    const found = new Set(splitGlossary(copy, matcher).flatMap(p => (typeof p === 'string' ? [] : [p.entry.id])));
    for (const e of glossary) assert.ok(found.has(e.id), `${l}: no mention of ${e.id} (${e[l].match.join(', ')})`);
  }
});

test('word boundaries and the case rule', () => {
  assert.deepEqual(hits('de', 'Deine Domain und der Domainname'), ['Domain→domain']);
  assert.deepEqual(hits('de', 'Die DNS-Einträge und der KI-Agent'), ['DNS→dns', 'KI→ai']);
  assert.deepEqual(hits('de', 'Kein Cookie-Banner, keine Cookies'), ['Cookie-Banner→cookie-banner', 'Cookies→cookie']);
  assert.deepEqual(hits('de', 'Auf GitHub liegt dein Git-Verlauf'), ['GitHub→github', 'Git→git']);
  assert.deepEqual(hits('de', 'ein prompt klein geschrieben, ein Prompt groß'), ['Prompt→prompt']);
  assert.deepEqual(hits('en', 'Paste the Prompt. Each prompt counts.'), ['Prompt→prompt', 'prompt→prompt']);
  assert.deepEqual(hits('en', 'AI helps, but said is not AI-free; Claude Code runs in the terminal.'), ['AI→ai', 'AI→ai', 'Claude Code→claude-code', 'terminal→terminal']);
  assert.deepEqual(hits('en', 'Leads come in; that will lead to more work.'), ['Leads→lead']);
});

test('splitting keeps the text intact and can skip one entry', () => {
  const text = 'Die Sitemap hilft Google, die SEO und deine Domain.';
  const parts = splitGlossary(text, glossaryMatcher('de'));
  assert.equal(parts.map(p => (typeof p === 'string' ? p : p.word)).join(''), text);
  assert.deepEqual(splitGlossary(text, glossaryMatcher('de'), 'seo').flatMap(p => (typeof p === 'string' ? [] : [p.entry.id])), ['sitemap', 'domain']);
});
