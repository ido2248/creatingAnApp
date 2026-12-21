import CardSearchApp from "@/components/CardSearchApp";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center gap-10 px-4 py-12 md:py-20">
      <header className="text-center">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.5em] text-neon-cyan/80">Yu-Gi-Oh! Card Search</p>
        <h1 className="neon-text font-display text-4xl font-black tracking-wider md:text-6xl">CARD DATABASE</h1>
      </header>

      <CardSearchApp />

      <footer className="mt-auto pt-8 text-xs text-gray-600">
        Card data &amp; images from{" "}
        <a href="https://ygoprodeck.com/api-guide/" className="text-gray-400 hover:text-neon-cyan" target="_blank" rel="noreferrer">
          YGOPRODeck
        </a>
        . Not affiliated with Konami.
      </footer>
    </main>
  );
}
