# DailyTask Manager

An Employee Daily Task Management web app built with React, Vite, TypeScript, Tailwind CSS and Supabase.

## Features

- **Admin dashboard** — KPIs, charts, leaderboard, recent tasks, demo-data seeding
- **Task management** — assign tasks to employees, priorities, statuses, due dates, checklists, progress tracking, recurring tasks (daily/weekly/monthly)
- **Collaboration** — comments, file/proof uploads, full task history timeline
- **Notifications** — in-app notifications for new tasks, updates, comments, deadlines and overdue tasks
- **Calendar** — month / week / day views for admins and employees
- **Performance & Reports** — leaderboard, category averages, CSV and PDF export
- **Employees** — manage employee accounts, departments, designations, activation
- **Role-based access** — admin vs employee views with Supabase Row Level Security

## Tech Stack

- React 19 + Vite + TypeScript
- Tailwind CSS v4
- React Router v7
- Recharts, date-fns, lucide-react, jspdf / jspdf-autotable
- Supabase (Auth, Postgres, Storage, Realtime)

## Getting Started

### 1. Create a Supabase project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) and create a new project.
2. Open the **SQL Editor** and run the entire contents of [`supabase/schema.sql`](supabase/schema.sql). This creates all tables, Row Level Security policies, the realtime publication and the public `attachments` storage bucket.
3. In **Authentication → Providers → Email**, turn **OFF** "Confirm email". This lets registered accounts log in immediately (the app expects this).
4. In **Project Settings → API**, copy your **Project URL** and **anon/public key**.

### 2. Configure the app

Copy `.env.example` to `.env` and fill in your Supabase credentials:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Install & run

```bash
npm install
npm run dev
```

### 4. First login

Register as the admin via the **Register** page (sign-up is admin-only). Employees are created by the admin from the **Employees** page — their login credentials are created at that point.

From the admin **Dashboard** you can seed demo employees and tasks with one click.

## Important

- If the app shows the **"Supabase is not configured"** setup screen, check your `.env` values and restart the dev server.
- Realtime updates require the tables to be in the `supabase_realtime` publication (already handled by `schema.sql`).
- Keep the anon key public-safe; never use or commit the service_role key.

## Scripts

```bash
npm run dev       # start dev server
npm run build     # type-check + production build
npm run preview   # preview the production build
npm run lint      # lint
```

## Project Structure

```
src/
  components/    UI kit, layout, task & employee components
  context/       AuthContext, ToastContext
  hooks/         useTasks, useEmployees, useNotifications, useSettings, useRecurringEngine
  lib/           utils, constants, navigation, task helpers, analytics
  pages/         auth, setup, admin, employee, shared, task detail
  services/      Supabase data-access services
  supabase/      client config, generic queries, row mappers
  types/         TypeScript domain types
supabase/
  schema.sql     Tables, RLS, realtime, storage bucket
```
