# ExamFlow — Exam & Study Roadmap Generator

ExamFlow is a complete, production-ready, responsive web application designed for students to select their target exam, remaining days, and weak subjects to generate a custom daily revision schedule, progress tracker, and printable checklist.

## 🚀 Core Features

1. **Interactive Onboarding / Configuration Wizard**: Pre-built exam presets (JEE Main, NEET, CBSE Class 12, SAT, MHT-CET) with default subjects and high-weightage chapters, plus timeline & daily capacity sliders.
2. **Smart Roadmap Generation Engine**: Deterministic scheduling algorithm distributing topics across remaining days, allocating 50% more study blocks to weak subjects, weaving in spaced repetition every 7th day, and reserving final 15% days for mock tests and error-log reviews.
3. **Interactive Dashboard & Daily Checklist**: Analytics bar, countdown timer, completion tracking, filterable schedule views (Today's Focus, Day-by-Day Selector, Master Checklist), and built-in Pomodoro Focus Timer.
4. **Print, PDF & Calendar Sync**: Native `@media print` clean study planner table, `.ics` calendar generator, and `.csv` export options.
5. **Robust LocalStorage Persistence**: Automatic state hydration so students never lose progress on refresh.

## 📦 Tech Stack

- **Framework**: React 19 + TypeScript on Vite
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **Confetti**: Canvas Confetti

## 🚢 Deployment (Vercel)

1. Push this repository to GitHub.
2. Import the project into [Vercel](https://vercel.com).
3. Vercel will automatically detect Vite and configure the build settings (`npm run build`).
4. Click **Deploy** to push ExamFlow live!