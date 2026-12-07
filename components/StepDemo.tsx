'use client';

import { TutorialResource } from './TutorialLayout';

/* Plays a demo from lib/demos.ts: a simulated screen + one big caption per step.
 * Plays by itself while it's on screen, loops, and can be paused and stepped through by hand.
 * With "reduce motion" switched on it never moves by itself – visitors click through the steps. */

import { useEffect, useMemo, useRef, useState } from 'react';
import { ANCHOR, fileAt, type BrowserWin, type Demo, type DemoState, type FilesWin, type Page, type Pt, type TermWin, type Win } from '@/lib/demos';
import { tr } from '@/lib/i18n';
import type { Locale } from '@/lib/types';

const pos = (p: Pt) => ({ left: `${p.x}%`, top: `${p.y}%` });

/**
 * Small by default so a step doesn't feel crowded: a still preview, the title and the number of steps.
 * A click opens the full player in a dialog (Esc, ✕ or a click outside closes it).
 * `folded` (optional steps) only changes the wording: "if you need it".
 */
export function StepDemo({ locale, demo, folded = false }: { locale: Locale; demo: Demo; folded?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const steps = demo.frames.filter(f => !f.cont).length;
  const seconds = Math.round(demo.frames.reduce((sum, f) => sum + f.ms, 0) / 1000);
  // Preview: the end of the step about two thirds in – usually the most telling picture.
  const preview = useMemo(() => {
    const ends = demo.frames.flatMap((f, n) => (n === demo.frames.length - 1 || !demo.frames[n + 1].cont ? [n] : []));
    return demo.frames[ends[Math.floor(ends.length * 0.66)] ?? 0].state;
  }, [demo]);

  function show() { setOpen(true); dialog.current?.showModal(); }
  function close() { dialog.current?.close(); }

  return (
    <TutorialResource>
      <button type="button" className={`demo-thumb${folded ? ' optional' : ''}`} onClick={show} aria-haspopup="dialog">
        <span className={`demo-stage mini os-${preview.os}`} aria-hidden="true"><Screen state={{ ...preview, cursor: { ...preview.cursor, click: false } }} locale={locale} /><span className="demo-thumb-play">▶</span></span>
        <span className="demo-thumb-text">
          <span className="demo-thumb-kicker">{folded ? tr(locale, 'Falls du es brauchst · Zeig mir, wie das aussieht', 'If you need it · Show me what this looks like') : tr(locale, 'Zeig mir, wie das aussieht', 'Show me what this looks like')}</span>
          <strong>{demo.title}</strong>
          <span className="demo-thumb-meta">{tr(locale, `${steps} Schritte · ca. ${seconds} Sek. · Klicken zum Vergrößern`, `${steps} steps · about ${seconds} sec · click to enlarge`)}</span>
        </span>
      </button>
      <dialog ref={dialog} className="demo-dialog" aria-label={demo.title} onClose={() => setOpen(false)} onClick={e => { if (e.target === e.currentTarget) close(); }}>
        <button type="button" className="demo-close" onClick={close} aria-label={tr(locale, 'Schließen', 'Close')}>✕</button>
        {open ? <DemoPlayer locale={locale} demo={demo} /> : null}
      </dialog>
    </TutorialResource>
  );
}

function DemoPlayer({ locale, demo }: { locale: Locale; demo: Demo }) {
  const { frames } = demo;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const i = Math.min(index, frames.length - 1);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setVisible(true); return; }
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const playing = visible && !paused && !reduced;
  useEffect(() => {
    if (!playing) return;
    const last = i === frames.length - 1;
    const id = window.setTimeout(() => setIndex(last ? 0 : i + 1), frames[i].ms + (last ? 2600 : 0));
    return () => window.clearTimeout(id);
  }, [playing, i, frames]);

  // Step numbers: frames that only continue the previous caption (typing, dragging) share its number.
  const numbers = useMemo(() => {
    let n = 0;
    return frames.map(f => (f.cont ? n : ++n));
  }, [frames]);
  const total = numbers[numbers.length - 1] ?? 0;
  const captions = useMemo(() => frames.filter(f => !f.cont), [frames]);
  const frame = frames[i];

  // Manual stepping shows each step finished: the last frame of its group (typing done, drag dropped).
  const groupEnds = useMemo(() => frames.flatMap((f, n) => (n === frames.length - 1 || !frames[n + 1].cont ? [n] : [])), [frames]);
  function step(dir: 1 | -1) {
    const current = groupEnds.findIndex(end => end >= i);
    const target = (current + dir + groupEnds.length) % groupEnds.length;
    setPaused(true);
    setIndex(groupEnds[target]);
  }

  return (
    <figure className="demo" ref={ref}>
      <div className="demo-head">
        <span className="demo-badge" aria-hidden="true">▶</span>
        <span>{tr(locale, 'So sieht das aus', 'Watch how it’s done')}: <strong>{demo.title}</strong></span>
      </div>
      <div className={`demo-stage os-${frame.state.os}`} aria-hidden="true">
        <Screen state={frame.state} locale={locale} />
        {frame.alt ? <span className="demo-alt">{tr(locale, 'Oder:', 'Or:')}</span> : null}
      </div>
      <figcaption>
        <p className={`demo-caption${frame.alt ? ' alt' : ''}`} aria-live={paused || reduced ? 'polite' : 'off'}>
          <span className="demo-step">{numbers[i]}/{total}</span>
          <span>{frame.caption}</span>
        </p>
        <div className="demo-controls">
          <button type="button" onClick={() => step(-1)} aria-label={tr(locale, 'Vorheriger Schritt', 'Previous step')}>‹</button>
          {reduced
            ? null
            : <button type="button" className="demo-play" onClick={() => setPaused(p => !p)}>{playing ? tr(locale, '❚❚ Pause', '❚❚ Pause') : tr(locale, '▶ Abspielen', '▶ Play')}</button>}
          <button type="button" onClick={() => step(1)} aria-label={tr(locale, 'Nächster Schritt', 'Next step')}>›</button>
          <button type="button" className="demo-restart" onClick={() => { setIndex(0); setPaused(reduced); }}>{tr(locale, '↺ Von vorn', '↺ From the start')}</button>
        </div>
        <ol className="sr-only">{captions.map((f, n) => <li key={n}>{f.caption}</li>)}</ol>
      </figcaption>
    </figure>
  );
}

