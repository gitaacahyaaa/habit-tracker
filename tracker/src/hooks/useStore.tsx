import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { AppData, Habit, Reward, Settings } from '../types';
import { seed, uid } from '../data/defaults';
import { ACH, completions, evalAchievements, pointsOf, streaks } from '../utils/calc';
import { todayKey } from '../utils/date';

const KEY = 'little-steps:v1';
function load(): AppData {
  const base = seed();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const p = JSON.parse(raw) as AppData; return { ...base, ...p, settings: { ...base.settings, ...p.settings } }; }
  } catch { /* ignore corrupt data */ }
  return base;
}

interface Popup { title: string; emoji: string; desc: string }
interface Store {
  data: AppData; today: string; popup: Popup | null; closePopup: () => void;
  points: { total: number; spent: number; available: number };
  streak: { cur: number; best: number }; totalDone: number;
  toggle: (habitId: string, date: string) => void;
  saveHabit: (h: Omit<Habit, 'id'> & { id?: string }) => void;
  deleteHabit: (id: string) => void; setActive: (id: string, active: boolean) => void;
  saveReward: (r: Omit<Reward, 'id'>) => void; deleteReward: (id: string) => void; redeem: (id: string) => boolean;
  updateSettings: (s: Partial<Settings>) => void; resetAll: () => void; importData: (json: string) => boolean;
}
const Ctx = createContext<Store>(null as unknown as Store);
export const useStore = () => useContext(Ctx);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(load);
  const [popup, setPopup] = useState<Popup | null>(null);
  const tz = data.settings.timezone;
  const [today, setToday] = useState(() => todayKey(tz));

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(data)); }, [data]);
  useEffect(() => {
    setToday(todayKey(tz));
    const t = setInterval(() => setToday(todayKey(tz)), 30000);
    return () => clearInterval(t);
  }, [tz]);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', data.settings.dark);
    document.documentElement.dataset.theme = data.settings.theme;
  }, [data.settings.dark, data.settings.theme]);
  useEffect(() => {
    const ids = evalAchievements(data.habits, data.logs, today, data.settings.weekStart);
    const fresh = ids.filter((i) => !data.achievements[i]);
    if (!fresh.length) return;
    setData((d) => ({ ...d, achievements: { ...d.achievements, ...Object.fromEntries(fresh.map((i) => [i, today])) } }));
    const a = ACH.find((x) => x.id === fresh[0])!;
    setPopup({ title: a.title, emoji: a.emoji, desc: a.desc });
  }, [data.habits, data.logs, data.achievements, today, data.settings.weekStart]);

  const toggle = useCallback((habitId: string, date: string) => {
    if (date > today) return;
    setData((d) => {
      const cur = d.logs[date] || [];
      const next = cur.includes(habitId) ? cur.filter((x) => x !== habitId) : [...cur, habitId];
      const logs = { ...d.logs, [date]: next };
      if (!next.length) delete logs[date];
      return { ...d, logs };
    });
  }, [today]);
  const saveHabit: Store['saveHabit'] = (h) => setData((d) => h.id
    ? { ...d, habits: d.habits.map((x) => (x.id === h.id ? { ...x, ...h, id: x.id } : x)) }
    : { ...d, habits: [...d.habits, { ...h, id: uid() }] });
  const deleteHabit = (id: string) => setData((d) => ({ ...d, habits: d.habits.filter((h) => h.id !== id) }));
  const setActive = (id: string, active: boolean) => setData((d) => ({ ...d, habits: d.habits.map((h) => (h.id === id ? { ...h, active } : h)) }));
  const saveReward: Store['saveReward'] = (r) => setData((d) => ({ ...d, rewards: [...d.rewards, { ...r, id: uid() }] }));
  const deleteReward = (id: string) => setData((d) => ({ ...d, rewards: d.rewards.filter((r) => r.id !== id) }));
  const points = useMemo(() => pointsOf(data, today), [data, today]);
  const redeem = (id: string) => {
    const r = data.rewards.find((x) => x.id === id);
    if (!r || points.available < r.cost) return false;
    setData((d) => ({ ...d, redeemed: [{ id: uid(), rewardId: r.id, name: r.name, emoji: r.emoji, cost: r.cost, date: today }, ...d.redeemed] }));
    return true;
  };
  const updateSettings = (s: Partial<Settings>) => setData((d) => ({ ...d, settings: { ...d.settings, ...s } }));
  const resetAll = () => setData({ ...seed(), habits: [], rewards: [] });
  const importData = (json: string) => {
    try { const p = JSON.parse(json) as AppData; if (!Array.isArray(p.habits) || typeof p.logs !== 'object') return false; setData({ ...seed(), ...p, settings: { ...seed().settings, ...p.settings } }); return true; } catch { return false; }
  };
  const streak = useMemo(() => streaks(data.habits, data.logs, today), [data.habits, data.logs, today]);
  const totalDone = useMemo(() => completions(data.habits, data.logs), [data.habits, data.logs]);

  return <Ctx.Provider value={{ data, today, popup, closePopup: () => setPopup(null), points, streak, totalDone, toggle, saveHabit, deleteHabit, setActive, saveReward, deleteReward, redeem, updateSettings, resetAll, importData }}>{children}</Ctx.Provider>;
}
