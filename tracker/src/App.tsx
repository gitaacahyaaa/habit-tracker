import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import Sidebar from './components/Sidebar';
import { StoreProvider, useStore } from './hooks/useStore';
import type { Page } from './types';
import Overview from './pages/Overview';
import Habits from './pages/Habits';
import CalendarPage from './pages/CalendarPage';
import Rewards from './pages/Rewards';
import Stats from './pages/Stats';
import Settings from './pages/Settings';

function Popup() {
  const { popup, closePopup } = useStore();
  return (
    <AnimatePresence>
      {popup && (
        <motion.div initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -80, opacity: 0 }} className="fixed left-1/2 top-4 z-[60] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2">
          <button onClick={closePopup} className="flex w-full items-center gap-3 rounded-3xl border border-accent bg-card p-4 text-left shadow-soft">
            <motion.span animate={{ rotate: [0, -12, 12, 0], scale: [1, 1.2, 1] }} transition={{ duration: 0.8 }} className="flex h-12 w-12 items-center justify-center rounded-full bg-soft text-2xl">{popup.emoji}</motion.span>
            <span><span className="block text-[11px] font-semibold uppercase tracking-wide text-accent">Achievement unlocked · +50 pts</span><span className="block font-display text-xl font-semibold">{popup.title}</span><span className="block text-xs text-muted">{popup.desc}</span></span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Shell() {
  const [page, setPage] = useState<Page>('overview');
  const go = (p: Page) => { setPage(p); window.scrollTo({ top: 0 }); };
  return (
    <div className="flex min-h-screen">
      <Sidebar page={page} go={go} />
      <main className="min-w-0 flex-1 px-4 pb-28 pt-6 md:px-8 md:pb-10">
        <div className="mx-auto max-w-6xl">
          <AnimatePresence mode="wait">
            <motion.div key={page} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>
              {page === 'overview' && <Overview go={go} />}
              {page === 'habits' && <Habits />}
              {page === 'calendar' && <CalendarPage />}
              {page === 'rewards' && <Rewards />}
              {page === 'stats' && <Stats />}
              {page === 'settings' && <Settings />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      <Popup />
    </div>
  );
}
export default function App() { return <StoreProvider><Shell /></StoreProvider>; }
