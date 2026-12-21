<div align="center">

# 🌱 Little Steps — Habit Tracker

**A cute, soft, and elegant habit tracker to build good habits, stay consistent for 30 days, and reward yourself along the way.**

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-11-0055FF?logo=framer&logoColor=white)

</div>

---

## ✨ Overview

**Little Steps** is a personal habit tracking web app with a cozy, feminine design (sage green, cream, soft pink, and muted yellow). Check off habits in a monthly grid, review your history in a real calendar, earn points, redeem your own rewards, and unlock achievements, all saved locally in your browser.

<!-- Add screenshots here -->
<!-- ![Overview](./screenshots/overview.png) -->
<!-- ![My Habits](./screenshots/habits.png) -->

## 🎯 Features

| Page | What you can do |
|---|---|
| **Overview** | Time-based greeting, rotating motivation quote, stat cards, today's habits, weekly progress, monthly completion ring, recent achievements, upcoming rewards |
| **My Habits** | Monthly Grid and List View, click to check or uncheck, tooltips, add, edit, pause, and delete habits, custom frequency, category, color, emoji, and target |
| **Calendar** | Navigate months (Previous, Next, Today), see completed, partial, missed, and future days, and edit any past day |
| **Rewards** | Points system, create your own rewards, confirm before redeeming, reward history, 7 achievement badges |
| **Statistics** | Monthly completion rate, weekly progress, daily activity, streaks, most and least consistent habits, GitHub-style heatmap, filters by month, category, and habit |
| **Settings** | Name, avatar, color theme, light or dark mode, week start, time zone, backup and restore (JSON), delete all data |

### 🧮 Points & Achievements

- **+10** points for every completed habit
- **+20** bonus for a perfect day (all scheduled habits done)
- **+50** for every achievement unlocked
- Achievements: *First Step, 3 / 7 / 14 Day Streak, 30 Day Consistency, Perfect Week, Habit Master*

All numbers, streaks, and badges are calculated from your real check-in data. Nothing is hard-coded.

### 🗓️ Monthly History

Check-ins are stored **per calendar date**, so every month has its own tracking and old months are never overwritten. Months with 28, 29, 30, or 31 days are handled correctly, and future days can't be checked.

## 🛠️ Tech Stack

- [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Framer Motion](https://www.framer.com/motion/) for animations
- [Recharts](https://recharts.org/) for charts
- [Lucide React](https://lucide.dev/) for icons
- `localStorage` for persistence

## 🚀 Getting Started

**Requirements:** Node.js 18 or newer

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/little-steps.git
cd little-steps

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Then open the URL shown in your terminal (usually `http://localhost:5173`).

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |

## 📁 Project Structure

```
little-steps/
├── public/
├── src/
│   ├── components/   # Sidebar, HabitForm, shared UI (Card, Modal, Ring, Mascot)
│   ├── pages/        # Overview, Habits, CalendarPage, Rewards, Stats, Settings
│   ├── hooks/        # useStore (state + persistence), useMonth
│   ├── utils/        # date.ts (calendar helpers), calc.ts (streaks, points, achievements)
│   ├── data/         # default habits, rewards, colors, quotes
│   ├── types/        # shared TypeScript types
│   ├── styles/       # Tailwind + theme variables
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── package.json
└── tailwind.config.js
```

## 💾 Data Storage

All data is stored in your browser under the key `little-steps:v1` as a single `AppData` object:

```ts
{
  habits:       Habit[]                    // name, emoji, category, color, target, days, startDate, active
  logs:         Record<date, habitId[]>    // e.g. "2026-01-15": ["abc123", "def456"]
  rewards:      Reward[]
  redeemed:     Redeemed[]
  achievements: Record<id, unlockDate>
  settings:     Settings
}
```

Because the data is already shaped like tables, it can be moved to **Supabase** later without redesigning the model. You can also download or restore a JSON backup from **Settings**.

## 🗺️ Roadmap

- [ ] Supabase authentication and cloud sync
- [ ] Habit reminders and notifications
- [ ] Export statistics as an image or PDF
- [ ] More mascot illustrations and badge designs

## 🤝 Contributing

Suggestions and pull requests are welcome. Please open an issue first to discuss major changes.

## 📄 License

Released under the [MIT License](LICENSE).

---

<div align="center">Made with ❤️ and small steps every day.</div>
