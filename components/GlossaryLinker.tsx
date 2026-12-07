'use client';

/*
 * Turns every mention of a glossary word in the page into a link to its glossary entry.
 *
 * The copy lives in hundreds of inline strings, so this works on the rendered DOM instead of
 * every component. It has to stay safe with React, which keeps references to its own text nodes:
 * - the original text node is never removed: it is shortened to the text before the first hit,
 *   and the links and the rest are inserted after it (React may keep updating or removing it);
 * - when React changes or removes such a node, the nodes we added after it are taken out
 *   and the new text is linked again.
 * Prompts, commands, buttons, form fields, headings h1/h2 and existing links are never touched,
 * so copied prompts stay exactly as written. Links are plain anchors: a full load lands on the
 * entry and highlights it via :target, and guide progress is saved in the browser anyway.
 */

import { useEffect } from 'react';
import { glossaryHref, glossaryMatcher, splitGlossary } from '@/lib/glossary';
import type { Locale } from '@/lib/types';

const SKIP = 'a,button,code,pre,kbd,samp,script,style,textarea,input,select,option,label,summary,h1,h2,svg,nav,header,[contenteditable],[data-no-gloss],.copy-block,.skip-link';

export function GlossaryLinker({ locale }: { locale: Locale }) {
  useEffect(() => {
    const matcher = glossaryMatcher(locale);
    /** Original text node → the nodes we inserted after it. */
    const added = new WeakMap<Text, Node[]>();
    /** Every node we inserted; never linked or reacted to on its own. */
    const ours = new WeakSet<Node>();

    const skip = (node: Node) => {
      const el = node.parentElement;
      return !el || !!el.closest(SKIP);
    };

    function link(text: Text) {
      if (skip(text)) return;
      const value = text.nodeValue ?? '';
      if (!value.trim()) return;
      const own = text.parentElement?.closest<HTMLElement>('[data-gloss-self]')?.dataset.glossSelf;
      const parts = splitGlossary(value, matcher, own);
      if (parts.length === 1 && typeof parts[0] === 'string') return;
      const [first, ...rest] = typeof parts[0] === 'string' ? parts : ['', ...parts];
      const nodes = rest.map(part => {
        if (typeof part === 'string') return document.createTextNode(part);
        const a = document.createElement('a');
        a.className = 'gloss-link';
        a.href = glossaryHref(locale, part.entry.id);
        a.title = part.entry[locale].short;
        a.textContent = part.word;
        return a;
      });
      nodes.forEach(n => ours.add(n));
      text.nodeValue = first as string;
      text.after(...nodes);
      added.set(text, nodes);
    }

    function unlink(text: Text) {
      added.get(text)?.forEach(node => node.parentNode?.removeChild(node));
      added.delete(text);
    }

    /** Link every untouched original text node under root. */
    function run(root: Node) {
      if (ours.has(root)) return;
      if (root.nodeType === Node.TEXT_NODE) { if (!added.has(root as Text)) link(root as Text); return; }
      if (root.nodeType !== Node.ELEMENT_NODE || (root as Element).closest(SKIP)) return;
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const texts: Text[] = [];
      for (let n = walker.nextNode(); n; n = walker.nextNode()) if (!added.has(n as Text) && !ours.has(n) && !ours.has(n.parentNode!)) texts.push(n as Text);
      texts.forEach(link);
    }

    const main = document.body;
    const observer = new MutationObserver(records => {
      const todo = new Set<Node>();
      for (const r of records) {
        if (r.type === 'characterData') {
          const t = r.target as Text;
          if (ours.has(t)) continue;
          if (added.has(t)) unlink(t);
          todo.add(t);
        } else {
          r.removedNodes.forEach(n => { if (n.nodeType === Node.TEXT_NODE && added.has(n as Text)) unlink(n as Text); });
          r.addedNodes.forEach(n => { if (!ours.has(n)) todo.add(n); });
        }
      }
      todo.forEach(n => { if (n.isConnected) run(n); });
      observer.takeRecords(); // drop the records our own edits just produced
    });

    // Wait a frame so hydration has finished before the DOM changes.
    const frame = requestAnimationFrame(() => {
      run(main);
      observer.observe(main, { subtree: true, childList: true, characterData: true });
    });

    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, [locale]);

  return null;
}
