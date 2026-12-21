import { Gift, Lock, Plus, Sparkles, Trash2, Unlock } from 'lucide-react';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Card, Modal, PageTitle, Ring } from '../components/ui';
import { useStore } from '../hooks/useStore';
import { ACH, POINTS } from '../utils/calc';
import type { Reward } from '../types';

const ICONS = ['🍜', '🎬', '📖', '🛁', '🧋', '🛍️', '🌴', '🎧', '🍰', '🎁'];

export default function Rewards() {
  const { data, points, saveReward, deleteReward, redeem } = useStore();
  const [tab, setTab] = useState<'rewards' | 'ach' | 'history'>('rewards');
  const [adding, setAdding] = useState(false);
  const [confirm, setConfirm] = useState<Reward | null>(null);
  const [yay, setYay] = useState<Reward | null>(null);
  const [f, setF] = useState({ name: '', emoji: '🎁', description: '', cost: 100 });
  const next = [...data.rewards].filter((r) => r.cost > points.available).sort((a, b) => a.cost - b.cost)[0];
  const sorted = [...data.rewards].sort((a, b) => a.cost - b.cost);
  return (
    <div>
      <PageTitle title="Rewards" sub={`${POINTS.habit} pts per habit · +${POINTS.perfectDay} for a perfect day · +${POINTS.achievement} per achievement`}>
        <button className="btn" onClick={() => setAdding(true)}><Plus size={16} /> New Reward</button>
      </PageTitle>
      <div className="mb-6 grid gap-4 md:grid-cols-4">
        {[['Total points', points.total], ['Available', points.available], ['Redeemed', data.redeemed.length]].map(([l, v]) => <Card key={l}><div className="text-3xl font-bold">{v}</div><div className="text-xs text-muted">{l}</div></Card>)}
        <Card className="flex items-center gap-3">
          {next ? <><Ring value={(points.available / next.cost) * 100} size={64} stroke={7}><span className="text-xs font-bold">{Math.round((points.available / next.cost) * 100)}%</span></Ring><div className="text-xs text-muted">Next: <b className="text-ink">{next.emoji} {next.name}</b><br />{next.cost - points.available} pts to go</div></> : <div className="text-xs text-muted">{data.rewards.length ? 'Every reward is unlocked 🎉' : 'Add a reward to start'}</div>}
        </Card>
      </div>
      <div className="mb-4 flex gap-1 rounded-full border border-line bg-card p-1 text-sm font-semibold sm:w-fit">
        {([['rewards', 'My Rewards'], ['ach', 'Achievements'], ['history', 'History']] as const).map(([t, l]) => <button key={t} onClick={() => setTab(t)} className={`flex-1 rounded-full px-4 py-1.5 ${tab === t ? 'bg-accent text-white' : 'text-muted'}`}>{l}</button>)}
      </div>

      {tab === 'rewards' && (sorted.length === 0 ? <Card className="py-10 text-center text-muted">No rewards yet. Create something to look forward to 🎁</Card> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {sorted.map((r) => { const open = points.available >= r.cost; return (
            <Card key={r.id} className={open ? 'ring-2 ring-accent/50' : ''}>
              <div className="flex items-start justify-between"><span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-soft text-3xl">{r.emoji}</span>
                <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${open ? 'bg-accent text-white' : 'bg-soft text-muted'}`}>{open ? <Unlock size={12} /> : <Lock size={12} />}{open ? 'Unlocked' : 'Locked'}</span></div>
              <h3 className="mt-3 font-display text-2xl font-semibold">{r.name}</h3>
              <p className="min-h-[2.5rem] text-sm text-muted">{r.description}</p>
              <div className="mt-2 h-1.5 rounded-full bg-soft"><motion.div className="h-full rounded-full bg-accent" initial={{ width: 0 }} animate={{ width: `${Math.min(100, (points.available / r.cost) * 100)}%` }} /></div>
              <div className="mt-3 flex items-center justify-between"><span className="text-sm font-bold">{r.cost} pts</span>
                <span className="flex gap-1"><button className="rounded-lg p-2 text-muted hover:bg-soft" onClick={() => deleteReward(r.id)} aria-label="Delete reward"><Trash2 size={14} /></button><button disabled={!open} className="btn disabled:opacity-40" onClick={() => setConfirm(r)}><Gift size={14} /> Redeem</button></span></div>
            </Card>); })}
        </div>))}

      {tab === 'ach' && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {ACH.map((a) => { const got = data.achievements[a.id]; return (
            <Card key={a.id} className={`text-center ${got ? '' : 'opacity-60'}`}>
              <motion.div initial={false} animate={got ? { rotate: [0, -8, 8, 0] } : {}} className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full text-4xl ${got ? 'bg-soft' : 'bg-soft grayscale'}`}>{got ? a.emoji : '🔒'}</motion.div>
              <div className="mt-2 font-semibold">{a.title}</div><div className="text-xs text-muted">{a.desc}</div>{got && <div className="mt-1 text-[11px] font-semibold text-accent">Unlocked {got}</div>}
            </Card>); })}
        </div>)}

      {tab === 'history' && (
        <Card>{data.redeemed.length === 0 ? <p className="py-6 text-center text-sm text-muted">Redeemed rewards will appear here.</p> : data.redeemed.map((r) => (
          <div key={r.id} className="flex items-center gap-3 border-b border-line/60 py-3 last:border-0"><span className="text-2xl">{r.emoji}</span><div className="flex-1"><div className="font-semibold">{r.name}</div><div className="text-xs text-muted">{r.date}</div></div><span className="text-sm font-bold">−{r.cost} pts</span></div>))}</Card>)}

      <AnimatePresence>
        {adding && <Modal title="New Reward" onClose={() => setAdding(false)}><div className="space-y-3">
          <input className="input" placeholder="Reward name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <div className="flex flex-wrap gap-1.5">{ICONS.map((e) => <button key={e} onClick={() => setF({ ...f, emoji: e })} className={`h-9 w-9 rounded-xl text-lg ${f.emoji === e ? 'bg-soft ring-2 ring-accent' : 'hover:bg-soft'}`}>{e}</button>)}</div>
          <textarea className="input" rows={2} placeholder="Description" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
          <div><label className="mb-1 block text-xs font-semibold text-muted">Points required</label><input type="number" min={10} step={10} className="input" value={f.cost} onChange={(e) => setF({ ...f, cost: Math.max(10, Number(e.target.value) || 10) })} /></div>
          <div className="flex justify-end gap-2"><button className="btn-ghost" onClick={() => setAdding(false)}>Cancel</button><button className="btn disabled:opacity-40" disabled={!f.name.trim()} onClick={() => { saveReward({ ...f, name: f.name.trim() }); setF({ name: '', emoji: '🎁', description: '', cost: 100 }); setAdding(false); }}>Create</button></div></div></Modal>}
        {confirm && <Modal title="Redeem reward?" onClose={() => setConfirm(null)}><p className="text-sm text-muted">Spend <b className="text-ink">{confirm.cost} points</b> on {confirm.emoji} {confirm.name}? You will have {points.available - confirm.cost} points left.</p>
          <div className="mt-5 flex justify-end gap-2"><button className="btn-ghost" onClick={() => setConfirm(null)}>Not yet</button><button className="btn" onClick={() => { if (redeem(confirm.id)) setYay(confirm); setConfirm(null); }}>Yes, redeem</button></div></Modal>}
        {yay && <Modal title="Reward unlocked!" onClose={() => setYay(null)}><div className="relative py-6 text-center">
          {['✦', '✿', '✧', '❀', '✦'].map((s, i) => <motion.span key={i} className="absolute text-accent" style={{ left: `${10 + i * 20}%`, top: '10%' }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: [0, 1, 0], y: -30 }} transition={{ duration: 1.8, delay: i * 0.15, repeat: Infinity }}>{s}</motion.span>)}
          <motion.div initial={{ scale: 0 }} animate={{ scale: [0, 1.3, 1] }} className="text-7xl">{yay.emoji}</motion.div><p className="mt-3 font-display text-2xl font-semibold">{yay.name}</p><p className="text-sm text-muted">You earned this. Enjoy it fully <Sparkles className="inline" size={14} /></p></div></Modal>}
      </AnimatePresence>
    </div>
  );
}
