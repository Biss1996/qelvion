import { lazy, Suspense, useEffect } from 'react';
import { matchPath, useRouter } from './lib/router.jsx';
import { track } from './lib/tracking.js';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import ConsentBanner from './components/ConsentBanner.jsx';
import WhatsAppFloat from './components/WhatsApp.jsx';
import TrackingDebug from './components/TrackingDebug.jsx';
import Home from './pages/Home.jsx';
import { ServicesIndex, ServicePage } from './pages/Services.jsx';
import { DemoLab, DemoDetail } from './pages/Demos.jsx';
import MpesaPage from './pages/Mpesa.jsx';
import MarketPage from './pages/Market.jsx';
import CampaignPage from './pages/Campaign.jsx';
import About from './pages/About.jsx';
import Contact from './pages/Contact.jsx';
import ThankYou from './pages/ThankYou.jsx';
import { Privacy, Terms } from './pages/Legal.jsx';
import NotFound from './pages/NotFound.jsx';

// Heavy, independent areas are code-split: each demo and the admin load only when opened.
const DemoRunner = lazy(() => import('./demos/DemoRunner.jsx'));
const Admin = lazy(() => import('./pages/admin/Admin.jsx'));

const routes = [
  { path: '/', el: () => <Home /> },
  { path: '/services', el: () => <ServicesIndex /> },
  { path: '/services/:slug', el: (p) => <ServicePage slug={p.slug} /> },
  { path: '/demos', el: () => <DemoLab /> },
  { path: '/demos/:slug', el: (p) => <DemoDetail slug={p.slug} /> },
  { path: '/demos/:slug/app', el: (p) => <DemoRunner slug={p.slug} />, chrome: 'none' },
  { path: '/mpesa-integration', el: () => <MpesaPage /> },
  { path: '/solutions/:slug', el: (p) => <MarketPage slug={p.slug} /> },
  { path: '/lp/:slug', el: (p) => <CampaignPage slug={p.slug} />, chrome: 'minimal' },
  { path: '/about', el: () => <About /> },
  { path: '/contact', el: () => <Contact /> },
  { path: '/thank-you', el: () => <ThankYou /> },
  { path: '/privacy', el: () => <Privacy /> },
  { path: '/terms', el: () => <Terms /> },
  { path: '/admin/*', el: () => <Admin />, chrome: 'none' },
  { path: '/admin', el: () => <Admin />, chrome: 'none' },
];

function resolve(pathname) {
  for (const r of routes) {
    const params = matchPath(r.path, pathname);
    if (params) return { ...r, params };
  }
  return { el: () => <NotFound />, params: {} };
}

const Loading = () => (
  <div className="grid min-h-screen place-items-center bg-midnight">
    <div className="h-10 w-10 animate-spin rounded-full border-2 border-cyan/30 border-t-cyan" role="status" aria-label="Loading" />
  </div>
);

export default function App() {
  const { pathname } = useRouter();
  const route = resolve(pathname);

  useEffect(() => {
    if (!pathname.startsWith('/admin')) track('page_view');
  }, [pathname]);

  const page = <Suspense fallback={<Loading />}>{route.el(route.params)}</Suspense>;

  if (route.chrome === 'none') return <>{page}{!pathname.startsWith('/admin') && <ConsentBanner />}</>;
  if (route.chrome === 'minimal') return <>{page}<ConsentBanner /><WhatsAppFloat /><TrackingDebug /></>;

  return (
    <>
      <Header />
      <main id="main">{page}</main>
      <Footer />
      <WhatsAppFloat />
      <ConsentBanner />
      <TrackingDebug />
    </>
  );
}
