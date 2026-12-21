export type Category = 'Personal' | 'Health' | 'Fitness' | 'Learning' | 'Productivity' | 'Finance' | 'Self Development' | 'Other';
export const CATEGORIES: Category[] = ['Personal', 'Health', 'Fitness', 'Learning', 'Productivity', 'Finance', 'Self Development', 'Other'];
export interface Habit { id: string; name: string; emoji: string; category: Category; color: string; target: string; days: number[]; startDate: string; active: boolean }
export interface Reward { id: string; name: string; emoji: string; description: string; cost: number }
export interface Redeemed { id: string; rewardId: string; name: string; emoji: string; cost: number; date: string }
export type Theme = 'sage' | 'pink' | 'butter';
export interface Settings { name: string; avatar: string; theme: Theme; dark: boolean; weekStart: 0 | 1; timezone: string }
export interface AppData { version: number; habits: Habit[]; logs: Record<string, string[]>; rewards: Reward[]; redeemed: Redeemed[]; achievements: Record<string, string>; settings: Settings }
export type Page = 'overview' | 'habits' | 'calendar' | 'rewards' | 'stats' | 'settings';
