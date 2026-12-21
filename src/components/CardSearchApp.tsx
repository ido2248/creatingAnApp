"use client";

import { useCallback, useEffect, useState } from "react";
import type { Card } from "@/lib/ygo";
import SearchBar from "./SearchBar";
import RecentSearches from "./RecentSearches";
import CardDetails from "./CardDetails";

const STORAGE_KEY = "ygo-recent";
const MAX_RECENT = 8;

export default function CardSearchApp() {
  const [card, setCard] = useState<Card | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage after mount
      if (Array.isArray(saved)) setRecent(saved.filter((s) => typeof s === "string"));
    } catch {
      /* ignore corrupt storage */
    }
  }, []);

  const saveRecent = (next: string[]) => {
    setRecent(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const loadCard = useCallback(async (name: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/card?name=${encodeURIComponent(name)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Something went wrong");
      const found: Card = json.card;
      setCard(found);
      setRecent((prev) => {
        const next = [found.name, ...prev.filter((n) => n !== found.name)].slice(0, MAX_RECENT);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        return next;
      });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <div className="flex w-full flex-col gap-6">
      <SearchBar onSelect={loadCard} />
      <RecentSearches items={recent} onSelect={loadCard} onClear={() => saveRecent([])} />

      {loading && (
        <div className="flex items-center justify-center gap-3 py-16 font-display text-sm tracking-[0.3em] text-neon-cyan">
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-neon-cyan border-t-transparent" />
          SUMMONING…
        </div>
      )}

      {!loading && error && (
        <div className="hud border border-red-500/40 bg-red-500/10 px-6 py-5 text-center text-red-300">
          {error === "Card not found" ? "No card with that exact name. Try picking one from the suggestions." : error}
        </div>
      )}

      {!loading && !error && card && <CardDetails card={card} />}

      {!loading && !error && !card && (
        <div className="hud border border-dashed border-white/10 bg-white/[0.02] px-6 py-16 text-center">
          <p className="font-display text-lg tracking-widest text-gray-400">DRAW YOUR CARD</p>
          <p className="mt-2 text-sm text-gray-500">Start typing a card name to search over 13,000 cards.</p>
        </div>
      )}
    </div>
  );
}