/* ---------- drawing ---------- */

function Screen({ state, locale }: { state: DemoState; locale: Locale }) {
  const mac = state.os === 'mac';
  const uacYes = tr(locale, 'Ja', 'Yes');
  const uacNo = tr(locale, 'Nein', 'No');
  return (
    <>
      {mac
        ? <div className="d-menubar"><span></span><strong>Finder</strong></div>
        : <><div className="d-taskbar" /><span className="d-start" style={pos(ANCHOR.start)}><i /><i /><i /><i /></span></>}
      {state.windows.map((w, z) => <Window key={w.id} win={w} mac={mac} z={z} />)}
      {state.overlay?.kind === 'spotlight' ? (
        <div className="d-spotlight">
          <div className="d-search">🔍 {state.overlay.query}<b className="d-caret" /></div>
          {state.overlay.result ? <div className="d-result"><span className="d-term-icon">&gt;_</span>{state.overlay.result}</div> : null}
        </div>
      ) : null}
      {state.overlay?.kind === 'start' ? (
        <div className="d-startmenu">
          <div className="d-search">🔍 {state.overlay.query}<b className="d-caret" /></div>
          {state.overlay.result ? <div className="d-result"><span className="d-term-icon ps">&gt;_</span>{state.overlay.result}</div> : <div className="d-tiles">{Array.from({ length: 12 }, (_, n) => <i key={n} />)}</div>}
        </div>
      ) : null}
      {state.overlay?.kind === 'uac' ? (
        <div className="d-uac-dim">
          <div className="d-uac"><p>{tr(locale, 'Möchten Sie zulassen, dass durch diese App Änderungen an Ihrem Gerät vorgenommen werden?', 'Do you want to allow this app to make changes to your device?')}</p><strong>{state.overlay.app}</strong></div>
          <span className="d-btn" style={pos(ANCHOR.uacYes)}>{uacYes}</span>
          <span className="d-btn ghost" style={pos({ x: ANCHOR.uacYes.x + 18, y: ANCHOR.uacYes.y })}>{uacNo}</span>
        </div>
      ) : null}
      {state.keys?.length ? (
        <div className="d-keys">{state.keys.map((k, n) => <span key={n}>{n > 0 && state.keys![0] !== '•' ? <em>+</em> : null}<kbd>{k}</kbd></span>)}</div>
      ) : null}
      <div className={`d-cursor${state.cursor.click ? ' click' : ''}`} style={pos(state.cursor)}>
        <svg viewBox="0 0 16 22" width="100%"><path d="M1 1v17l4.5-4.2 3 6.7 3-1.4-3-6.4H15z" fill="#fff" stroke="#111" strokeWidth="1.4" strokeLinejoin="round" /></svg>
        {state.cursor.carry ? <span className="d-carry">{state.cursor.carry.endsWith('.pdf') ? '📄' : '🖼'} {state.cursor.carry}</span> : null}
      </div>
    </>
  );
}

