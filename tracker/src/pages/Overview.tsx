import { Check, Plus, Flame, Target, ListChecks, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, Mascot, Ring, Sparkle } from '../components/ui';
import HabitForm from '../components/HabitForm';
import { useStore } from '../hooks/useStore';
import { QUOTES } from '../data/defaults';
import { ACH, dayInfo, sched } from '../utils/calc';
import { DAYS, addDays, dim, hourIn, key, longDate, parse } from '../utils/date';
import type { Page } from '../types';

export default function Overview({ go }: { go: (p: Page) => void }) {
  const { data, today, streak, totalDone, points, toggle } = useStore();
  const [adding, setAdding] = useState(false);
  const [q, setQ] = useState(() => new Date().getDate() % QUOTES.length);
  useEffect(() => { const t = setInterval(() => setQ((i) => (i + 1) % QUOTES.length), 12000); return () => clearInterval(t); }, []);
  const h = hourIn(data.settings.timezone);
  const greet = h < 12 ? 'Good Morning' : h < 18 ? 'Good Afternoon' : 'Good Evening';
  const active = data.habits.filter((x) => x.active);
  const todays = data.habits.filter((x) => sched(x, today));
  const doneToday = todays.filter((x) => (data.logs[today] || []).includes(x.id)).length;
  const pctToday = todays.length ? (doneToday / todays.length) * 100 : 0;
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(today, i - 6); const info = dayInfo(data.habits, data.logs, d);
    return { day: DAYS[parse(d).getDay()], pct: info.total ? Math.round((info.done / info.total) * 100) : 0 };
  });
  const [y, m] = today.split('-').map(Number);
  let mt = 0, md = 0;
  for (let d = 1; d <= dim(y, m - 1); d++) { const k = key(y, m - 1, d); if (k > today) break; const i = dayInfo(data.habits, data.logs, k); mt += i.total; md += i.done; }
  const mpct = mt ? (md / mt) * 100 : 0;
  const recent = Object.entries(data.achievements).sort((a, b) => b[1].localeCompare(a[1])).slice(0, 3);
  const upcoming = [...data.rewards].filter((r) => r.cost > points.available).sort((a, b) => a.cost - b.cost).slice(0, 3);
  const stats = [
    { label: 'Active Habits', v: active.length, icon: ListChecks, tint: 'bg-soft' },
    { label: "Today's Progress", v: `${doneToday}/${todays.length}`, icon: Target, tint: 'bg-[#FBE3E6] dark:bg-[#4a3a3c]' },
    { label: 'Current Streak', v: `${streak.cur}d`, icon: Flame, tint: 'bg-[#FAF1D2] dark:bg-[#4a4533]' },
    { label: 'Total Completed', v: totalDone, icon: Trophy, tint: 'bg-[#EFE5DA] dark:bg-[#453d36]' },
  ];
  return (
    <div>
      <div className="relative mb-6 flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-3xl bg-soft p-6">
        <Sparkle className="right-40 top-4 text-lg" /><Sparkle className="bottom-3 left-1/2 text-sm" />
        <div className="flex items-center gap-4">
          <Mascot />
          <div>
            <p className="text-sm text-muted">{longDate(today)}</p>
            <h1 className="text-4xl font-semibold">{greet}, {data.settings.name}!</h1>
            <AnimatePresence mode="wait"><motion.p key={q} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-1 text-sm text-muted">{QUOTES[q]}</motion.p></AnimatePresence>
          </div>
        </div>
        <button className="btn" onClick={() => setAdding(true)}><Plus size={16} /> Add New Habit</button>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}><div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-2xl ${s.tint}`}><s.icon size={18} /></div><div className="text-3xl font-bold">{s.v}</div><div className="text-xs text-muted">{s.label}</div></Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-2xl font-semibold">Today's Habits</h2><button className="text-xs font-semibold text-accent" onClick={() => go('habits')}>Open tracker →</button></div>
          {todays.length === 0 ? <p className="py-6 text-center text-sm text-muted">Nothing scheduled today. Add a habit or enjoy your rest day 🌿</p> : (
            <ul className="space-y-2">{todays.map((hb) => { const done = (data.logs[today] || []).includes(hb.id); return (
              <li key={hb.id}>
                <button onClick={() => toggle(hb.id, today)} className="flex w-full items-center gap-3 rounded-2xl border border-line/70 p-3 text-left hover:bg-soft/60">
                  <span className="text-xl">{hb.emoji}</span>
                  <span className="flex-1"><span className={`block text-sm font-semibold ${done ? 'text-muted line-through' : ''}`}>{hb.name}</span><span className="text-xs text-muted">{hb.target || hb.category}</span></span>
                  <motion.span whileTap={{ scale: 0.8 }} className="flex h-7 w-7 items-center justify-center rounded-lg border-2" style={{ borderColor: hb.color, background: done ? hb.color : 'transparent' }}>{done && <Check size={16} color="#fff" />}</motion.span>
                </button>
              </li>); })}</ul>
          )}
        </Card>
        <Card className="flex flex-col items-center justify-center text-center">
          <h2 className="mb-3 text-2xl font-semibold">Monthly Completion</h2>
          <Ring value={mpct} size={150} stroke={14}><span className="text-3xl font-bold">{Math.round(mpct)}%</span><span className="text-[11px] text-muted">{md}/{mt} checks</span></Ring>
          <p className="mt-3 text-xs text-muted">Today: {Math.round(pctToday)}% done</p>
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="mb-3 text-2xl font-semibold">Weekly Progress</h2>
          <div className="h-48"><ResponsiveContainer width="100%" height="100%"><BarChart data={week}><CartesianGrid vertical={false} stroke="rgb(var(--line))" /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'rgb(var(--muted))' }} /><YAxis domain={[0, 100]} width={34} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'rgb(var(--muted))' }} unit="%" /><Tooltip cursor={{ fill: 'rgb(var(--soft))' }} formatter={(v: number) => [`${v}%`, 'Completed']} contentStyle={{ borderRadius: 12, border: '1px solid rgb(var(--line))' }} /><Bar dataKey="pct" fill="rgb(var(--accent))" radius={[8, 8, 0, 0]} /></BarChart></ResponsiveContainer></div>
        </Card>
        <div className="space-y-4">
          <Card>
            <h2 className="mb-2 text-2xl font-semibold">Recent Achievements</h2>
            {recent.length === 0 ? <p className="text-sm text-muted">Complete a habit to earn your first badge ✨</p> : recent.map(([id, d]) => { const a = ACH.find((x) => x.id === id)!; return <div key={id} className="flex items-center gap-3 py-1.5"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-soft text-lg">{a.emoji}</span><div><div className="text-sm font-semibold">{a.title}</div><div className="text-xs text-muted">{d}</div></div></div>; })}
          </Card>
          <Card>
            <h2 className="mb-2 text-2xl font-semibold">Upcoming Rewards</h2>
            {upcoming.length === 0 ? <p className="text-sm text-muted">{data.rewards.length ? 'All rewards are unlocked! 🎉' : 'Create a reward to look forward to.'}</p> : upcoming.map((r) => (
              <div key={r.id} className="py-1.5"><div className="flex justify-between text-sm"><span>{r.emoji} {r.name}</span><span className="text-xs text-muted">{points.available}/{r.cost}</span></div><div className="mt-1 h-1.5 rounded-full bg-soft"><motion.div className="h-full rounded-full bg-accent" initial={{ width: 0 }} animate={{ width: `${Math.min(100, (points.available / r.cost) * 100)}%` }} /></div></div>
            ))}
          </Card>
        </div>
      </div>
      <AnimatePresence>{adding && <HabitForm onClose={() => setAdding(false)} />}</AnimatePresence>
    </div>
  );
}
