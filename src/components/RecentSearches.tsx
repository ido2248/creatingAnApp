"use client";

type Props = {
  items: string[];
  onSelect: (name: string) => void;
  onClear: () => void;
};

export default function RecentSearches({ items, onSelect, onClear }: Props) {
  if (items.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-gray-500">Recent</span>
      {items.map((name) => (
        <button
          key={name}
          type="button"
          onClick={() => onSelect(name)}
          className="rounded-full border border-neon-cyan/25 bg-neon-cyan/5 px-3 py-1 text-xs text-gray-200 transition hover:border-neon-cyan hover:text-neon-cyan hover:shadow-glow-cyan"
        >
          {name}
        </button>
      ))}
      <button
        type="button"
        onClick={onClear}
        className="ml-1 text-xs text-gray-500 underline-offset-4 transition hover:text-neon-pink hover:underline"
      >
        clear
      </button>
    </div>
  );
}
