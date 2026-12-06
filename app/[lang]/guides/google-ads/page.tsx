import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AdsGuide } from '@/components/AdsGuide';
import { isLocale, tr } from '@/lib/i18n';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return {
    title: tr(lang, 'Google-Anzeigen (SEA), die Anfragen bringen', 'Google Ads (SEA) that bring inquiries'),
    description: tr(lang,
      'Fertige Prompts für deine KI: eine kleine Google-Suchkampagne planen, mit festem Budget einrichten und jede Woche prüfen, ob sie Anfragen bringt – du entscheidest über jeden Euro.',
      'Ready-made prompts for your AI: plan a small Google Search campaign, set it up with a fixed budget and check every week whether it brings inquiries – you decide about every euro.'),
  };
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <AdsGuide locale={lang} />;
}
