import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BasicsGuide } from '@/components/BasicsGuide';
import { isLocale, tr } from '@/lib/i18n';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return {
    title: tr(lang, 'KI-Crashkurs: KI nutzen wie ein Profi – ohne Technik-Ahnung', 'AI crash course: use AI like a pro – no tech skills needed'),
    description: tr(lang,
      'Vier Lektionen zum Mitmachen: Claude oder ChatGPT installieren, richtig fragen, mit eigenen Fotos und Briefen arbeiten und die KI auf deinem Computer einrichten.',
      'Four hands-on lessons: install Claude or ChatGPT, ask the right way, work with your own photos and letters, and set up the AI on your computer.'),
  };
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <BasicsGuide locale={lang} />;
}
