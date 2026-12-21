import { Check, Edit3, Eye, EyeOff, LayoutGrid, List, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Card, Modal, MonthNav, PageTitle } from '../components/ui';
import HabitForm from '../components/HabitForm';
import { useStore } from '../hooks/useStore';
import { useMonth } from '../hooks/useMonth';
import { habitRate, sched } from '../utils/calc';
import { DAYS, dim, key, parse, shortDate } from '../utils/date';
import type { Habit } from '../types';

export default function Habits() {
  const { data, today, toggle, deleteHabit, setActive } = useStore();
  const mo = useMonth(today);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [form, setForm] = useState<Habit | 'new' | null>(null);
  const [del, setDel] = useState<Habit | null>(null);
  const n = dim(mo.y, mo.m);
  const days = Array.from({ length: n }, (_, i) => key(mo.y, mo.m, i + 1));
  const from = days[0], to = days[n - 1];

  const Cell = ({ h, d }: { h: Habit; d: string }) => {
    const ok = sched(h, d) && d <= today; const done = (data.logs[d] || []).includes(h.id);
    const label = d > today ? 'Upcoming' : !h.active ? 'Paused' : !sched(h, d) ? 'Not scheduled' : done ? 'Completed' : 'Not done';
    return (
      <motion.button whileTap={ok ? { scale: 0.75 } : undefined} disabled={!ok} onClick={() => toggle(h.id, d)} title={`${shortDate(d)} — ${label}`} aria-label={`${h.name} ${shortDate(d)} ${label}`}
        className={`flex h-7 w-7 items-center justify-center rounded-lg border ${ok ? 'cursor-pointer hover:brightness-95' : 'cursor-not-allowed opacity-40'} ${d === today ? 'ring-2 ring-accent/60 ring-offset-1 ring-offset-card' : ''}`}
        style={{ borderColor: done ? h.color : 'rgb(var(--line))', background: done ? h.color : sched(h, d) ? 'rgb(var(--card))' : 'rgb(var(--soft))' }}>
        {done && <motion.span initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 18 }}><Check size={15} color="#fff" strokeWidth={3} /></motion.span>}
      </motion.button>
    );
  };
  const Actions = ({ h }: { h: Habit }) => (
    <span className="flex gap-0.5">
      <button className="rounded-lg p-1.5 text-muted hover:bg-soft" onClick={() => setForm(h)} aria-label="Edit"><Edit3 size={14} /></button>
      <button className="rounded-lg p-1.5 text-muted hover:bg-soft" onClick={() => setActive(h.id, !h.active)} aria-label={h.active ? 'Pause' : 'Resume'} title={h.active ? 'Pause habit' : 'Resume habit'}>{h.active ? <EyeOff size={14} /> : <Eye size={14} />}</button>
      <button className="rounded-lg p-1.5 text-muted hover:bg-soft" onClick={() => setDel(h)} aria-label="Delete"><Trash2 size={14} /></button>
    </span>
  );
  return (
    <div>
      <PageTitle title="My Habits" sub="Tap a square to check off a habit. Everything saves instantly.">
        <div className="flex rounded-full border border-line bg-card p-1">
          {([['grid', LayoutGrid, 'Monthly Grid'], ['list', List, 'List View']] as const).map(([v, Icon, l]) => <button key={v} onClick={() => setView(v)} className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${view === v ? 'bg-accent text-white' : 'text-muted'}`}><Icon size={14} />{l}</button>)}
        </div>
        <button className="btn" onClick={() => setForm('new')}><Plus size={16} /> Add Habit</button>
      </PageTitle>
      <div className="mb-4"><MonthNav {...mo} /></div>
      {data.habits.length === 0 ? <Card className="py-12 text-center"><p className="text-4xl">🌱</p><p className="mt-2 text-muted">No habits yet — plant your first one!</p></Card> : view === 'grid' ? (
        <Card className="!p-0">
          <div className="overflow-x-auto">
            <table className="border-separate border-spacing-0 text-sm">
              <thead><tr>
                <th className="sticky left-0 z-10 min-w-[210px] bg-card px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">Habit</th>
                {days.map((d) => <th key={d} className={`px-0.5 pb-2 pt-3 text-center text-[11px] font-semibold ${d === today ? 'text-accent' : 'text-muted'}`}><div>{DAYS[parse(d).getDay()][0]}</div><div className="text-sm text-ink">{+d.slice(8)}</div></th>)}
                <th className="px-4 text-xs text-muted">Done</th>
              </tr></thead>
              <tbody>{data.habits.map((h) => { const r = habitRate(h, data.logs, today, from, to); return (
                <tr key={h.id} className={h.active ? '' : 'opacity-60'}>
                  <td className="sticky left-0 z-10 border-t border-line/60 bg-card px-4 py-2">
                    <div className="flex items-center gap-2"><span className="h-8 w-1.5 rounded-full" style={{ background: h.color }} /><span className="text-lg">{h.emoji}</span>
                      <div className="min-w-0 flex-1"><div className="truncate font-semibold">{h.name}{!h.active && ' (paused)'}</div><div className="text-[11px] text-muted">{h.category}{h.target && ` · ${h.target}`}</div></div><Actions h={h} /></div>
                  </td>
                  {days.map((d) => <td key={d} className="border-t border-line/60 px-0.5 py-2"><Cell h={h} d={d} /></td>)}
                  <td className="whitespace-nowrap border-t border-line/60 px-4 text-center"><div className="font-bold">{r.pct}%</div><div className="text-[11px] text-muted">{r.done}/{r.total}</div></td>
                </tr>); })}</tbody>
            </table>
          </div>
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {data.habits.map((h) => { const r = habitRate(h, data.logs, today, from, to); const todayOk = sched(h, today); return (
            <Card key={h.id} className={h.active ? '' : 'opacity-60'}>
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl text-xl" style={{ background: h.color + '33' }}>{h.emoji}</span>
                <div className="flex-1"><div className="font-semibold">{h.name}{!h.active && ' (paused)'}</div><div className="text-xs text-muted">{h.category} · {h.target || 'No target'} · {h.days.length === 7 ? 'Every day' : h.days.map((d) => DAYS[d]).join(', ')}</div></div>
                <Actions h={h} />
              </div>
              <div className="mt-4 flex items-center gap-3">
                <div className="h-2 flex-1 rounded-full bg-soft"><motion.div className="h-full rounded-full" style={{ background: h.color }} initial={{ width: 0 }} animate={{ width: `${r.pct}%` }} /></div>
                <span className="w-24 text-right text-xs text-muted"><b className="text-ink">{r.pct}%</b> · {r.done}/{r.total} days</span>
              </div>
              <div className="mt-3 flex items-center justify-between"><span className="text-xs text-muted">Today</span>{todayOk ? <Cell h={h} d={today} /> : <span className="text-xs text-muted">Not scheduled</span>}</div>
            </Card>); })}
        </div>
      )}
      <AnimatePresence>
        {form && <HabitForm habit={form === 'new' ? undefined : form} onClose={() => setForm(null)} />}
        {del && <Modal title="Delete habit?" onClose={() => setDel(null)}><p className="text-sm text-muted">“{del.name}” and its check-ins will no longer count. Tip: you can pause a habit instead.</p><div className="mt-5 flex justify-end gap-2"><button className="btn-ghost" onClick={() => setDel(null)}>Cancel</button><button className="btn !bg-red-400" onClick={() => { deleteHabit(del.id); setDel(null); }}>Delete</button></div></Modal>}
      </AnimatePresence>
    </div>
  );
}
