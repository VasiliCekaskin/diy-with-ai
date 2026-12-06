import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LegalGuide } from '@/components/LegalGuide';
import { isLocale, tr } from '@/lib/i18n';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return {
    title: tr(lang, 'Impressum & Datenschutzerklärung mit eRecht24', 'Impressum & privacy policy with eRecht24'),
    description: tr(lang,
      'Fertige Prompts für deine KI: Website auf Tracker, Cookies und Einbettungen prüfen, Impressum und Datenschutzerklärung mit eRecht24 erstellen und auf jeder Seite verlinken. Keine Rechtsberatung.',
      'Ready-made prompts for your AI: check your website for trackers, cookies and embeds, create an Impressum and privacy policy with eRecht24 and link them on every page. Not legal advice.'),
  };
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <LegalGuide locale={lang} />;
}
