import { CONTACT_URL } from '@/lib/guide';
import { tr } from '@/lib/i18n';
import type { Locale } from '@/lib/types';

/**
 * Honest pointer to professional help in the Ads guide: running ads yourself is possible, but making them
 * reliably bring inquiries is real work. Never inside a prompt – only on the page, so the AI doesn't advertise.
 */
export function ProHelp({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  return (
    <aside className={`pro-help${compact ? ' compact' : ''}`} aria-label={tr(locale, 'Professionelle Hilfe', 'Professional help')}>
      <strong>{tr(locale, 'Ehrlich: Anzeigen sind die schwierigste Anleitung hier.', 'Honestly: ads are the hardest guide here.')}</strong>
      {compact ? null : <p>{tr(locale,
        'Eine Kampagne einzurichten schafft deine KI mit dir. Dass sie wirklich Anfragen bringt statt nur Klicks, braucht Erfahrung: gute Anzeigentexte, die richtigen Suchbegriffe, eine Seite, die überzeugt, und sauberes Messen (mit Einwilligung). Wenn du professionelle Texte willst oder sichergehen möchtest, dass dein Geld Anfragen bringt, melde dich bei mir.',
        'Your AI can set up a campaign with you. Making it actually bring inquiries instead of just clicks takes experience: good ad texts, the right search terms, a page that convinces, and proper measurement (with consent). If you want professional texts or want to be sure your money brings inquiries, get in touch with me.')}</p>}
      <a className="button secondary" href={CONTACT_URL} target="_blank" rel="noreferrer">{tr(locale, 'Kontakt aufnehmen ↗', 'Get in touch ↗')}</a>
    </aside>
  );
}
