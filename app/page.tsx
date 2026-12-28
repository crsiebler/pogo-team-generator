import Image from 'next/image';
import { TeamManager } from '@/components/organisms';

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-screen-2xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <header className="mb-8 text-center sm:mb-12">
        <Image
          src="/logo.svg"
          alt=""
          width={96}
          height={96}
          className="mx-auto mb-4 h-16 w-16 sm:h-20 sm:w-20"
        />
        <h1 className="text-foreground mb-4 text-3xl font-bold sm:text-4xl lg:text-5xl">
          Pokémon GO PvP Team Generator
        </h1>
        <p className="text-muted-foreground text-base sm:text-lg lg:text-xl">
          Generate optimized teams for competitive PvP using genetic algorithms
        </p>
      </header>

      <TeamManager />
    </main>
  );
}
