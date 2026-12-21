import { motion } from 'framer-motion';
import { BarChart3, CalendarDays, ChevronsLeft, ChevronsRight, Gift, LayoutDashboard, ListChecks, Settings as Cog } from 'lucide-react';
import { useState } from 'react';
import type { Page } from '../types';
import { useStore } from '../hooks/useStore';

export const NAV: { id: Page; label: string; icon: typeof Gift }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard }, { id: 'habits', label: 'My Habits', icon: ListChecks },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays }, { id: 'rewards', label: 'Rewards', icon: Gift },
  { id: 'stats', label: 'Statistics', icon: BarChart3 }, { id: 'settings', label: 'Settings', icon: Cog },
];

export default function Sidebar({ page, go }: { page: Page; go: (p: Page) => void }) {
  const [collapsed, setCollapsed] = useState(false);
  const { data, points } = useStore();
  return (
    <>
      <motion.aside animate={{ width: collapsed ? 84 : 248 }} transition={{ type: 'spring', stiffness: 260, damping: 30 }} className="sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line/70 bg-card/70 p-4 backdrop-blur md:flex">
        <div className="mb-8 flex items-center gap-3 px-1">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-soft text-xl">🌱</span>
          {!collapsed && <div className="leading-tight"><div className="font-display text-2xl font-bold">Little Steps</div><div className="text-[11px] text-muted">Habit Tracker</div></div>}
        </div>
        <nav className="flex flex-1 flex-col gap-1">
          {NAV.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => go(id)} title={label} className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium ${page === id ? 'bg-accent text-white shadow-soft' : 'text-muted hover:bg-soft hover:text-ink'} ${collapsed ? 'justify-center' : ''}`}>
              <Icon size={18} />{!collapsed && label}
            </button>
          ))}
        </nav>
        {!collapsed && <div className="mb-3 rounded-2xl bg-soft p-3 text-xs"><div className="font-semibold">{data.settings.avatar} {data.settings.name}</div><div className="text-muted">{points.available} points available</div></div>}
        <button onClick={() => setCollapsed(!collapsed)} className="btn-ghost !rounded-2xl" aria-label="Toggle sidebar">{collapsed ? <ChevronsRight size={16} /> : <><ChevronsLeft size={16} /> Collapse</>}</button>
      </motion.aside>
      <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-line bg-card/95 px-1 py-1.5 backdrop-blur md:hidden">
        {NAV.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => go(id)} className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1 text-[10px] font-medium ${page === id ? 'bg-soft text-accent' : 'text-muted'}`}><Icon size={19} />{label.replace('My ', '')}</button>
        ))}
      </nav>
    </>
  );
}
