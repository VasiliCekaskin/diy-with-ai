import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale, tr } from '@/lib/i18n';
import { Glossary } from '@/components/Glossary';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return {
    title: tr(lang, 'Glossar', 'Glossary'),
    description: tr(lang, 'Alle Fachwörter aus den Anleitungen in einfachen Worten erklärt.', 'Every technical word from the guides, explained in plain words.'),
  };
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <Glossary locale={lang} />;
}
