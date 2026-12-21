import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { monthLabel } from '../utils/date';

export const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }} className={`rounded-3xl border border-line/70 bg-card p-5 shadow-soft ${className}`}>{children}</motion.div>
);
export const PageTitle = ({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div><h1 className="text-4xl font-semibold">{title}</h1>{sub && <p className="mt-1 text-sm text-muted">{sub}</p>}</div>
    <div className="flex flex-wrap items-center gap-2">{children}</div>
  </div>
);
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 p-3 backdrop-blur-sm sm:items-center" onMouseDown={onClose}>
      <motion.div initial={{ y: 30, scale: 0.96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 30, opacity: 0 }} onMouseDown={(e) => e.stopPropagation()} className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl bg-card p-6 shadow-soft">
        <div className="mb-4 flex items-center justify-between"><h2 className="text-2xl font-semibold">{title}</h2><button onClick={onClose} className="rounded-full p-1 hover:bg-soft" aria-label="Close"><X size={18} /></button></div>
        {children}
      </motion.div>
    </motion.div>
  );
}
export function Ring({ value, size = 120, stroke = 12, children }: { value: number; size?: number; stroke?: number; children?: ReactNode }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, v = Math.max(0, Math.min(100, value));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--soft))" strokeWidth={stroke} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--accent))" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - v / 100) }} transition={{ duration: 0.9, ease: 'easeOut' }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children ?? <span className="text-xl font-bold">{Math.round(v)}%</span>}</div>
    </div>
  );
}
export function MonthNav({ y, m, prev, next, goToday }: { y: number; m: number; prev: () => void; next: () => void; goToday: () => void }) {
  return (
    <div className="flex items-center gap-2">
      <button onClick={prev} aria-label="Previous month" className="btn-ghost !p-2"><ChevronLeft size={16} /></button>
      <span className="min-w-[9.5rem] text-center font-display text-xl font-semibold">{monthLabel(y, m)}</span>
      <button onClick={next} aria-label="Next month" className="btn-ghost !p-2"><ChevronRight size={16} /></button>
      <button onClick={goToday} className="btn-ghost">Today</button>
    </div>
  );
}
export function Mascot({ size = 84 }: { size?: number }) {
  return (
    <motion.svg width={size} height={size} viewBox="0 0 100 100" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 3.2, ease: 'easeInOut' }} aria-hidden>
      <path d="M50 22 C46 10 34 8 30 14 C38 14 44 18 48 24 Z" fill="#8FA88B" />
      <path d="M50 22 C54 8 68 6 72 14 C62 14 56 18 52 24 Z" fill="#A9C2A4" />
      <ellipse cx="50" cy="62" rx="32" ry="30" fill="#FBE3E6" />
      <circle cx="40" cy="58" r="3.2" fill="#3E352D" /><circle cx="60" cy="58" r="3.2" fill="#3E352D" />
      <ellipse cx="33" cy="68" rx="5" ry="3" fill="#F3B5BE" /><ellipse cx="67" cy="68" rx="5" ry="3" fill="#F3B5BE" />
      <path d="M44 67 Q50 73 56 67" stroke="#3E352D" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </motion.svg>
  );
}
export const Sparkle = ({ className = '' }: { className?: string }) => (
  <motion.span className={`pointer-events-none absolute select-none text-accent ${className}`} animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.15, 0.8], rotate: [0, 20, 0] }} transition={{ repeat: Infinity, duration: 3 }}>✦</motion.span>
);
