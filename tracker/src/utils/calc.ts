import type { AppData, Habit } from '../types';
import { addDays, dow } from './date';

export const sched = (h: Habit, d: string) => h.active && d >= h.startDate && h.days.includes(dow(d));
export function dayInfo(habits: Habit[], logs: Record<string, string[]>, d: string) {
  const s = habits.filter((h) => sched(h, d));
  const l = logs[d] || [];
  const done = s.filter((h) => l.includes(h.id)).length;
  return { s, total: s.length, done };
}
export type Status = 'future' | 'none' | 'complete' | 'partial' | 'missed' | 'pending';
export function status(habits: Habit[], logs: Record<string, string[]>, d: string, today: string): Status {
  if (d > today) return 'future';
  const i = dayInfo(habits, logs, d);
  if (!i.total) return 'none';
  if (i.done === i.total) return 'complete';
  if (i.done > 0) return 'partial';
  return d === today ? 'pending' : 'missed';
}
export const firstDate = (habits: Habit[]) => (habits.length ? habits.reduce((a, h) => (h.startDate < a ? h.startDate : a), habits[0].startDate) : null);
export function eachDay(from: string, to: string) { const r: string[] = []; let d = from; while (d <= to && r.length < 4000) { r.push(d); d = addDays(d, 1); } return r; }

export function streaks(habits: Habit[], logs: Record<string, string[]>, today: string) {
  const f = firstDate(habits);
  if (!f || f > today) return { cur: 0, best: 0 };
  let run = 0, best = 0;
  for (const d of eachDay(f, today)) {
    const i = dayInfo(habits, logs, d);
    if (!i.total) continue;
    if (i.done === i.total) { run++; best = Math.max(best, run); } else if (d !== today) run = 0;
  }
  return { cur: run, best };
}
export function completions(habits: Habit[], logs: Record<string, string[]>) {
  const ids = new Set(habits.map((h) => h.id));
  return Object.values(logs).reduce((n, l) => n + l.filter((id) => ids.has(id)).length, 0);
}
export function perfectDays(habits: Habit[], logs: Record<string, string[]>, today: string) {
  const f = firstDate(habits); if (!f) return 0;
  return eachDay(f, today).filter((d) => { const i = dayInfo(habits, logs, d); return i.total > 0 && i.done === i.total; }).length;
}
export function habitRate(h: Habit, logs: Record<string, string[]>, today: string, from: string, to: string) {
  const a = from > h.startDate ? from : h.startDate; const b = to < today ? to : today;
  if (a > b) return { done: 0, total: 0, pct: 0 };
  let done = 0, total = 0;
  for (const d of eachDay(a, b)) if (h.days.includes(dow(d))) { total++; if ((logs[d] || []).includes(h.id)) done++; }
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}

export interface Ach { id: string; title: string; emoji: string; desc: string }
export const ACH: Ach[] = [
  { id: 'first', title: 'First Step', emoji: '🌱', desc: 'Complete your very first habit.' },
  { id: 's3', title: '3 Day Streak', emoji: '🌼', desc: 'Complete every habit 3 days in a row.' },
  { id: 's7', title: '7 Day Streak', emoji: '🔥', desc: 'Complete every habit 7 days in a row.' },
  { id: 's14', title: '14 Day Streak', emoji: '🦋', desc: 'Complete every habit 14 days in a row.' },
  { id: 's30', title: '30 Day Consistency', emoji: '👑', desc: 'Complete every habit 30 days in a row.' },
  { id: 'week', title: 'Perfect Week', emoji: '⭐', desc: 'Finish all habits on every day of one calendar week.' },
  { id: 'master', title: 'Habit Master', emoji: '🏆', desc: 'Complete a single habit 21 times.' },
];
export function evalAchievements(habits: Habit[], logs: Record<string, string[]>, today: string, weekStart: number): string[] {
  const out: string[] = [];
  const comp = completions(habits, logs);
  const { best } = streaks(habits, logs, today);
  if (comp >= 1) out.push('first');
  if (best >= 3) out.push('s3');
  if (best >= 7) out.push('s7');
  if (best >= 14) out.push('s14');
  if (best >= 30) out.push('s30');
  const f = firstDate(habits);
  if (f) {
    for (const d of eachDay(f, today)) {
      if (dow(d) !== weekStart || addDays(d, 6) > today) continue;
      if (eachDay(d, addDays(d, 6)).every((x) => { const i = dayInfo(habits, logs, x); return i.total > 0 && i.done === i.total; })) { out.push('week'); break; }
    }
  }
  const counts: Record<string, number> = {};
  Object.values(logs).forEach((l) => l.forEach((id) => (counts[id] = (counts[id] || 0) + 1)));
  if (habits.some((h) => (counts[h.id] || 0) >= 21)) out.push('master');
  return out;
}
export const POINTS = { habit: 10, perfectDay: 20, achievement: 50 };
export function pointsOf(d: AppData, today: string) {
  const total = completions(d.habits, d.logs) * POINTS.habit + perfectDays(d.habits, d.logs, today) * POINTS.perfectDay + Object.keys(d.achievements).length * POINTS.achievement;
  const spent = d.redeemed.reduce((n, r) => n + r.cost, 0);
  return { total, spent, available: Math.max(0, total - spent) };
}