function Window({ win, mac, z }: { win: Win; mac: boolean; z: number }) {
  const style = { left: `${win.rect.x}%`, top: `${win.rect.y}%`, width: `${win.rect.w}%`, height: `${win.rect.h}%`, zIndex: z + 1 };
  if (win.kind === 'term') return <Terminal win={win} mac={mac} style={style} />;
  if (win.kind === 'files') return <Files win={win} mac={mac} style={style} />;
  return <Browser win={win} mac={mac} style={style} />;
}

function TitleBar({ title, mac, dark }: { title: string; mac: boolean; dark?: boolean }) {
  return (
    <div className={`d-title${dark ? ' dark' : ''}`}>
      {mac ? <span className="d-lights"><i /><i /><i /></span> : null}
      <span className="d-title-text">{title}</span>
      {mac ? null : <span className="d-winbtns" style={{ left: `${ANCHOR.close.x}%` }}>✕</span>}
    </div>
  );
}

function Terminal({ win, mac, style }: { win: TermWin; mac: boolean; style: React.CSSProperties }) {
  return (
    <div className={`d-win d-terminal ${mac ? 'light' : 'dark'}${win.tabs > 1 ? ' has-tabs' : ''}`} style={style}>
      <TitleBar title={win.title} mac={mac} dark={!mac} />
      {win.tabs > 1 ? <div className="d-tabs"><span>{win.title}</span><span className="on">{win.title}</span></div> : null}
      <div className="d-term-body">
        <div className="d-lines">
          {win.lines.map((l, n) => <div key={n} className={`l-${l.kind}`}>{l.text}</div>)}
        </div>
        {win.menu ? (
          <div className="d-menu">
            <div>{win.menu.title}</div>
            {win.menu.items.map((item, n) => <div key={n} className={n === win.menu!.sel ? 'sel' : ''}>{n === win.menu!.sel ? '❯ ' : '  '}{item}</div>)}
          </div>
        ) : win.mode === 'ai' ? (
          <div className="d-ai-input">&gt; {win.input}<b className="d-caret" /></div>
        ) : (
          <div className="d-shell-input">{mac ? 'you@Mac ~ %' : 'PS C:\\Users\\you>'} {win.input}<b className="d-caret" /></div>
        )}
      </div>
    </div>
  );
}

