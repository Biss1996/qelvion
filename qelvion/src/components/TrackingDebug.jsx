import { useEffect, useState } from 'react';

/** On-page event inspector. Enable with ?q_debug=1 (disable with ?q_debug=0). Use before launching campaigns. */
export default function TrackingDebug() {
  const [on, setOn] = useState(() => { try { return localStorage.getItem('q_debug') === '1'; } catch { return false; } });
  const [events, setEvents] = useState(() => window.__qEvents || []);
  const [min, setMin] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(location.search).get('q_debug') === '0') { try { localStorage.removeItem('q_debug'); } catch { /* */ } setOn(false); }
    const fn = (e) => setEvents((x) => [...x.slice(-49), e.detail]);
    window.addEventListener('q-track', fn);
    return () => window.removeEventListener('q-track', fn);
  }, []);

  if (!on) return null;
  return (
    <div className="fixed left-3 top-20 z-[70] w-[340px] max-w-[calc(100vw-24px)] rounded-xl border border-cyan/30 bg-black/85 font-mono text-[11px] text-green-300 shadow-2xl backdrop-blur">
      <div className="flex items-center justify-between border-b border-white/10 px-3 py-2 text-white">
        <span>Tracking debugger · {events.length}</span>
        <span className="flex gap-2">
          <button onClick={() => setMin((m) => !m)}>{min ? 'expand' : 'min'}</button>
          <button onClick={() => { localStorage.removeItem('q_debug'); setOn(false); }}>close</button>
        </span>
      </div>
      {!min && (
        <ol className="max-h-[50vh] overflow-auto p-2">
          {events.slice().reverse().map((e, i) => (
            <li key={i} className="mb-2 border-b border-white/5 pb-2">
              <span className="text-cyan">{e.at}</span> <b className="text-white">{e.name}</b>
              <div className="text-white/60">id {e.eventId.slice(0, 8)} · consent a:{String(e.consent.analytics)} m:{String(e.consent.marketing)}</div>
              <div className="text-white/60">loaded {Object.entries(e.loaded).filter(([, v]) => v).map(([k]) => k).join(', ') || 'none (no IDs configured or no consent)'}</div>
              {Object.keys(e.params).length > 0 && <div className="break-all">{JSON.stringify(e.params)}</div>}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
