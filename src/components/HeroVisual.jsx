import { LuCircleCheck, LuTrendingUp, LuShieldCheck, LuZap } from 'react-icons/lu';

// Illustrative product fragments built in HTML/CSS (no stock imagery). Figures are sample demo data.
export default function HeroVisual() {
  const bars = [38, 52, 44, 61, 58, 72, 66, 84, 78, 92, 88, 100];
  return (
    <div className="relative mx-auto h-[440px] w-full max-w-[560px] select-none sm:h-[500px]" aria-hidden="true">
      <div className="absolute inset-8 rounded-full bg-electric/30 blur-[90px]" />

      {/* Dashboard card */}
      <div className="absolute left-0 top-6 w-[86%] rounded-2xl border border-white/10 bg-navy/90 p-5 shadow-2xl backdrop-blur-xl glow sm:top-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" /><span className="h-2.5 w-2.5 rounded-full bg-yellow-400/80" /><span className="h-2.5 w-2.5 rounded-full bg-green-400/80" />
            <span className="ml-2 text-[11px] font-medium text-slate-q">Business Suite · Overview</span>
          </div>
          <span className="rounded-md bg-white/5 px-2 py-0.5 text-[10px] text-slate-q">Demo data</span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[['Revenue', 'KES 1.84M', '+12.4%'], ['Orders', '326', '+8.1%'], ['Invoices due', '14', '−3']].map(([k, v, d]) => (
            <div key={k} className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
              <p className="text-[10px] uppercase tracking-wider text-slate-q">{k}</p>
              <p className="mt-1 font-display text-base font-semibold text-white sm:text-lg">{v}</p>
              <p className="mt-0.5 flex items-center gap-1 text-[10px] text-emerald-400"><LuTrendingUp /> {d}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 flex h-28 items-end gap-1.5 rounded-xl border border-white/5 bg-white/[0.02] p-3">
          {bars.map((h, i) => (
            <div key={i} className="flex-1 rounded-t-[4px] bg-gradient-to-t from-electric/60 to-cyan" style={{ height: `${h}%`, opacity: 0.55 + i * 0.035 }} />
          ))}
        </div>
      </div>

      {/* Phone / M-Pesa card */}
      <div className="absolute bottom-0 right-0 w-[200px] animate-float rounded-[28px] border border-white/15 bg-midnight p-2.5 shadow-2xl sm:w-[220px]">
        <div className="rounded-[22px] bg-gradient-to-b from-navy-2 to-navy p-4">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20" />
          <p className="text-[10px] font-semibold uppercase tracking-widest text-emerald-400">M-PESA</p>
          <p className="mt-2 text-[13px] leading-snug text-white">Pay <b>KES 4,850</b> to <b>QELVION STORE</b>?</p>
          <div className="mt-3 flex gap-1.5">{[0, 1, 2, 3].map((i) => <span key={i} className="h-2 w-2 rounded-full bg-white/70" />)}</div>
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-500/15 px-3 py-2 text-[11px] font-medium text-emerald-300">
            <LuCircleCheck className="h-4 w-4" /> Verified server-side
          </div>
          <p className="mt-2 text-[10px] text-slate-q">Receipt TKL8X2Q9PZ</p>
        </div>
      </div>

      {/* Workflow card */}
      <div className="absolute bottom-10 left-2 w-[250px] rounded-2xl border border-white/10 bg-navy/95 p-4 shadow-2xl backdrop-blur sm:left-6">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-white"><LuZap className="text-cyan" /> FlowSync · order #1042</p>
        <ol className="mt-3 space-y-2">
          {['Check inventory', 'Generate invoice', 'Notify customer'].map((s, i) => (
            <li key={s} className="flex items-center gap-2 text-[11px]">
              <span className={`grid h-4 w-4 place-items-center rounded-full ${i < 2 ? 'bg-cyan text-midnight' : 'border border-cyan/60'}`}>
                {i < 2 && <svg viewBox="0 0 20 20" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="3.5"><path d="m4 10.5 4 4 8-9" /></svg>}
              </span>
              <span className={i < 2 ? 'text-white/85' : 'text-cyan'}>{s}{i === 2 && '…'}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="absolute right-6 top-0 hidden items-center gap-1.5 rounded-full border border-white/10 bg-navy/90 px-3 py-1.5 text-[11px] text-white shadow-xl sm:flex">
        <LuShieldCheck className="text-cyan" /> Secrets stay server-side
      </div>
    </div>
  );
}
