import { Clipboard, Settings2 } from 'lucide-react'
import { APP_NAME } from '../../lib/constants'

const STEPS = [
  'Create a project at supabase.com/dashboard',
  'Copy the project URL and anon/public key from Project Settings → API',
  'Run the SQL from supabase/schema.sql in the Supabase SQL Editor',
  'Turn OFF "Confirm email" under Authentication → Providers → Email (so accounts can log in immediately)',
  'Paste the URL + anon key into the .env file (see .env.example)',
  'Restart the dev server',
]

export function SetupScreen() {
  const copyExample = () => {
    const example = `VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key`
    navigator.clipboard.writeText(example).catch(() => undefined)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-white">
            <Settings2 className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{APP_NAME}</h1>
            <p className="text-sm text-slate-500">Supabase is not configured yet</p>
          </div>
        </div>

        <p className="mt-6 text-sm leading-relaxed text-slate-600">
          This app connects to <span className="font-semibold">Supabase Auth, Postgres and Storage</span>. Add your Supabase
          project credentials to the <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-emerald-700">.env</code>{' '}
          file, run the schema, and restart the dev server.
        </p>

        <ol className="mt-6 space-y-2.5">
          {STEPS.map((step, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">.env file</p>
            <button
              onClick={copyExample}
              className="flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
            >
              <Clipboard className="h-3.5 w-3.5" /> Copy example
            </button>
          </div>
          <pre className="mt-2 overflow-x-auto text-xs text-slate-600">{`VITE_SUPABASE_URL=https://your-project.supabase.co\nVITE_SUPABASE_ANON_KEY=your-anon-key`}</pre>
        </div>

        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <span className="font-bold">Security:</span> the SQL in <code className="font-semibold">supabase/schema.sql</code> includes Row Level
          Security policies so employees can only read and update their own tasks.
        </div>
      </div>
    </div>
  )
}
