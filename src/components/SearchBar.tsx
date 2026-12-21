"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Suggestion } from "@/lib/ygo";

type Props = { onSelect: (name: string) => void };

export default function SearchBar({ onSelect }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState("");
  const boxRef = useRef<HTMLDivElement>(null);

  const trimmed = query.trim();

  useEffect(() => {
    if (trimmed.length < 2) return;
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, { signal: ctrl.signal });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? "Search failed");
        setResults(json.results);
        setSearched(trimmed);
        setActive(-1);
        setOpen(true);
      } catch (e) {
        if ((e as Error).name !== "AbortError") {
          setError((e as Error).message);
          setSearched(trimmed);
        }
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [trimmed]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const pick = (name: string) => {
    setQuery(name);
    setOpen(false);
    onSelect(name);
  };

  const showResults = open && trimmed.length >= 2;

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const chosen = results[active] ?? results[0];
      if (chosen) pick(chosen.name);
      else if (trimmed) pick(trimmed);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={boxRef} className="relative w-full">
      <div className="hud group flex items-center gap-3 border border-neon-cyan/30 bg-panel/70 px-5 py-4 backdrop-blur transition focus-within:border-neon-cyan focus-within:shadow-glow-cyan">
        <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-neon-cyan" fill="none" stroke="currentColor" strokeWidth={2}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            if (e.target.value.trim().length < 2) setResults([]);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Search a card… e.g. Dark Magician"
          className="w-full bg-transparent text-lg text-white placeholder:text-gray-500 focus:outline-none"
          role="combobox"
          aria-expanded={showResults}
          aria-controls="card-suggestions"
          aria-autocomplete="list"
          autoComplete="off"
          spellCheck={false}
        />
        {loading && (
          <span className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-neon-purple border-t-transparent" />
        )}
      </div>

      {showResults && !loading && searched === trimmed && (
        <ul
          id="card-suggestions"
          role="listbox"
          className="absolute z-20 mt-2 max-h-96 w-full overflow-y-auto rounded-md border border-neon-purple/40 bg-panel/95 py-1 shadow-glow-purple backdrop-blur"
        >
          {error ? (
            <li className="px-4 py-3 text-sm text-red-400">⚠ {error}</li>
          ) : results.length === 0 ? (
            <li className="px-4 py-3 text-sm text-gray-400">No cards found for “{trimmed}”.</li>
          ) : (
            results.map((r, i) => (
              <li
                key={r.id}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(r.name);
                }}
                onMouseEnter={() => setActive(i)}
                className={`flex cursor-pointer items-center gap-3 px-3 py-2 transition ${
                  i === active ? "bg-neon-purple/20" : "hover:bg-white/5"
                }`}
              >
                {r.imageSmall && (
                  <Image src={r.imageSmall} alt="" width={34} height={48} unoptimized className="h-12 w-[34px] rounded-sm object-cover ring-1 ring-white/10" />
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">{r.name}</p>
                  <p className="truncate text-xs text-neon-cyan/80">{r.type}</p>
                </div>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
