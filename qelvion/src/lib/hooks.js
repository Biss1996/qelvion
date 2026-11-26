import { useEffect, useRef, useState, useCallback } from 'react';

/** Adds .is-visible to elements with .reveal inside the returned ref when they scroll into view. */
export function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const els = root.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-visible')); return; }
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  });
  return ref;
}

/** useState persisted to localStorage (namespaced per demo). Falls back to memory if storage is blocked. */
export function useStored(key, initial) {
  const [val, setVal] = useState(() => {
    try { const raw = localStorage.getItem(key); if (raw) return JSON.parse(raw); } catch { /* ignore */ }
    return typeof initial === 'function' ? initial() : initial;
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* ignore */ } }, [key, val]);
  const reset = useCallback(() => setVal(typeof initial === 'function' ? initial() : initial), []); // eslint-disable-line
  return [val, setVal, reset];
}

export function useMedia(query) {
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const fn = () => setM(mq.matches);
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, [query]);
  return m;
}

export const fmtKES = (n) => 'KES ' + Math.round(n).toLocaleString('en-KE');
export const fmtUSD = (n) => '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 });
export const cx = (...a) => a.filter(Boolean).join(' ');
