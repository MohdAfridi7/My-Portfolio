'use client';

import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import type { PortfolioData, PortfolioKey } from '@/data/portfolio';
import { SCHEMA, SECTION_KEYS } from '@/lib/schema';
import { FieldEditor } from './FieldEditor';

type Notice = { kind: 'ok' | 'err'; text: string } | null;

async function readJson(res: Response): Promise<{ error?: string; data?: unknown }> {
  try {
    return await res.json();
  } catch {
    return { error: `Server error (${res.status})` };
  }
}

export default function AdminApp({ data, dbReady, cloudReady }: { data: PortfolioData | null; dbReady: boolean; cloudReady: boolean }) {
  return data ? <Editor initial={data} dbReady={dbReady} cloudReady={cloudReady} /> : <Login dbReady={dbReady} />;
}

/* ---------------------------------- Login --------------------------------- */

function Login({ dbReady }: { dbReady: boolean }) {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const body = await readJson(res);
      if (!res.ok) setError(body.error || 'Login failed');
      else router.refresh();
    } catch {
      setError('Network error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-ink px-4 text-bone">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-white/10 bg-ink-2 p-7 shadow-2xl">
        <p className="font-display text-3xl tracking-wider text-crimson">ADMIN</p>
        <h1 className="mb-6 mt-1 text-sm text-mist">Sign in to edit the portfolio</h1>
        {!dbReady && <Banner tone="warn">MONGODB_URI is not set. Add it to .env.local first, otherwise changes cannot be saved.</Banner>}
        <label className="mb-1 block text-xs text-mist">Username</label>
        <input className={inputCls} value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoFocus required />
        <label className="mb-1 mt-4 block text-xs text-mist">Password</label>
        <input className={inputCls} type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        {error && <p className="mt-4 text-sm text-crimson-2">{error}</p>}
        <button disabled={busy} className="mt-6 w-full rounded-lg bg-crimson px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-crimson-2 disabled:opacity-60">
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </main>
  );
}

/* --------------------------------- Editor --------------------------------- */

