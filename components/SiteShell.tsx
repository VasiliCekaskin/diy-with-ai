import Link from 'next/link';
import { copy, tr } from '@/lib/i18n';
import type { Locale } from '@/lib/types';
import { CertificateLink } from './GuideSeries';
import { WorkflowLibrary } from './WorkflowLibrary';
import { LocaleSwitch } from './LocaleSwitch';
import { GlossaryLinker } from './GlossaryLinker';
import { WhyThis } from './WhyThis';
import { TheDeal } from './TheDeal';
import { Charity } from './Charity';
import { Proof } from './Proof';
import { QuickAnswers } from './QuickAnswers';
import { OpenOnHash, QuestPath } from './Compass';

/** Imprint and privacy policy live on the main domain and cover this subdomain too. */
const MAIN_SITE = 'https://cekask.in';

/** A hardware-store tag: things you make yourself get a label with your name on it. */
export function Mark({ small = false }: { small?: boolean }) {
  return (
    <span className={`brand-mark ${small ? 'small' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 40 40"><path className="tag" d="M9 15 20 5l11 10v18a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2Z" /><circle className="tag-hole" cx="20" cy="14" r="2.6" /><path className="tag-string" d="M20 11.4C21 5 27 2 33 4" /><path className="tag-line" d="M14 24h12M14 29h8" /></svg>
    </span>
  );
}

function Brand({ locale, small = false }: { locale: Locale; small?: boolean }) {
  return <Link className="brand" href={`/${locale}`} aria-label="DIY with AI"><Mark small={small} /><span className="brand-word">DIY</span><span className="brand-with">with AI</span></Link>;
}

export function SiteShell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const c = copy[locale];
  return (
    <>
      <a className="skip-link" href="#main">{tr(locale, 'Zum Inhalt', 'Skip to content')}</a>
      <header className="site-header">
        <div className="header-inner">
          <Brand locale={locale} />
          <nav aria-label={tr(locale, 'Hauptnavigation', 'Main navigation')}>
            <Link href={`/${locale}/guides`}>{c.guides}</Link>
            <Link className="desktop-link" href={`/${locale}#how`}>{c.how}</Link>
            <Link className="desktop-link" href={`/${locale}#about`}>{c.about}</Link>
            <Link href={`/${locale}/glossary`}>{tr(locale, 'Glossar', 'Glossary')}</Link>
          </nav>
          <LocaleSwitch locale={locale} />
        </div>
      </header>
      {children}
      <footer className="site-footer">
        <div className="footer-top">
          <Brand locale={locale} small />
          <p>{c.footer}</p>
          <a href="https://cekask.in" target="_blank" rel="noreferrer">{c.portfolio}</a>
        </div>
        <p className="colophon">{tr(locale,
          'DIY with AI verwendet keine Cookies. Deine Antworten und dein Fortschritt in den Anleitungen werden in diesem Browser gespeichert.',
          'DIY with AI uses no cookies. Your guide answers and progress are saved in this browser.')}</p>
        <div className="footer-bottom">
          <span>{c.privacy}</span>
          <nav className="footer-legal" aria-label={tr(locale, 'Rechtliches', 'Legal')}>
            <a href={`${MAIN_SITE}/${locale}/impressum`}>{c.imprint}</a>
            <a href={`${MAIN_SITE}/${locale}/datenschutz`}>{c.privacyPolicy}</a>
            <Link href={`/${locale}/glossary`}>{tr(locale, 'Glossar', 'Glossary')}</Link>
            <span>© {new Date().getFullYear()} · cekask.in</span>
          </nav>
        </div>
      </footer>
      <GlossaryLinker locale={locale} />
    </>
  );
}

/**
 * Fig. 1: the website as an exploded assembly drawing. Every numbered part is one guide,
 * and the dimension line underneath measures time instead of millimetres.
 */
function ExplodedView({ locale }: { locale: Locale }) {
  const L = (de: string, en: string) => tr(locale, de, en);
  const call = (n: number, x: number, y: number, label: string, anchor: 'start' | 'end' = 'start') => (
    <g className="ev-call">
      <circle cx={x} cy={y} r="11" />
      <text className="ev-num" x={x} y={y + 4} textAnchor="middle">{n}</text>
      <text className="ev-label" x={anchor === 'start' ? x + 18 : x - 18} y={y + 4} textAnchor={anchor}>{label}</text>
    </g>
  );
  return (
    <figure className="exploded">
      <svg viewBox="0 0 590 520" role="img" aria-labelledby="ev-title">
        <title id="ev-title">{L('Zeichnung: Deine Website in fünf Einzelteilen – KI, Website, Rechtstexte, Google und Anzeigen', 'Drawing: your website in five parts – AI, website, legal texts, Google and ads')}</title>
        <defs>
          <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" /></pattern>
          <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10" /></marker>
        </defs>

        {/* leader lines first, so parts sit on top */}
        <g className="ev-leaders">
          <path d="M140 96 L176 150" />
          <path d="M112 404 L196 372" />
          <path d="M452 208 L384 196" />
          <path className="dashed" d="M430 398 L384 330" />
        </g>

        {/* 2 – the website itself */}
        <g className="ev-page">
          <rect x="170" y="118" width="220" height="276" rx="6" />
          <rect className="ev-bar" x="182" y="130" width="196" height="18" rx="9" />
          <text className="ev-mono" x="194" y="143">{L('dein-betrieb.de', 'your-business.com')}</text>
          <text className="ev-head" x="186" y="186">{L('Malerei Weber', 'Weber Painting')}</text>
          <rect className="ev-text" x="186" y="198" width="92" height="4" />
          <rect className="ev-text" x="186" y="208" width="80" height="4" />
          <rect className="ev-text" x="186" y="218" width="88" height="4" />
          <rect className="ev-btn" x="186" y="236" width="74" height="20" rx="3" />
          <text className="ev-btn-text" x="223" y="250" textAnchor="middle">{L('Anfragen', 'Get a quote')}</text>
          <rect className="ev-img" x="290" y="166" width="86" height="92" />
          <rect className="ev-text" x="186" y="282" width="190" height="4" />
          <rect className="ev-text" x="186" y="292" width="170" height="4" />
          <rect className="ev-text" x="186" y="302" width="180" height="4" />
          <line className="ev-rule" x1="182" y1="356" x2="378" y2="356" />
          <text className="ev-mono small" x="196" y="376">Impressum · {L('Datenschutz', 'Privacy')}</text>
        </g>

        {/* 1 – the AI, your tool */}
        <g className="ev-part">
          <rect x="26" y="34" width="122" height="66" rx="5" />
          <text className="ev-mono" x="38" y="62">&gt;_ claude</text>
          <rect className="ev-cursor" x="38" y="72" width="7" height="12" />
        </g>
        {/* 3 – legal texts */}
        <g className="ev-part">
          <path d="M40 372h56l14 14v86H40Z" />
          <path className="ev-fold" d="M96 372v14h14" />
          <text className="ev-para" x="58" y="414">§</text>
          <rect className="ev-text" x="52" y="428" width="44" height="3" />
          <rect className="ev-text" x="52" y="436" width="36" height="3" />
          <rect className="ev-text" x="52" y="444" width="40" height="3" />
        </g>
        {/* 4 – Google */}
        <g className="ev-part">
          <circle cx="476" cy="200" r="24" />
          <line className="ev-handle" x1="493" y1="217" x2="514" y2="238" />
        </g>
        {/* 5 – ads, optional */}
        <g className="ev-part optional">
          <rect x="414" y="398" width="112" height="40" rx="4" />
          <text className="ev-mono" x="428" y="423">{L('Anzeige', 'Sponsored')}</text>
        </g>

        {call(1, 38, 18, L('Die KI – dein Werkzeug', 'The AI – your tool'))}
        {call(2, 398, 108, L('Website – deine Adresse', 'Website – your address'))}
        {call(3, 40, 492, L('Rechtstexte', 'Legal texts'))}
        {call(4, 476, 152, 'Google', 'end')}
        {call(5, 526, 462, L('Anzeigen, optional', 'Ads, optional'), 'end')}

        {/* dimension line: measures time, not size */}
        <g className="ev-dim">
          <line x1="170" y1="404" x2="170" y2="442" />
          <line x1="390" y1="404" x2="390" y2="442" />
          <line className="ev-dim-line" x1="172" y1="434" x2="388" y2="434" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
          <text x="280" y="426" textAnchor="middle">{L('≈ 1 Std. je Teil + KI', '≈ 1 h per part + AI')}</text>
        </g>
      </svg>
      <figcaption>{L('Abb. 1 — Deine Website in Einzelteilen. Jedes Teil ist eine Anleitung. Jedes gehört dir.', 'Fig. 1 — Your website, taken apart. Every part is one guide. Every part is yours.')}</figcaption>
    </figure>
  );
}

function WebsiteArtwork({ locale }: { locale: Locale }) {
  return <div className="artwork" aria-label={tr(locale, 'Illustration: Aus einer Idee wird deine eigene Website', 'Illustration: an idea becomes your own website')} role="img"><div className="artwork-grid"/><div className="art-label"><span className="tiny-spark">✳</span> {tr(locale, 'Deine Idee, nur online.', 'Your idea. Just online.')}</div><div className="browser-art"><div className="browser-bar"><div className="browser-lights"><i/><i/><i/></div><span>{tr(locale, 'dein-business.de', 'your-business.com')}</span><svg viewBox="0 0 16 16" fill="none"><path d="M5 7V5a3 3 0 0 1 6 0v2M4 7h8v6H4Z" stroke="currentColor"/></svg></div><div className="browser-body"><div className="art-mini-nav"><strong>{tr(locale, 'Dein Business', 'Your business')}<span>✳</span></strong><span>•••</span></div><div className="art-web-content"><div><span className="art-kicker">{tr(locale, 'GUTE IDEE. GUT GEMACHT.', 'GOOD IDEA. WELL MADE.')}</span><h3>{tr(locale, 'Hallo,', 'Hello,')}<br/>{tr(locale, 'neue Website.', 'new website.')}</h3><div className="art-text-line"/><div className="art-text-line short"/><div className="art-mini-button">{tr(locale, 'Lernen wir uns kennen', 'Let’s get to know you')}</div></div><div className="art-image"><svg viewBox="0 0 160 190"><path d="M80 15c55 0 62 40 40 67s-9 61-40 88c-31-27-18-61-40-88S25 15 80 15Z" fill="#d6ff70"/><path d="M80 41v116M49 67l31 24 32-25M54 108l26 20 26-19" fill="none" stroke="#233f2a" strokeWidth="3"/></svg></div></div><div className="art-web-footer"><span/><span/><span/></div></div></div><div className="art-sticker"><span>✓</span><div><strong>{tr(locale, 'Selbst gemacht.', 'Made by you.')}</strong><small>{tr(locale, 'Ja, wirklich von dir.', 'Yes, really by you.')}</small></div></div><div className="art-caption">{tr(locale, 'Mit einem klaren Plan und ein bisschen KI.', 'With a clear plan and a little AI.')}</div></div>;
}

export function GuideLibrary({ locale, standalone = false }: { locale: Locale; standalone?: boolean }) {
  const Heading = standalone ? 'h1' : 'h2';
  return (
    <section className={`guide-section page-width ${standalone ? 'standalone-library' : ''}`} id="guides">
      <div className="section-heading">
        <div>
          <Heading>{tr(locale, 'Dein Weg zu mehr Anfragen', 'Your path to more inquiries')}</Heading>
          <p>{tr(locale, 'Fünf Teile, einer nach dem anderen. Jeder bringt dich ein Stück näher an Kund:innen, die dir schreiben.', 'Five parts, one after another. Each brings you a step closer to customers who write to you.')}</p>
        </div>
      </div>
      <CertificateLink locale={locale} />
      <QuestPath locale={locale} />
      <WorkflowLibrary locale={locale} />
      {standalone ? <MoreForCurious locale={locale} /> : null}
    </section>
  );
}

/** Everything detailed, folded away: for people who want to know more, not in everybody's way. */
function MoreForCurious({ locale }: { locale: Locale }) {
  return (
    <section className="curious page-width" aria-labelledby="curious-title">
      <OpenOnHash />
      <h2 id="curious-title">{tr(locale, 'Für Neugierige', 'For the curious')}</h2>
      <details className="curious-item" id="proof-box"><summary>{tr(locale, 'Belege: Wie sichergestellt ist, dass du die Kontrolle behältst', 'Evidence: how it’s ensured that you stay in control')}</summary><Proof locale={locale} /></details>
      <details className="curious-item"><summary>{tr(locale, 'Der Deal: alle Kosten und die Abmachung', 'The deal: all costs and the agreement')}</summary><TheDeal locale={locale} /></details>
      <details className="curious-item"><summary>{tr(locale, 'Vergleich mit Agentur und Website-Baukasten', 'Comparison with an agency and a website builder')}</summary><WhyThis locale={locale} /></details>
      <details className="curious-item"><summary>{tr(locale, 'Gutes tun: Organisationen, die ich unterstütze', 'Doing good: organizations I support')}</summary><Charity locale={locale} /></details>
    </section>
  );
}

/** A round workshop stamp instead of a logo glyph. */
function Stamp({ locale }: { locale: Locale }) {
  const text = tr(locale, 'HANDGEMACHT · MIT KI · EHRLICH · ', 'MADE BY HAND · WITH AI · HONEST · ');
  return (
    <svg className="stamp-svg" viewBox="0 0 120 120" aria-hidden="true">
      <defs><path id="stamp-circle" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0" /></defs>
      <circle cx="60" cy="60" r="56" /><circle cx="60" cy="60" r="33" />
      <text><textPath href="#stamp-circle">{text}</textPath></text>
      <text className="stamp-mid" x="60" y="66" textAnchor="middle">DIY</text>
    </svg>
  );
}

export function Home({ locale }: { locale: Locale }) {
  const c = copy[locale];
  const trust: [string, string][] = [
    [tr(locale, 'Du gibst frei', 'You approve'), 'control'],
    [tr(locale, 'Alles rückgängig machbar', 'Everything undoable'), 'undo'],
    [tr(locale, 'Alles gehört dir', 'Everything belongs to you'), 'accounts'],
    [tr(locale, 'Passwörter nur bei dir', 'Passwords stay with you'), 'secrets'],
    [tr(locale, 'Kein Euro ohne dich', 'Not a cent without you'), 'money'],
  ];
  return (
    <main id="main">
      <section className="hero page-width">
        <div className="hero-copy">
          <h1>{tr(locale, 'Mehr Anfragen für deinen Betrieb.', 'More inquiries for your business.')} <span>{tr(locale, 'Selbst gemacht.', 'Made by you.')}</span></h1>
          <p className="hero-intro">{tr(locale, 'Mit einer eigenen Website, die Kund:innen bei Google finden – Schritt für Schritt mit KI gebaut. Ohne Technik-Kenntnisse.', 'With your own website that customers find on Google – built step by step with AI. No tech skills needed.')}</p>
          <Link className="button primary big" href={`/${locale}/guides/ai-crash-course`}>{tr(locale, 'Jetzt starten', 'Start now')} <span aria-hidden="true">→</span></Link>
          <Link className="text-link hero-skip" href={`/${locale}/guides/business-website`}>{tr(locale, 'KI kenne ich schon – direkt zur Website', 'I know AI already – straight to the website')}</Link>
        </div>
        <WebsiteArtwork locale={locale} />
      </section>
      <GuideLibrary locale={locale} />
      <div className="trust-strip"><div className="page-width">{trust.map(([t, id]) => <a key={id} href={`#proof-${id}`}>{t}</a>)}</div></div>
      <QuickAnswers locale={locale} />
      <section className="how-section" id="how">
        <div className="page-width">
          <div className="section-heading"><div><h2>{c.howTitle} <span className="accent-text">{c.howEnd}</span></h2></div></div>
          <details className="assembly-view"><summary>{tr(locale, "So greifen die Teile ineinander", "See how the pieces fit together")}</summary><ExplodedView locale={locale} /></details>
          <ol className="phase-cards">
            {c.phases.map((title, i) => <li key={title}><span className="phase-num" aria-hidden="true">{i + 1}</span><h3>{title}</h3><p>{c.phaseDescriptions[i]}</p></li>)}
          </ol>
        </div>
      </section>
      <MoreForCurious locale={locale} />
      <section className="about-section page-width" id="about">
        <Stamp locale={locale} />
        <div><h2>{c.aboutTitle}</h2><p>{c.aboutText}</p><a className="text-link" href="https://cekask.in" target="_blank" rel="noreferrer">{c.portfolio}</a></div>
        <aside className="contact-note"><h3>{c.contact}</h3><p>{c.contactSub}</p><a className="button secondary" href="https://cekask.in" target="_blank" rel="noreferrer">{tr(locale, 'Lass uns sprechen', 'Let’s talk')}</a></aside>
      </section>
    </main>
  );
}
