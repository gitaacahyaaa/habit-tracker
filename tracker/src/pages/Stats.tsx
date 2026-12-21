import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, MonthNav, PageTitle } from '../components/ui';
import { useStore } from '../hooks/useStore';
import { useMonth } from '../hooks/useMonth';
import { CATEGORIES } from '../types';
import { completions, dayInfo, habitRate, streaks } from '../utils/calc';
import { DAYS, addDays, dim, dow, key, shortDate } from '../utils/date';

const tick = { fontSize: 11, fill: 'rgb(var(--muted))' };
const tip = { borderRadius: 12, border: '1px solid rgb(var(--line))' };

export default function Stats() {
  const { data, today } = useStore();
  const mo = useMonth(today);
  const [cat, setCat] = useState('all');
  const [hid, setHid] = useState('all');
  const habits = useMemo(() => data.habits.filter((h) => (cat === 'all' || h.category === cat) && (hid === 'all' || h.id === hid)), [data.habits, cat, hid]);
  const days = Array.from({ length: dim(mo.y, mo.m) }, (_, i) => key(mo.y, mo.m, i + 1));
  const pct = (d: string) => { const i = dayInfo(habits, data.logs, d); return i.total ? Math.round((i.done / i.total) * 100) : 0; };
  const daily = days.map((d) => ({ day: +d.slice(8), pct: d > today ? null : pct(d) }));
  const weeks: { week: string; pct: number }[] = [];
  for (let i = 0; i < days.length; i += 7) { let t = 0, dn = 0; days.slice(i, i + 7).forEach((d) => { if (d <= today) { const x = dayInfo(habits, data.logs, d); t += x.total; dn += x.done; } }); weeks.push({ week: `W${i / 7 + 1}`, pct: t ? Math.round((dn / t) * 100) : 0 }); }
  const byDow = DAYS.map((name, w) => ({ name, done: days.filter((d) => dow(d) === w && d <= today).reduce((n, d) => n + dayInfo(habits, data.logs, d).done, 0) }));
  const rates = habits.filter((h) => h.active).map((h) => ({ h, ...habitRate(h, data.logs, today, days[0], days[days.length - 1]) })).filter((r) => r.total > 0).sort((a, b) => b.pct - a.pct);
  const st = streaks(habits, data.logs, today);
  const monthRate = (() => { let t = 0, dn = 0; days.forEach((d) => { if (d <= today) { const x = dayInfo(habits, data.logs, d); t += x.total; dn += x.done; } }); return t ? Math.round((dn / t) * 100) : 0; })();
  // heatmap: 26 weeks
  const ws = data.settings.weekStart;
  const endWeekStart = addDays(today, -((dow(today) - ws + 7) % 7));
  const heat = Array.from({ length: 26 }, (_, w) => Array.from({ length: 7 }, (_, i) => addDays(endWeekStart, (w - 25) * 7 + i)));
  const cards = [['Monthly rate', `${monthRate}%`], ['Current streak', `${st.cur}d`], ['Longest streak', `${st.best}d`], ['Total completed', completions(habits, data.logs)]];
  return (
    <div>
      <PageTitle title="Statistics" sub="Your progress, based on real check-ins.">
        <select className="input !w-auto" value={cat} onChange={(e) => { setCat(e.target.value); setHid('all'); }}><option value="all">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        <select className="input !w-auto" value={hid} onChange={(e) => setHid(e.target.value)}><option value="all">All habits</option>{data.habits.filter((h) => cat === 'all' || h.category === cat).map((h) => <option key={h.id} value={h.id}>{h.emoji} {h.name}</option>)}</select>
      </PageTitle>
      <div className="mb-4"><MonthNav {...mo} /></div>
      <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-4">{cards.map(([l, v]) => <Card key={l}><div className="text-3xl font-bold">{v}</div><div className="text-xs text-muted">{l}</div></Card>)}</div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card><h2 className="mb-2 text-2xl font-semibold">Monthly Completion Rate</h2><div className="h-52"><ResponsiveContainer width="100%" height="100%"><LineChart data={daily}><CartesianGrid vertical={false} stroke="rgb(var(--line))" /><XAxis dataKey="day" tick={tick} axisLine={false} tickLine={false} /><YAxis domain={[0, 100]} width={34} tick={tick} axisLine={false} tickLine={false} unit="%" /><Tooltip contentStyle={tip} formatter={(v: number) => [`${v}%`, 'Completed']} /><Line type="monotone" dataKey="pct" stroke="rgb(var(--accent))" strokeWidth={3} dot={false} connectNulls={false} /></LineChart></ResponsiveContainer></div></Card>
        <Card><h2 className="mb-2 text-2xl font-semibold">Weekly Habit Progress</h2><div className="h-52"><ResponsiveContainer width="100%" height="100%"><BarChart data={weeks}><CartesianGrid vertical={false} stroke="rgb(var(--line))" /><XAxis dataKey="week" tick={tick} axisLine={false} tickLine={false} /><YAxis domain={[0, 100]} width={34} tick={tick} axisLine={false} tickLine={false} unit="%" /><Tooltip contentStyle={tip} cursor={{ fill: 'rgb(var(--soft))' }} formatter={(v: number) => [`${v}%`, 'Completed']} /><Bar dataKey="pct" fill="rgb(var(--accent))" radius={[8, 8, 0, 0]} /></BarChart></ResponsiveContainer></div></Card>
        <Card><h2 className="mb-2 text-2xl font-semibold">Daily Activity</h2><div className="h-52"><ResponsiveContainer width="100%" height="100%"><BarChart data={byDow}><CartesianGrid vertical={false} stroke="rgb(var(--line))" /><XAxis dataKey="name" tick={tick} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} width={30} tick={tick} axisLine={false} tickLine={false} /><Tooltip contentStyle={tip} cursor={{ fill: 'rgb(var(--soft))' }} formatter={(v: number) => [v, 'Check-ins']} /><Bar dataKey="done" fill="#E8A5B0" radius={[8, 8, 0, 0]} /></BarChart></ResponsiveContainer></div></Card>
        <Card><h2 className="mb-3 text-2xl font-semibold">Consistency This Month</h2>
          {rates.length === 0 ? <p className="text-sm text-muted">No data for this selection yet.</p> : <>
            <div className="mb-3 grid grid-cols-2 gap-3 text-xs"><div className="rounded-2xl bg-soft p-3"><div className="text-muted">Most consistent</div><div className="font-semibold">{rates[0].h.emoji} {rates[0].h.name} · {rates[0].pct}%</div></div><div className="rounded-2xl bg-soft p-3"><div className="text-muted">Least consistent</div><div className="font-semibold">{rates[rates.length - 1].h.emoji} {rates[rates.length - 1].h.name} · {rates[rates.length - 1].pct}%</div></div></div>
            {rates.map((r) => <div key={r.h.id} className="py-1"><div className="flex justify-between text-xs"><span>{r.h.emoji} {r.h.name}</span><span className="text-muted">{r.pct}%</span></div><div className="mt-1 h-1.5 rounded-full bg-soft"><div className="h-full rounded-full" style={{ width: `${r.pct}%`, background: r.h.color }} /></div></div>)}</>}
        </Card>
        <Card className="lg:col-span-2"><h2 className="mb-3 text-2xl font-semibold">Activity Heatmap <span className="text-sm font-normal text-muted">· last 26 weeks</span></h2>
          <div className="overflow-x-auto"><div className="flex gap-1">{heat.map((col, w) => <div key={w} className="flex flex-col gap-1">{col.map((d) => { const i = dayInfo(habits, data.logs, d); const r = d > today || !i.total ? -1 : i.done / i.total; return <div key={d} title={`${shortDate(d)} — ${r < 0 ? 'No data' : `${i.done}/${i.total} completed`}`} className="h-4 w-4 rounded-[5px]" style={{ background: r < 0 ? 'rgb(var(--soft))' : r === 0 ? 'rgb(var(--line))' : `rgb(var(--accent) / ${0.3 + r * 0.7})`, opacity: d > today ? 0.4 : 1 }} />; })}</div>)}</div></div>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-muted">Less {[0.3, 0.55, 0.8, 1].map((o) => <span key={o} className="h-3 w-3 rounded" style={{ background: `rgb(var(--accent) / ${o})` }} />)} More</div></Card>
      </div>
    </div>
  );
}
