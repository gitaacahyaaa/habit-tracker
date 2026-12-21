import { Download, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Card, Modal, PageTitle } from '../components/ui';
import { useStore } from '../hooks/useStore';
import { AVATARS } from '../data/defaults';
import type { Theme } from '../types';

const THEMES: { id: Theme; label: string; c: string }[] = [{ id: 'sage', label: 'Sage', c: '#8FA88B' }, { id: 'pink', label: 'Blush', c: '#D68C96' }, { id: 'butter', label: 'Butter', c: '#D0A94E' }];

export default function Settings() {
  const { data, updateSettings, resetAll, importData } = useStore();
  const s = data.settings;
  const [confirm, setConfirm] = useState(false);
  const [msg, setMsg] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const zones: string[] = (() => { const z = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.('timeZone') ?? ['UTC', 'Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura']; return z.includes(s.timezone) ? z : [s.timezone, ...z]; })();
  const backup = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })); a.download = `little-steps-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(a.href); };
  const lab = 'mb-1 block text-xs font-semibold uppercase tracking-wide text-muted';
  return (
    <div className="max-w-2xl">
      <PageTitle title="Settings" sub="Make Little Steps feel like yours." />
      <div className="space-y-4">
        <Card><label className={lab}>Your name</label><input className="input" value={s.name} maxLength={24} onChange={(e) => updateSettings({ name: e.target.value })} />
          <label className={`${lab} mt-4`}>Avatar</label><div className="flex flex-wrap gap-2">{AVATARS.map((a) => <button key={a} onClick={() => updateSettings({ avatar: a })} className={`h-11 w-11 rounded-2xl text-2xl ${s.avatar === a ? 'bg-soft ring-2 ring-accent' : 'hover:bg-soft'}`}>{a}</button>)}</div></Card>
        <Card><label className={lab}>Color theme</label><div className="flex gap-3">{THEMES.map((t) => <button key={t.id} onClick={() => updateSettings({ theme: t.id })} className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm ${s.theme === t.id ? 'border-accent bg-soft font-semibold' : 'border-line'}`}><span className="h-4 w-4 rounded-full" style={{ background: t.c }} />{t.label}</button>)}</div>
          <label className={`${lab} mt-4`}>Appearance</label><div className="flex gap-2">{[false, true].map((d) => <button key={String(d)} onClick={() => updateSettings({ dark: d })} className={`flex-1 rounded-full border px-4 py-2 text-sm ${s.dark === d ? 'border-accent bg-soft font-semibold' : 'border-line'}`}>{d ? '🌙 Dark' : '☀️ Light'}</button>)}</div></Card>
        <Card><label className={lab}>Week starts on</label><div className="flex gap-2">{([[0, 'Sunday'], [1, 'Monday']] as const).map(([v, l]) => <button key={v} onClick={() => updateSettings({ weekStart: v })} className={`flex-1 rounded-full border px-4 py-2 text-sm ${s.weekStart === v ? 'border-accent bg-soft font-semibold' : 'border-line'}`}>{l}</button>)}</div>
          <label className={`${lab} mt-4`}>Time zone</label><select className="input" value={s.timezone} onChange={(e) => updateSettings({ timezone: e.target.value })}>{zones.map((z) => <option key={z}>{z}</option>)}</select></Card>
        <Card><label className={lab}>Your data</label><p className="mb-3 text-sm text-muted">Everything is stored in this browser. Download a backup to keep it safe or move it to another device.</p>
          <div className="flex flex-wrap gap-2"><button className="btn" onClick={backup}><Download size={14} /> Download backup</button><button className="btn-ghost" onClick={() => file.current?.click()}><Upload size={14} /> Restore backup</button>
            <input ref={file} type="file" accept="application/json" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setMsg(importData(await f.text()) ? 'Backup restored ✓' : 'That file is not a valid backup.'); e.target.value = ''; }} /></div>
          {msg && <p className="mt-2 text-xs text-muted">{msg}</p>}
          <button className="btn-ghost mt-4 !border-red-300 !text-red-500" onClick={() => setConfirm(true)}><Trash2 size={14} /> Delete all data</button></Card>
      </div>
      <AnimatePresence>{confirm && <Modal title="Delete everything?" onClose={() => setConfirm(false)}><p className="text-sm text-muted">All habits, history, rewards, points and achievements will be permanently removed from this browser. This cannot be undone.</p><div className="mt-5 flex justify-end gap-2"><button className="btn-ghost" onClick={() => setConfirm(false)}>Cancel</button><button className="btn !bg-red-400" onClick={() => { resetAll(); setConfirm(false); }}>Delete all</button></div></Modal>}</AnimatePresence>
    </div>
  );
}
