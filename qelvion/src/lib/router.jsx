// A small, dependency-free client router (History API) with path params, links and scroll handling.
// Kept in-house so the marketing pages ship less JavaScript.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const RouterCtx = createContext(null);

function current() {
  return { pathname: window.location.pathname, search: window.location.search, hash: window.location.hash };
}

export function RouterProvider({ children }) {
  const [loc, setLoc] = useState(current);

  useEffect(() => {
    const onPop = () => setLoc(current());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((to, { replace = false } = {}) => {
    const url = new URL(to, window.location.origin);
    if (url.origin !== window.location.origin) { window.location.href = to; return; }
    const same = url.pathname === window.location.pathname && url.search === window.location.search;
    window.history[replace ? 'replaceState' : 'pushState']({}, '', url.pathname + url.search + url.hash);
    setLoc(current());
    requestAnimationFrame(() => {
      if (url.hash) {
        const el = document.getElementById(decodeURIComponent(url.hash.slice(1)));
        if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      }
      if (!same) window.scrollTo(0, 0);
    });
  }, []);

  const value = useMemo(() => ({ ...loc, navigate }), [loc, navigate]);
  return <RouterCtx.Provider value={value}>{children}</RouterCtx.Provider>;
}

export function useRouter() {
  return useContext(RouterCtx);
}

export function useNavigate() {
  return useContext(RouterCtx).navigate;
}

export function useQuery() {
  const { search } = useRouter();
  return useMemo(() => new URLSearchParams(search), [search]);
}

/** Match "/services/:slug" against "/services/web" → { slug: 'web' } ; supports trailing "*" */
export function matchPath(pattern, pathname) {
  const clean = (p) => (p.length > 1 ? p.replace(/\/+$/, '') : p);
  const pp = clean(pattern).split('/');
  const sp = clean(pathname).split('/');
  const params = {};
  for (let i = 0; i < pp.length; i++) {
    if (pp[i] === '*') { params['*'] = sp.slice(i).join('/'); return params; }
    if (sp[i] === undefined) return null;
    if (pp[i].startsWith(':')) params[pp[i].slice(1)] = decodeURIComponent(sp[i]);
    else if (pp[i] !== sp[i]) return null;
  }
  return sp.length === pp.length ? params : null;
}

export function Link({ to, children, onClick, className, target, ...rest }) {
  const { navigate } = useRouter();
  const external = /^(https?:|mailto:|tel:)/.test(to);
  const handle = (e) => {
    onClick?.(e);
    if (e.defaultPrevented || external || target === '_blank') return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(to);
  };
  return (
    <a href={to} onClick={handle} className={className} target={target} rel={external || target === '_blank' ? 'noopener noreferrer' : undefined} {...rest}>
      {children}
    </a>
  );
}

export function NavLink({ to, className, activeClassName = '', children, ...rest }) {
  const { pathname } = useRouter();
  const base = to.split('#')[0];
  const active = base === '/' ? pathname === '/' : pathname.startsWith(base);
  return (
    <Link to={to} className={`${className || ''} ${active ? activeClassName : ''}`} aria-current={active ? 'page' : undefined} {...rest}>
      {children}
    </Link>
  );
}
