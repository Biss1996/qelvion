import { Link } from '../lib/router.jsx';
import { useSeo } from '../lib/seo.js';

export default function NotFound() {
  useSeo({ title: 'Page not found', description: 'The page you were looking for could not be found.', noindex: true });
  return (
    <section className="grid min-h-[70vh] place-items-center bg-midnight px-5 pt-24 text-center text-white">
      <div>
        <p className="font-display text-7xl font-bold text-gradient">404</p>
        <h1 className="mt-4 text-3xl font-bold">This page doesn’t exist</h1>
        <p className="mt-3 text-slate-q">It may have moved. Try one of these instead:</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-primary">Home</Link>
          <Link to="/services" className="btn-ghost">Services</Link>
          <Link to="/demos" className="btn-ghost">Demo Lab</Link>
        </div>
      </div>
    </section>
  );
}
