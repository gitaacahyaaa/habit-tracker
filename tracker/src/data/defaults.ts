import type { AppData, Habit, Reward } from '../types';
import { todayKey } from '../utils/date';

export const COLORS = ['#8FA88B', '#E8A5B0', '#E3C078', '#A98B73', '#9DB7C9', '#C3A6D8', '#F0A988', '#7FB5A8'];
export const AVATARS = ['🌸', '🐰', '🐻', '🐱', '🌿', '🍓', '🦋', '🌙'];
export const QUOTES = [
  'Small steps every day lead to big change.',
  'Be gentle with yourself — progress is progress.',
  'Consistency beats intensity.',
  'One tiny habit today, a brighter you tomorrow.',
  'You do not have to be perfect, just keep going.',
  'Little by little, a little becomes a lot.',
  'Show up for yourself today.',
  'Grow at your own pace. 🌱',
];
export const uid = () => Math.random().toString(36).slice(2, 10);
export const tzDefault = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { return 'UTC'; } };

export function seed(): AppData {
  const tz = tzDefault();
  const start = todayKey(tz).slice(0, 8) + '01';
  const mk = (name: string, emoji: string, category: Habit['category'], color: string, target: string): Habit => ({ id: uid(), name, emoji, category, color, target, days: [0, 1, 2, 3, 4, 5, 6], startDate: start, active: true });
  const rw = (name: string, emoji: string, description: string, cost: number): Reward => ({ id: uid(), name, emoji, description, cost });
  return {
    version: 1,
    habits: [
      mk('Reading', '📚', 'Learning', COLORS[0], '15 pages'),
      mk('Exercise', '🏃‍♀️', 'Fitness', COLORS[1], '20 minutes'),
      mk('Study Coding', '💻', 'Learning', COLORS[4], '1 hour'),
      mk('Drink Water', '💧', 'Health', COLORS[2], '8 glasses'),
      mk('Journaling', '📓', 'Self Development', COLORS[5], '1 page'),
    ],
    logs: {},
    rewards: [
      rw('Favorite food', '🍜', 'Treat yourself to your favorite meal.', 100),
      rw('Watch a movie', '🎬', 'A cozy movie night, no guilt.', 200),
      rw('Buy a new book', '📖', 'Pick any book you have been eyeing.', 350),
      rw('Self-care day', '🛁', 'A whole day to rest and recharge.', 600),
    ],
    redeemed: [],
    achievements: {},
    settings: { name: 'Friend', avatar: '🌸', theme: 'sage', dark: false, weekStart: 1, timezone: tz },
  };
}
