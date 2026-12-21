import Image from "next/image";
import type { Card } from "@/lib/ygo";
import StatBadge from "./StatBadge";

const attributeStyles: Record<string, string> = {
  DARK: "bg-purple-500/20 text-purple-300 border-purple-400/60",
  LIGHT: "bg-yellow-400/15 text-yellow-200 border-yellow-300/60",
  FIRE: "bg-red-500/20 text-red-300 border-red-400/60",
  WATER: "bg-blue-500/20 text-blue-300 border-blue-400/60",
  EARTH: "bg-amber-600/20 text-amber-300 border-amber-500/60",
  WIND: "bg-green-500/20 text-green-300 border-green-400/60",
  DIVINE: "bg-yellow-500/25 text-yellow-300 border-yellow-500/70",
};

const stat = (n: number | null) => (n === null ? "—" : n < 0 ? "?" : n);

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/5 py-2 text-sm">
      <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-500">{label}</span>
      <span className="text-right text-gray-100">{children}</span>
    </div>
  );
}

export default function CardDetails({ card }: { card: Card }) {
  const isSpellTrap = card.frameType === "spell" || card.frameType === "trap";
  const isLink = card.frameType === "link";
  const isXyz = card.frameType.startsWith("xyz");
  const levelLabel = isXyz ? "Rank" : "Level";

  return (
    <article
      key={card.id}
      className="animate-card-in hud grid gap-8 border border-neon-purple/40 bg-panel/80 p-6 shadow-glow-purple backdrop-blur md:grid-cols-[300px_1fr] md:p-8"
    >
      <div className="mx-auto w-full max-w-[300px]">
        <div className="relative aspect-[421/614] overflow-hidden rounded-md ring-1 ring-neon-cyan/40 shadow-[0_0_40px_rgb(34_211_238/0.25)]">
          {card.imageUrl && (
            <Image src={card.imageUrl} alt={card.name} fill sizes="300px" className="object-cover" loading="eager" />
          )}
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-5">
        <header>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-neon-cyan">{card.type}</p>
          <h2 className="font-display text-2xl font-bold leading-tight text-white md:text-3xl">{card.name}</h2>
        </header>

        {!isSpellTrap && (
          <div className="grid grid-cols-2 gap-3">
            <StatBadge label="ATK" value={stat(card.atk)} tone="pink" />
            <StatBadge label="DEF" value={isLink ? "—" : stat(card.def)} tone="cyan" />
          </div>
        )}

        <div>
          {!isSpellTrap && (
            <Row label={isLink ? "Link" : levelLabel}>
              {isLink ? (
                <span className="font-display text-neon-cyan">LINK-{card.linkval}</span>
              ) : card.level ? (
                <span className="inline-flex items-center gap-2">
                  <span className={`tracking-tight ${isXyz ? "text-gray-300" : "text-yellow-400"} drop-shadow-[0_0_6px_rgb(250_204_21/0.6)]`}>
                    {(isXyz ? "✦" : "★").repeat(card.level)}
                  </span>
                  <span className="font-display text-xs text-gray-400">{card.level}</span>
                </span>
              ) : (
                "—"
              )}
            </Row>
          )}
          {!isSpellTrap && card.attribute && (
            <Row label="Attribute">
              <span
                className={`rounded border px-2 py-0.5 font-display text-xs font-bold tracking-widest ${
                  attributeStyles[card.attribute] ?? "border-white/20 text-gray-200"
                }`}
              >
                {card.attribute}
              </span>
            </Row>
          )}
          <Row label="Type">{isSpellTrap ? `${card.race} ${card.frameType === "spell" ? "Spell" : "Trap"}` : card.race}</Row>
          <Row label="Card">{card.type}</Row>
        </div>

        <section>
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-500">
            {card.type.includes("Normal Monster") ? "Lore" : "Effect"}
          </h3>
          <p className="lore max-h-56 overflow-y-auto whitespace-pre-line rounded border border-white/10 bg-black/40 p-4 text-sm leading-relaxed text-gray-200">
            {card.desc}
          </p>
        </section>
      </div>
    </article>
  );
}
