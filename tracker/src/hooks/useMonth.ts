import { useState } from 'react';
export function useMonth(today: string) {
  const [y0, m0] = today.split('-').map(Number);
  const [ym, setYm] = useState({ y: y0, m: m0 - 1 });
  const shift = (n: number) => setYm(({ y, m }) => { const t = y * 12 + m + n; return { y: Math.floor(t / 12), m: t % 12 }; });
  return { ...ym, prev: () => shift(-1), next: () => shift(1), goToday: () => setYm({ y: y0, m: m0 - 1 }) };
}
