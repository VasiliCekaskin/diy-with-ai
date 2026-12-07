'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { tr } from '@/lib/i18n';
import type { Locale } from '@/lib/types';

const Resources = createContext<HTMLDivElement | null | undefined>(undefined);

/** Keeps demos beside the current task while retaining their React state and handlers. */
export function TutorialResource({ children }: { children: ReactNode }) {
  const target = useContext(Resources);
  if (target === undefined) return children;
  return target ? createPortal(children, target) : null;
}

export function TutorialLayout({ locale, steps, information, children }: {
  locale: Locale;
  steps: ReactNode;
  information: ReactNode;
  children: ReactNode;
}) {
  const [target, setTarget] = useState<HTMLDivElement | null>(null);
  const [expanded, setExpanded] = useState(true);
  return <Resources.Provider value={target}>
    <div className={`tutorial-layout ${expanded ? '' : 'resources-collapsed'}`}>
      <aside className="tutorial-steps">
        <details open>
          <summary>{tr(locale, 'Schritte dieser Anleitung', 'Steps in this guide')}</summary>
          {steps}
        </details>
      </aside>
      <div className="tutorial-task">{children}</div>
      <aside className="tutorial-resources" aria-label={tr(locale, 'Demos und Informationen', 'Demos and information')}>
        <button type="button" className="resource-toggle" aria-expanded={expanded} aria-controls="tutorial-resources-content" onClick={() => setExpanded(!expanded)}>
          {expanded ? tr(locale, 'Demos & Infos ausblenden', 'Hide demos & information') : tr(locale, 'Demos & Infos öffnen', 'Open demos & information')}
        </button>
        <div id="tutorial-resources-content" hidden={!expanded}>
          <div ref={setTarget} className="resource-items" />
          {information}
        </div>
      </aside>
    </div>
  </Resources.Provider>;
}
