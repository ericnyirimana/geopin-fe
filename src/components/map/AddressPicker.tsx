import { useState, useRef, useEffect } from 'react';
import clsx from 'clsx';
import type { Address } from '../../types';

interface AddressPickerProps {
  addresses: Address[];
  /** Shown when no query is typed; falls back to `addresses` if not provided */
  defaultAddresses?: Address[];
  value: Address | null;
  onChange: (address: Address) => void;
  placeholder?: string;
  disabled?: boolean;
}

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <span>{text}</span>;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <span>{text}</span>;
  return (
    <span>
      {text.slice(0, idx)}
      <mark className="bg-yellow-100 text-yellow-900 rounded-sm not-italic">{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </span>
  );
}

export function AddressPicker({ addresses, defaultAddresses, value, onChange, placeholder = 'Search by name or code…', disabled }: AddressPickerProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const pool = defaultAddresses ?? addresses;

  const codeMatchFirst = (list: Address[]) => {
    if (!query.trim()) return list;
    const q = query.toLowerCase();
    return [...list].sort((a, b) => {
      const aCode = a.code.toLowerCase().startsWith(q) ? 0 : 1;
      const bCode = b.code.toLowerCase().startsWith(q) ? 0 : 1;
      return aCode - bCode;
    });
  };

  const filtered = codeMatchFirst(
    query.trim().length === 0
      ? pool.slice(0, 8)
      : addresses.filter(a =>
          a.name.toLowerCase().includes(query.toLowerCase()) ||
          a.code.toLowerCase().includes(query.toLowerCase()) ||
          a.region.toLowerCase().includes(query.toLowerCase())
        ).slice(0, 8)
  );

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const select = (a: Address) => {
    onChange(a);
    setQuery('');
    setOpen(false);
  };

  const codeMatches = (code: string) =>
    query.trim() && code.toLowerCase().includes(query.toLowerCase());

  return (
    <div ref={containerRef} className="relative">
      {value && !open ? (
        <button
          type="button"
          onClick={() => { setOpen(true); setQuery(''); }}
          disabled={disabled}
          className={clsx(
            'w-full flex items-center gap-2 rounded-lg border border-blue-400 bg-blue-50 px-3 py-2 text-left text-sm',
            'hover:border-blue-500 transition-colors',
            disabled && 'opacity-50 cursor-not-allowed'
          )}
        >
          <svg className="h-3.5 w-3.5 text-blue-600 shrink-0" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
          </svg>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-slate-800 truncate">{value.name}</p>
            <p className="text-[10px] font-mono text-blue-600">{value.code}</p>
          </div>
          <svg className="h-3.5 w-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      ) : (
        <input
          type="text"
          autoFocus={open}
          value={query}
          placeholder={placeholder}
          disabled={disabled}
          onChange={e => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          className={clsx(
            'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm placeholder-slate-400',
            'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
            disabled && 'bg-slate-100 cursor-not-allowed'
          )}
        />
      )}

      {open && (
        <div className="absolute z-20 mt-1 w-full rounded-lg border border-slate-200 bg-white shadow-lg overflow-hidden">
          {filtered.length === 0 ? (
            <p className="px-3 py-3 text-xs text-slate-400 text-center">No addresses found</p>
          ) : (
            filtered.map(a => (
              <button
                key={a.id}
                type="button"
                onClick={() => select(a)}
                className="w-full flex items-start gap-2 px-3 py-2.5 text-left hover:bg-slate-50 border-b border-slate-50 last:border-0 transition-colors"
              >
                <svg className="h-3.5 w-3.5 text-slate-400 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                </svg>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-800 truncate">
                    <Highlight text={a.name} query={query} />
                  </p>
                  <p className={clsx(
                    'text-[10px] font-mono mt-0.5',
                    codeMatches(a.code) ? 'text-blue-600' : 'text-slate-400'
                  )}>
                    <Highlight text={a.code} query={query} />
                    <span className="text-slate-300"> · </span>
                    <span className="text-slate-400">{a.region}</span>
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