function Browser({ win, mac, style }: { win: BrowserWin; mac: boolean; style: React.CSSProperties }) {
  const page = win.page;
  return (
    <div className="d-win d-browser" style={style}>
      <div className="d-title">
        {mac ? <span className="d-lights"><i /><i /><i /></span> : null}
        <span className="d-tab">{win.tab}</span>
        {mac ? null : <span className="d-winbtns" style={{ left: `${ANCHOR.close.x}%` }}>✕</span>}
      </div>
      <div className="d-toolbar">
        <span className="d-nav">‹ ›</span>
        <span className="d-url">{page.kind === 'site' && page.live ? '🔒 ' : ''}{win.url}</span>
      </div>
      <span className="d-reload" style={pos(ANCHOR.reload)}>↻</span>
      {win.extIcon ? <span className="d-puzzle" style={pos(ANCHOR.puzzle)}>🧩</span> : null}
      <div className="d-page"><PageView page={page} narrow={win.rect.w < 30} /></div>
      {/* Clickable things sit directly on the window, at the same % the cursor uses. */}
      {page.kind === 'guide' && page.link ? <u className="d-link" style={pos(ANCHOR.guideLink)}>{page.link}</u> : null}
      {page.kind === 'guide' && page.label ? <span className={`d-btn${page.copied ? ' ok' : ''}`} style={pos(ANCHOR.copyBtn)}>{page.button}</span> : null}
      {page.kind === 'store' ? <span className="d-btn" style={pos(ANCHOR.storeBtn)}>{page.button}</span> : null}
      {page.kind === 'download' ? <span className="d-btn" style={pos(ANCHOR.downloadBtn)}>{page.button}</span> : null}
      {page.kind === 'action' && page.field !== undefined ? <span className="d-field" style={pos(ANCHOR.actionField)}>{page.field}<b className="d-caret" /></span> : null}
      {page.kind === 'action' ? (page.done
        ? <span className="d-done" style={pos(ANCHOR.actionBtn)}>{page.done}</span>
        : <span className="d-btn" style={pos(ANCHOR.actionBtn)}>{page.button}</span>) : null}
      {win.bubble ? <span className="d-bubble" style={pos(ANCHOR.bubble)}>⬇ {win.bubble}</span> : null}
      {win.dialog ? <>
        <div className="d-dialog"><strong>{win.dialog.title}</strong></div>
        <span className="d-btn ghost top" style={pos({ x: ANCHOR.dialogOk.x - 25, y: ANCHOR.dialogOk.y })}>{win.dialog.cancel}</span>
        <span className="d-btn top" style={pos(ANCHOR.dialogOk)}>{win.dialog.ok}</span>
      </> : null}
      {win.toast ? <div className="d-toast">{win.toast}</div> : null}
      {win.panel ? <>
        <div className="d-panel"><strong>✳ {win.panel.title}</strong></div>
        {win.panel.done ? <span className="d-done top" style={pos(ANCHOR.panelBtn)}>✓</span> : <span className="d-btn top" style={pos(ANCHOR.panelBtn)}>{win.panel.button}</span>}
      </> : null}
    </div>
  );
}

function PageView({ page, narrow }: { page: Page; narrow: boolean }) {
  switch (page.kind) {
    case 'guide':
      return (
        <div className="p-guide">
          <div className="p-brand">DIY <span>with</span> AI</div>
          <i className="p-bar" /><i className="p-bar short" />
          {page.label ? <div className="p-copy"><div className="p-copy-head">{page.label}</div><pre>{page.text}</pre></div> : null}
        </div>
      );
    case 'store':
      return <div className="p-store"><span className="p-store-icon">✳</span><div><strong>{page.name}</strong><small>chromewebstore.google.com</small></div></div>;
    case 'download':
      return <div className="p-center"><span className="p-chrome" /><strong className="p-big">{page.title}</strong></div>;
    case 'example':
      return <div className="p-example"><strong>Example Domain</strong><i className="p-bar" /><i className="p-bar short" /></div>;
    case 'site':
      return (
        <div className={`p-site${narrow ? ' narrow' : ''}`}>
          <div className="p-site-nav"><b>☀</b>{narrow ? <span>☰</span> : <span>· · ·</span>}</div>
          <strong className={page.big ? 'big' : ''}>{page.name}</strong>
          <i className="p-bar" /><i className="p-bar short" />
          <span className="p-site-btn">☎</span>
          {page.legal ? <span className="p-site-legal">Impressum · Datenschutz</span> : null}
        </div>
      );
    case 'action':
      return <div className="p-center p-action"><strong>{page.title}</strong><small>{page.text}</small></div>;
  }
}

function Files({ win, mac, style }: { win: FilesWin; mac: boolean; style: React.CSSProperties }) {
  const icon = { img: '🖼', folder: '📁', app: '🌐', doc: '📄' } as const;
  return (
    <div className="d-win d-files" style={style}>
      <TitleBar title={win.title} mac={mac} />
      {win.files.map((f, n) => (
          <span key={f.name} className="d-file" style={pos(fileAt(n))}>
            <b>{icon[f.icon]}</b>{f.name}
          </span>
      ))}
    </div>
  );
}
