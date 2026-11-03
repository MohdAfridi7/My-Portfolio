'use client';

import { useId, useState, type ReactNode } from 'react';
import { emptyValue, type Field } from '@/lib/schema';

const inputCls = 'w-full rounded-lg border border-white/10 bg-ink px-3 py-2 text-sm text-bone outline-none transition placeholder:text-smoke focus:border-crimson';
const smallBtn = 'rounded-md border border-white/10 px-2 py-1 text-xs text-mist transition hover:border-white/25 hover:text-bone disabled:opacity-30';

type Props = { field: Field; value: unknown; onChange: (v: unknown) => void; depth: number; root?: boolean };

export function FieldEditor({ field, value, onChange, depth, root }: Props) {
  switch (field.type) {
    case 'text':
      return (
        <Labeled label={field.label} optional={field.optional} help={field.help} count={field.max ? { len: str(value).length, max: field.max } : undefined}>
          {field.multiline ? (
            <textarea className={`${inputCls} min-h-24`} rows={4} value={str(value)} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />
          ) : (
            <input className={inputCls} value={str(value)} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />
          )}
        </Labeled>
      );

    case 'color':
      return (
        <Labeled label={field.label}>
          <div className="flex items-center gap-2">
            <input type="color" value={toHex6(str(value))} onChange={(e) => onChange(e.target.value)} className="h-9 w-12 cursor-pointer rounded border border-white/10 bg-transparent p-0.5" />
            <input className={inputCls} value={str(value)} onChange={(e) => onChange(e.target.value)} />
          </div>
        </Labeled>
      );

    case 'select':
      return (
        <Labeled label={field.label}>
          <select className={inputCls} value={str(value)} onChange={(e) => onChange(e.target.value)}>
            {field.options.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </Labeled>
      );

    case 'file':
      return <FileField field={field} value={str(value)} onChange={onChange} />;

    case 'strings': {
      const items = arr(value).map(str);
      const set = (next: string[]) => onChange(next);
      return (
        <Labeled label={field.label} help={field.help}>
          <div className="space-y-2">
            {items.map((it, i) => (
              <div key={i} className="flex gap-2">
                <textarea
                  className={`${inputCls} min-h-10`}
                  rows={it.length > 90 ? 3 : 1}
                  value={it}
                  onChange={(e) => set(items.map((x, j) => (j === i ? e.target.value : x)))}
                />
                <ItemTools index={i} count={items.length} onMove={(d) => set(move(items, i, d))} onRemove={() => set(items.filter((_, j) => j !== i))} />
              </div>
            ))}
            <button type="button" className={smallBtn} onClick={() => set([...items, ''])}>
              + Add
            </button>
          </div>
        </Labeled>
      );
    }

    case 'object': {
      const obj = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;
      const body = (
        <div className="grid gap-4 sm:grid-cols-2">
          {Object.entries(field.fields).map(([k, sub]) => (
            <div key={k} className={wide(sub) ? 'sm:col-span-2' : ''}>
              <FieldEditor field={sub} value={obj[k]} onChange={(v) => onChange({ ...obj, [k]: v })} depth={depth + 1} />
            </div>
          ))}
        </div>
      );
      if (root) return body;
      return (
        <fieldset className="rounded-xl border border-white/10 p-4">
          <legend className="px-2 text-xs uppercase tracking-wider text-mist">{field.label}</legend>
          {body}
        </fieldset>
      );
    }

    case 'list': {
      const items = arr(value);
      const set = (next: unknown[]) => onChange(next);
      const isInline = field.item.type !== 'object';
      return (
        <div>
          {!root && <p className="mb-2 text-xs uppercase tracking-wider text-mist">{field.label}</p>}
          <div className="space-y-3">
            {items.map((it, i) =>
              isInline ? (
                <div key={i} className="flex gap-2">
                  <div className="flex-1">
                    <FieldEditor field={field.item} value={it} onChange={(v) => set(items.map((x, j) => (j === i ? v : x)))} depth={depth + 1} />
                  </div>
                  <ItemTools index={i} count={items.length} onMove={(d) => set(move(items, i, d))} onRemove={() => set(items.filter((_, j) => j !== i))} />
                </div>
              ) : (
                <details key={i} open={items.length <= 1} className="rounded-xl border border-white/10 bg-ink-2/60">
                  <summary className="flex cursor-pointer items-center gap-3 px-4 py-3 text-sm">
                    <span className="text-smoke">{i + 1}.</span>
                    <span className="min-w-0 flex-1 truncate">{itemTitle(it, field.titleKey) || 'Untitled'}</span>
                    <span onClick={(e) => e.preventDefault()}>
                      <ItemTools index={i} count={items.length} onMove={(d) => set(move(items, i, d))} onRemove={() => confirm('Remove this item?') && set(items.filter((_, j) => j !== i))} />
                    </span>
                  </summary>
                  <div className="border-t border-white/10 p-4">
                    <FieldEditor field={field.item} value={it} onChange={(v) => set(items.map((x, j) => (j === i ? v : x)))} depth={depth + 1} root />
                  </div>
                </details>
              ),
            )}
            <button type="button" className={smallBtn} onClick={() => set([...items, emptyValue(field.item)])}>
              + Add {field.item.type === 'object' ? field.item.label.toLowerCase() : 'item'}
            </button>
          </div>
        </div>
      );
    }
  }
}

/* ------------------------------ File upload ------------------------------ */

/** Files uploaded in this browser session. If one is replaced/removed before Save, it is deleted from Cloudinary right away. */
const uploadedThisSession = new Set<string>();

function discardOrphan(url: string) {
  if (!url || !uploadedThisSession.has(url)) return;
  uploadedThisSession.delete(url);
  fetch('/api/admin/upload', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url }) }).catch(() => null);
}

