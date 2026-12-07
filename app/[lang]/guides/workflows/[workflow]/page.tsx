import { notFound } from 'next/navigation';
import { isLocale } from '@/lib/i18n';
import { workflowIds, isWorkflowId, workflowNames, workflowGoals, wording } from '@/lib/workflow-guides';
import { WorkflowGuide } from '@/components/WorkflowGuide';

type Params = Promise<{ lang: string; workflow: string }>;
export const dynamicParams = false;
export function generateStaticParams() {
  return workflowIds.map(workflow => ({ workflow }));
}
export async function generateMetadata({ params }: { params: Params }) {
  const { lang, workflow } = await params;
  if (!isLocale(lang) || !isWorkflowId(workflow)) notFound();
  return { title: wording(lang, workflowNames[workflow]), description: wording(lang, workflowGoals[workflow]) };
}
export default async function Page({ params }: { params: Params }) {
  const { lang, workflow } = await params;
  if (!isLocale(lang) || !isWorkflowId(workflow)) notFound();
  return <WorkflowGuide key={workflow + lang} locale={lang} id={workflow} />;
}
