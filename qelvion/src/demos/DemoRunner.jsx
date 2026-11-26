import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useState } from 'react';
import { LuArrowLeft, LuRotateCcw, LuSparkles, LuX, LuInfo } from 'react-icons/lu';
import { Link } from '../lib/router.jsx';
import { track } from '../lib/tracking.js';
import { useSeo } from '../lib/seo.js';
import { demoBySlug } from '../content/demos.js';
import { serviceBySlug } from '../content/services.js';
import { QMark } from '../components/Logo.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import NotFound from '../pages/NotFound.jsx';

// Each demo is an independent module with its own state, styles and seed data.
const modules = {
  commerce: lazy(() => import('./commerce/Commerce.jsx')),
  apexbuild: lazy(() => import('./apexbuild/ApexBuild.jsx')),
  suite: lazy(() => import('./suite/Suite.jsx')),
  taskpilot: lazy(() => import('./taskpilot/TaskPilot.jsx')),
  mobile: lazy(() => import('./mobile/Mobile.jsx')),
  flowsync: lazy(() => import('./flowsync/FlowSync.jsx')),
};

const DemoCtx = createContext({ interact: () => {}, slug: '' });
export const useDemo = () => useContext(DemoCtx);

/** Storage key helper: every demo namespaces its data so "Reset" can wipe it cleanly. */
export const demoKey = (slug, k) => `qdemo:${slug}:${k}`;

export default function DemoRunner({ slug }) {
  const meta = demoBySlug[slug];
  const Comp = modules[slug];
  const [epoch, setEpoch] = useState(0);
  const [drawer, setDrawer] = useState(false);
  const [toast, setToast] = useState('');

  useSeo({ title: meta ? `${meta.name} — Live Demo` : 'Demo', description: meta?.tagline || '', path: `/demos/${slug}/app`, noindex: true });
  useEffect(() => { if (meta) track('demo_view', { demo: slug, category: meta.category }); }, [slug]); // eslint-disable-line

  const interact = useCallback((action) => track('demo_interaction', { demo: slug, action }), [slug]);

  const reset = () => {
    Object.keys(localStorage).filter((k) => k.startsWith(`qdemo:${slug}:`)).forEach((k) => localStorage.removeItem(k));
    setEpoch((e) => e + 1);
    setToast('Demo reset to its original sample data');
    setTimeout(() => setToast(''), 2500);
    interact('reset');
  };

  if (!meta || !Comp) return <NotFound />;
  const svc = serviceBySlug[meta.service];

  return (
    <DemoCtx.Provider value={{ interact, slug }}>
      <div className="flex min-h-[100dvh] flex-col">
        {/* Demo bar — always visible so it's clear this is a demonstration */}
        <div className="sticky top-0 z-[55] flex h-12 items-center gap-2 border-b border-white/10 bg-midnight px-2 text-white sm:gap-3 sm:px-4">
          <Link to={`/demos/${slug}`} className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-white/80 hover:bg-white/10 hover:text-white" aria-label="Back to demo details">
            <LuArrowLeft /> <QMark size={20} />
          </Link>
          <span className="hidden truncate font-display text-sm font-semibold sm:inline">{meta.name}</span>
          <span className="flex items-center gap-1 whitespace-nowrap rounded-full bg-amber-400/15 px-2 py-0.5 text-[11px] font-semibold text-amber-300" title="Fictional data. No real payments or customer information.">
            <LuInfo className="h-3 w-3" /> DEMO<span className="hidden md:inline"> · sample data · no real payments</span>
          </span>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <button onClick={reset} className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white/80 hover:bg-white/10 hover:text-white" data-testid="demo-reset">
              <LuRotateCcw /> <span className="hidden sm:inline">Reset demo</span>
            </button>
            <button
              onClick={() => { setDrawer(true); track('demo_cta_click', { demo: slug, location: 'demo_bar' }); }}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-electric px-3 py-1.5 text-xs font-semibold text-white hover:bg-electric-600"
            >
              <LuSparkles /> Build Something Similar
            </button>
          </div>
        </div>

        <div className="relative flex-1">
          <Suspense fallback={<div className="grid h-[70vh] place-items-center"><div className="h-9 w-9 animate-spin rounded-full border-2 border-slate-300 border-t-electric" /></div>}>
            <Comp key={epoch} />
          </Suspense>
        </div>

        {toast && <div className="fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 rounded-xl bg-midnight px-4 py-2.5 text-sm text-white shadow-2xl" role="status">{toast}</div>}

        {drawer && (
          <div className="fixed inset-0 z-[90] flex justify-end bg-black/50 backdrop-blur-sm" onClick={() => setDrawer(false)}>
            <aside className="h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl sm:p-8" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Build something similar">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-widest text-electric">Build Something Similar</p>
                  <h2 className="mt-2 text-2xl font-bold">Want your own {meta.category.toLowerCase()}?</h2>
                  <p className="mt-2 text-slate-600">Tell us about your business. We’ll tailor it to your brand, processes and customers.</p>
                </div>
                <button onClick={() => setDrawer(false)} className="rounded-lg p-2 hover:bg-slate-100" aria-label="Close"><LuX className="h-5 w-5" /></button>
              </div>
              <div className="mt-6"><EnquiryForm service={svc.slug} demo={slug} source={`demo-app:${slug}`} submitLabel="Build Something Similar" /></div>
            </aside>
          </div>
        )}
      </div>
    </DemoCtx.Provider>
  );
}
