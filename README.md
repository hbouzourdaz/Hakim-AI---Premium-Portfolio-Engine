# 🚀 Hakim AI - Premium Portfolio Engine

Hakim AI is a world-class, AI-powered portfolio generator designed for the modern developer. It transforms your GitHub profile or CV into a high-end, minimalist professional website in seconds.

![Minimalist Design](https://img.shields.io/badge/Design-Premium_Minimalist-indigo)
![AI Powered](https://img.shields.io/badge/AI-Gemini_Pro-blue)
![Tech Stack](https://img.shields.io/badge/Stack-Next.js_|_Supabase_|_Clerk-black)

## 📸 Preview

| Landing Page | Public Profile | Professional CV |
| :---: | :---: | :---: |
| ![Landing Page](./screenshots/landing.png) | ![Public Profile](./screenshots/profile.png) | ![Professional CV](./screenshots/cv.png) |

## ✨ Features

- **AI Content Generation**: Leverages Google Gemini AI to analyze your career and craft a compelling professional narrative.
- **Premium Minimalist Aesthetic**: A sophisticated Indigo/Slate design system with Bento Grid layouts and glassmorphism.
- **Multilingual & RTL**: Full support for English, Arabic, and French, including automated layout switching.
- **Live Editor**: An advanced dashboard to manage your experience, projects, and skills in real-time.
- **Cloud Native**: Fully integrated with Supabase for data and Vercel Blob for secure image storage.
- **Export to PDF**: ATS-friendly PDF CV generation with a single click.

## 🛠️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Styling**: Vanilla CSS with Tailwind CSS for utilities.
- **Authentication**: [Clerk](https://clerk.com/)
- **Database**: [Supabase](https://supabase.com/)
- **AI Engine**: [Google Gemini Pro](https://ai.google.dev/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Icons**: [Lucide React](https://lucide.dev/)

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/your-username/portfolio-generator.git
cd portfolio-generator
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment Variables
Create a `.env.local` file based on `.env.example`:
```env
# Gemini AI
GEMINI_API_KEY=...

# Clerk Auth
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=...
CLERK_SECRET_KEY=...

# Supabase
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...

# Vercel Blob
BLOB_READ_WRITE_TOKEN=...
```

### 4. Database Setup
Create a `portfolios` table in your Supabase SQL Editor:
```sql
create table portfolios (
  id uuid default gen_random_uuid() primary key,
  userId text,
  username text unique not null,
  data jsonb not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Policies
alter table portfolios enable row level security;
create policy "Allow public read access" on portfolios for select using (true);
create policy "Allow authenticated upsert" on portfolios for upsert using (true);
```

### 5. Run locally
```bash
npm run dev
```

## 🌍 Multilingual Support

Hakim AI uses a custom `LanguageContext` to handle:
- **LTR/RTL Switching**: Automatically detected based on the active language.
- **Translation Keys**: Centralized logic in `src/app/context/LanguageContext.tsx`.

## 📦 Deployment

This project is optimized for **Vercel**. 
1. Push your code to GitHub.
2. Connect your repository to Vercel.
3. Add your Environment Variables.
4. Enable **Vercel Blob** storage in the dashboard.
5. Deploy!

---
Built with ❤️ by **Hakim BOUZOURDAZ**.