function Editor({ initial, dbReady, cloudReady }: { initial: PortfolioData; dbReady: boolean; cloudReady: boolean }) {
  const router = useRouter();
  const [saved, setSaved] = useState<PortfolioData>(initial);
  const [key, setKey] = useState<PortfolioKey>(SECTION_KEYS[0]);
  const [draft, setDraft] = useState<unknown>(() => structuredClone(initial[SECTION_KEYS[0]]));
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(saved[key]), [draft, saved, key]);
  const section = SCHEMA[key];

  function select(next: PortfolioKey) {
    if (next === key) return setMenuOpen(false);
    if (dirty && !confirm('You have unsaved changes in this section. Discard them?')) return;
    setKey(next);
    setDraft(structuredClone(saved[next]));
    setNotice(null);
    setMenuOpen(false);
  }

  async function save() {
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/portfolio/${key}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });
      const body = await readJson(res);
      if (res.status === 401) return router.refresh();
      if (!res.ok) return setNotice({ kind: 'err', text: body.error || 'Save failed' });
      setSaved((s) => ({ ...s, [key]: body.data }) as PortfolioData);
      setDraft(structuredClone(body.data));
      setNotice({ kind: 'ok', text: 'Saved. The live site is updated.' });
    } catch {
      setNotice({ kind: 'err', text: 'Network error' });
    } finally {
      setBusy(false);
    }
  }

  async function resetToDefault() {
    if (!confirm(`Reset "${section.title}" to the built-in default content? Your saved changes for this section will be removed.`)) return;
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/portfolio/${key}`, { method: 'DELETE' });
      const body = await readJson(res);
      if (res.status === 401) return router.refresh();
      if (!res.ok) return setNotice({ kind: 'err', text: body.error || 'Reset failed' });
      setSaved((s) => ({ ...s, [key]: body.data }) as PortfolioData);
      setDraft(structuredClone(body.data));
      setNotice({ kind: 'ok', text: 'Reset to default.' });
    } catch {
      setNotice({ kind: 'err', text: 'Network error' });
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    if (dirty && !confirm('You have unsaved changes. Log out anyway?')) return;
    await fetch('/api/admin/logout', { method: 'POST' }).catch(() => null);
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-ink text-bone md:flex">
      {/* top bar (mobile) */}
      <div className="flex items-center justify-between border-b border-white/10 bg-ink-2 px-4 py-3 md:hidden">
        <span className="font-display text-xl tracking-wider text-crimson">ADMIN</span>
        <button onClick={() => setMenuOpen((v) => !v)} className={btnGhost}>
          {menuOpen ? 'Close' : 'Sections'}
        </button>
      </div>

      <aside className={`${menuOpen ? 'block' : 'hidden'} border-white/10 bg-ink-2 md:sticky md:top-0 md:block md:h-screen md:w-64 md:shrink-0 md:overflow-y-auto md:border-r`}>
        <div className="hidden p-5 md:block">
          <p className="font-display text-3xl tracking-wider text-crimson">ADMIN</p>
          <p className="text-xs text-mist">Portfolio content</p>
        </div>
        <nav className="px-3 pb-4">
          {SECTION_KEYS.map((k) => (
            <button
              key={k}
              onClick={() => select(k)}
              className={`mb-1 block w-full rounded-lg px-3 py-2 text-left text-sm transition ${k === key ? 'bg-crimson/15 text-bone' : 'text-mist hover:bg-white/5 hover:text-bone'}`}
            >
              {SCHEMA[k].title}
            </button>
          ))}
        </nav>
        <div className="space-y-2 border-t border-white/10 p-4">
          <a href="/" target="_blank" rel="noreferrer" className={`${btnGhost} block text-center`}>
            View site ↗
          </a>
          <button onClick={logout} className={`${btnGhost} w-full`}>
            Log out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b border-white/10 bg-ink/90 px-4 py-3 backdrop-blur sm:px-8">
          <div className="mr-auto min-w-0">
            <h1 className="truncate text-lg font-semibold">{section.title}</h1>
            <p className="truncate text-xs text-mist">{section.hint}</p>
          </div>
          {dirty && <span className="text-xs text-amber-300">Unsaved changes</span>}
          <button onClick={resetToDefault} disabled={busy} className={btnGhost}>
            Reset to default
          </button>
          <button onClick={() => setDraft(structuredClone(saved[key]))} disabled={busy || !dirty} className={btnGhost}>
            Discard
          </button>
          <button onClick={save} disabled={busy || !dirty} className="rounded-lg bg-crimson px-5 py-2 text-sm font-semibold text-white transition hover:bg-crimson-2 disabled:opacity-50">
            {busy ? 'Saving…' : 'Save'}
          </button>
        </header>

        <div className="mx-auto max-w-4xl px-4 py-6 sm:px-8">
          {!dbReady && <Banner tone="warn">MONGODB_URI is not set — you can edit, but saving will fail until the database is configured.</Banner>}
          {!cloudReady && <Banner tone="warn">Cloudinary is not configured (CLOUDINARY_CLOUD_NAME / API_KEY / API_SECRET in .env.local) — image and resume uploads will fail until it is.</Banner>}
          {notice && <Banner tone={notice.kind === 'ok' ? 'ok' : 'err'}>{notice.text}</Banner>}
          <FieldEditor field={section.field} value={draft} onChange={setDraft} depth={0} root />
        </div>
      </main>
    </div>
  );
}

/* --------------------------------- Shared --------------------------------- */

const inputCls = 'w-full rounded-lg border border-white/10 bg-ink px-3 py-2 text-sm text-bone outline-none transition placeholder:text-smoke focus:border-crimson';
const btnGhost = 'rounded-lg border border-white/10 px-3 py-2 text-sm text-mist transition hover:border-white/25 hover:text-bone disabled:opacity-40';

function Banner({ tone, children }: { tone: 'ok' | 'err' | 'warn'; children: ReactNode }) {
  const cls =
    tone === 'ok' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200' : tone === 'err' ? 'border-crimson/40 bg-crimson/10 text-crimson-2' : 'border-amber-400/30 bg-amber-400/10 text-amber-200';
  return (
    <p role="status" className={`mb-5 rounded-lg border px-4 py-3 text-sm ${cls}`}>
      {children}
    </p>
  );
}
