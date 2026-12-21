import { useState } from 'react';
import { CATEGORIES, type Habit } from '../types';
import { COLORS } from '../data/defaults';
import { DAYS } from '../utils/date';
import { Modal } from './ui';
import { useStore } from '../hooks/useStore';

const EMOJI = ['📚', '🏃‍♀️', '💻', '💧', '📓', '🧘', '🥗', '💰', '😴', '🎨', '🎧', '🌿'];
const PRESETS: { label: string; days: number[] }[] = [
  { label: 'Every day', days: [0, 1, 2, 3, 4, 5, 6] },
  { label: 'Weekdays', days: [1, 2, 3, 4, 5] },
  { label: 'Weekends', days: [0, 6] },
];

export default function HabitForm({ habit, onClose }: { habit?: Habit; onClose: () => void }) {
  const { saveHabit, today } = useStore();
  const [f, setF] = useState({
    name: habit?.name ?? '', emoji: habit?.emoji ?? '🌱', category: habit?.category ?? CATEGORIES[0], color: habit?.color ?? COLORS[0],
    target: habit?.target ?? '', days: habit?.days ?? [0, 1, 2, 3, 4, 5, 6], startDate: habit?.startDate ?? today, active: habit?.active ?? true,
  });
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));
  const valid = f.name.trim().length > 0 && f.days.length > 0;
  const submit = () => { if (!valid) return; saveHabit({ ...f, name: f.name.trim(), id: habit?.id }); onClose(); };
  const lab = 'mb-1 block text-xs font-semibold uppercase tracking-wide text-muted';
  return (
    <Modal title={habit ? 'Edit Habit' : 'New Habit'} onClose={onClose}>
      <div className="space-y-4">
        <div><label className={lab}>Name</label><input className="input" autoFocus value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Morning stretch" /></div>
        <div><label className={lab}>Icon</label>
          <div className="flex flex-wrap gap-1.5">{EMOJI.map((e) => <button key={e} onClick={() => set('emoji', e)} className={`h-9 w-9 rounded-xl text-lg ${f.emoji === e ? 'bg-soft ring-2 ring-accent' : 'hover:bg-soft'}`}>{e}</button>)}
            <input className="input !w-16 text-center" maxLength={4} value={f.emoji} onChange={(e) => set('emoji', e.target.value)} aria-label="Custom emoji" /></div></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className={lab}>Category</label><select className="input" value={f.category} onChange={(e) => set('category', e.target.value as Habit['category'])}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><label className={lab}>Daily target</label><input className="input" value={f.target} onChange={(e) => set('target', e.target.value)} placeholder="e.g. 20 minutes" /></div>
        </div>
        <div><label className={lab}>Color</label><div className="flex flex-wrap gap-2">{COLORS.map((c) => <button key={c} onClick={() => set('color', c)} style={{ background: c }} className={`h-7 w-7 rounded-full ${f.color === c ? 'ring-2 ring-ink ring-offset-2 ring-offset-card' : ''}`} aria-label={c} />)}</div></div>
        <div><label className={lab}>Frequency</label>
          <div className="mb-2 flex flex-wrap gap-2">{PRESETS.map((p) => <button key={p.label} onClick={() => set('days', p.days)} className="btn-ghost !px-3 !py-1 text-xs">{p.label}</button>)}</div>
          <div className="flex gap-1.5">{DAYS.map((d, i) => <button key={d} onClick={() => set('days', f.days.includes(i) ? f.days.filter((x) => x !== i) : [...f.days, i])} className={`h-9 flex-1 rounded-xl text-xs font-semibold ${f.days.includes(i) ? 'bg-accent text-white' : 'bg-soft text-muted'}`}>{d[0]}</button>)}</div></div>
        <div><label className={lab}>Start date</label><input type="date" className="input" value={f.startDate} onChange={(e) => set('startDate', e.target.value)} /></div>
        <div className="flex justify-end gap-2 pt-2"><button className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn disabled:opacity-40" disabled={!valid} onClick={submit}>{habit ? 'Save changes' : 'Add habit'}</button></div>
      </div>
    </Modal>
  );
}