function FileField({ field, value, onChange }: { field: Extract<Field, { type: 'file' }>; value: string; onChange: (v: unknown) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const id = useId();
  const isPdf = field.accept.includes('pdf');
  const onCloudinary = value.startsWith('https://res.cloudinary.com/');

  async function upload(file: File) {
    setBusy(true);
    setErr('');
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: form });
      const body = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !body.url) {
        setErr(body.error || `Upload failed (${res.status})`);
        return;
      }
      uploadedThisSession.add(body.url);
      discardOrphan(value); // an unsaved earlier upload is removed from Cloudinary; saved files are removed when you press Save
      onChange(body.url);
    } catch {
      setErr('Network error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Labeled label={field.label} optional={field.optional} help={field.help}>
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor={id} className={`${smallBtn} cursor-pointer`}>
            {busy ? 'Uploading…' : value ? 'Replace file' : 'Upload file'}
          </label>
          <input
            id={id}
            type="file"
            accept={field.accept}
            className="hidden"
            disabled={busy}
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) upload(f);
            }}
          />
          {value && (
            <button
              type="button"
              className={`${smallBtn} hover:!border-crimson hover:!text-crimson-2`}
              onClick={() => {
                discardOrphan(value);
                onChange('');
              }}
            >
              Remove
            </button>
          )}
          {value && (
            <a href={value} target="_blank" rel="noreferrer" className="text-xs text-mist underline hover:text-bone">
              Open ↗
            </a>
          )}
          {value && !isPdf && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="h-12 w-12 rounded bg-white/5 object-cover" />
          )}
          <span className="text-[11px] text-smoke">{value ? (onCloudinary ? 'Stored on Cloudinary' : 'Local default file (upload to move it to Cloudinary)') : 'No file'}</span>
        </div>
        {err && <p className="text-xs text-crimson-2">{err}</p>}
      </div>
    </Labeled>
  );
}

/* --------------------------------- Helpers -------------------------------- */

function Labeled({ label, optional, help, count, children }: { label: string; optional?: boolean; help?: string; count?: { len: number; max: number }; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 flex items-baseline justify-between gap-3 text-xs text-mist">
        <span>
          {label}
          {optional && <span className="ml-1 text-smoke">(optional)</span>}
        </span>
        {count && (
          <span className={count.len > count.max ? 'text-amber-300' : count.len > 0 ? 'text-emerald-300/80' : 'text-smoke'}>
            {count.len}/{count.max}
          </span>
        )}
      </span>
      {children}
      {help && <span className="mt-1 block text-[11px] leading-snug text-smoke">{help}</span>}
    </label>
  );
}

function ItemTools({ index, count, onMove, onRemove }: { index: number; count: number; onMove: (d: -1 | 1) => void; onRemove: () => void }) {
  return (
    <span className="flex shrink-0 items-start gap-1">
      <button type="button" className={smallBtn} disabled={index === 0} onClick={() => onMove(-1)} aria-label="Move up">
        ↑
      </button>
      <button type="button" className={smallBtn} disabled={index === count - 1} onClick={() => onMove(1)} aria-label="Move down">
        ↓
      </button>
      <button type="button" className={`${smallBtn} hover:!border-crimson hover:!text-crimson-2`} onClick={onRemove} aria-label="Remove">
        ✕
      </button>
    </span>
  );
}

const str = (v: unknown) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const wide = (f: Field) => !(f.type === 'color' || f.type === 'select' || (f.type === 'text' && !f.multiline));

function move<T>(items: T[], i: number, d: -1 | 1): T[] {
  const j = i + d;
  if (j < 0 || j >= items.length) return items;
  const next = items.slice();
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

function itemTitle(item: unknown, key?: string) {
  if (key && item && typeof item === 'object') return str((item as Record<string, unknown>)[key]);
  return '';
}

/** <input type=color> only understands #rrggbb. */
function toHex6(c: string) {
  if (/^#[0-9a-f]{6}$/i.test(c)) return c;
  if (/^#[0-9a-f]{3}$/i.test(c)) return '#' + c.slice(1).split('').map((x) => x + x).join('');
  if (/^#[0-9a-f]{8}$/i.test(c)) return c.slice(0, 7);
  return '#000000';
}
