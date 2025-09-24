# Employee Manager (React + Vite)

A full-featured employee task and leave management app with Supabase (auth, Postgres, realtime), Tailwind, Redux Toolkit, and Recharts.

## Supabase Setup

1) Create a Supabase project and retrieve Project URL and anon key.

2) In Supabase SQL editor, run the SQL in `supabase/schema.sql` to create tables and enable realtime.

3) Create `.env.local` in the project root:

```
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

4) Start the dev server:

```
npm run dev
```

5) Optional: From the Global Dashboard page, click "Seed Sample Data".

Notes:
- Auth supports email/password and Google OAuth (enable Google in Supabase Auth Providers).
- Realtime uses Supabase `postgres_changes` channels.
- CSV export available on the dashboard.
