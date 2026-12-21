import { Check } from 'lucide-react';
import { useState } from 'react';
import { Card, MonthNav, PageTitle } from '../components/ui';
import { useStore } from '../hooks/useStore';
import { useMonth } from '../hooks/useMonth';
import { dayInfo, sched, status, type Status } from '../utils/calc';
import { DAYS, dim, key, longDate, parse } from '../utils/date';

const STYLE: Record<Status, string> = {
  complete: 'bg-accent text-white', partial: 'bg-[#F3D88A] text-ink', missed: 'bg-[#F4C6CC] text-ink',
  future: 'bg-transparent text-muted/60', none: 'bg-soft/60 text-muted', pending: 'bg-card text-ink border border-accent',
};
const LEGEND: [Status, string][] = [['complete', 'Completed'], ['partial', 'Partial'], ['missed', 'Missed'], ['future', 'Future']];

export default function CalendarPage() {
  const { data, today, toggle, updateSettings } = useStore();
  const mo = useMonth(today);
  const [sel, setSel] = useState(today);
  const ws = data.settings.weekStart;
  const lead = (parse(key(mo.y, mo.m, 1)).getDay() - ws + 7) % 7;
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: dim(mo.y, mo.m) }, (_, i) => key(mo.y, mo.m, i + 1))];
  const head = [...DAYS.slice(ws), ...DAYS.slice(0, ws)];
  const info = dayInfo(data.habits, data.logs, sel);
  void updateSettings;
  return (
    <div>
      <PageTitle title="Calendar" sub="Every month keeps its own history. Pick a day to see (or edit) what you did." />
      <div className="mb-4"><MonthNav {...mo} /></div>
      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <Card>
          <div className="mb-2 grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-muted">{head.map((d) => <div key={d}>{d}</div>)}</div>
          <div className="grid grid-cols-7 gap-1.5">
            {cells.map((d, i) => d ? (
              <button key={d} onClick={() => setSel(d)} className={`flex aspect-square flex-col items-center justify-center rounded-2xl text-sm font-semibold transition ${STYLE[status(data.habits, data.logs, d, today)]} ${sel === d ? 'ring-2 ring-ink ring-offset-2 ring-offset-card' : ''} ${d === today ? 'underline underline-offset-4' : ''}`}>
                {+d.slice(8)}<span className="text-[9px] font-normal opacity-80">{(() => { const x = dayInfo(data.habits, data.logs, d); return x.total && d <= today ? `${x.done}/${x.total}` : ''; })()}</span>
              </button>) : <div key={`b${i}`} />)}
          </div>
          <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted">{LEGEND.map(([s, l]) => <span key={s} className="flex items-center gap-1.5"><span className={`h-3.5 w-3.5 rounded ${STYLE[s]} ${s === 'future' ? 'border border-line' : ''}`} />{l}</span>)}</div>
        </Card>
        <Card>
          <h2 className="text-2xl font-semibold">{longDate(sel)}</h2>
          <p className="mb-3 text-sm text-muted">{sel > today ? 'This day is still ahead.' : info.total ? `${info.done} of ${info.total} habits completed` : 'No habits scheduled.'}</p>
          <ul className="space-y-2">{info.s.map((h) => { const done = (data.logs[sel] || []).includes(h.id); const can = sel <= today && sched(h, sel); return (
            <li key={h.id}><button disabled={!can} onClick={() => toggle(h.id, sel)} className="flex w-full items-center gap-3 rounded-2xl border border-line/70 p-2.5 text-left disabled:opacity-50">
              <span>{h.emoji}</span><span className={`flex-1 text-sm ${done ? 'text-muted line-through' : 'font-medium'}`}>{h.name}</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-md border-2" style={{ borderColor: h.color, background: done ? h.color : 'transparent' }}>{done && <Check size={14} color="#fff" />}</span>
            </button></li>); })}</ul>
        </Card>
      </div>
    </div>
  );
}
