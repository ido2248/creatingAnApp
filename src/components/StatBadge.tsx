type Props = {
  label: string;
  value: string | number;
  tone?: "cyan" | "purple" | "pink";
};

const tones = {
  cyan: "border-neon-cyan/50 text-neon-cyan shadow-[0_0_18px_rgb(34_211_238/0.2)]",
  purple: "border-neon-purple/50 text-neon-purple shadow-[0_0_18px_rgb(168_85_247/0.2)]",
  pink: "border-neon-pink/50 text-neon-pink shadow-[0_0_18px_rgb(244_114_182/0.2)]",
};

export default function StatBadge({ label, value, tone = "cyan" }: Props) {
  return (
    <div className={`hud flex flex-col items-center justify-center border bg-black/40 px-4 py-3 ${tones[tone]}`}>
      <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gray-400">{label}</span>
      <span className="font-display text-3xl font-bold tabular-nums">{value}</span>
    </div>
  );
}
