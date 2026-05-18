import type { Metadata } from "next"
import Link from "next/link"
import { getCharactersPage } from "@/src/lib/api"
import CharacterCard from "@/src/components/CharacterCard"

export const metadata: Metadata = {
  title: "Rick & Morty Explorer",
  description: "Explore all characters from the Rick and Morty universe",
}

interface Props {
  searchParams: Promise<{ page?: string }>
}

export default async function HomePage({ searchParams }: Props) {
  const { page: pageParam } = await searchParams
  const currentPage = Math.max(1, Number(pageParam) || 1)
  const { characters, totalPages, total } = await getCharactersPage(currentPage)

  return (
    <>
      <section className="relative overflow-hidden border-b border-white/5 bg-gradient-to-b from-green-950/30 to-black">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(34,197,94,0.08),transparent_50%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Rick & Morty{" "}
              <span className="text-green-400">Universe</span>
            </h1>
            <p className="mt-4 text-lg leading-8 text-zinc-400">
              Browse through {total.toLocaleString()} characters from
              the multiverse. Click any character to see full details.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {characters.map((character) => (
            <CharacterCard key={character.id} character={character} />
          ))}
        </div>

        <div className="mt-12 flex items-center justify-center gap-4">
          {currentPage > 1 && (
            <Link
              href={`/?page=${currentPage - 1}`}
              className="rounded-xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-medium text-white transition-all duration-200 hover:border-green-500/30 hover:bg-green-500/10 hover:text-green-400"
            >
              &larr; Previous
            </Link>
          )}

          <span className="text-sm text-zinc-500">
            Page {currentPage} of {totalPages}
          </span>

          {currentPage < totalPages && (
            <Link
              href={`/?page=${currentPage + 1}`}
              className="rounded-xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-medium text-white transition-all duration-200 hover:border-green-500/30 hover:bg-green-500/10 hover:text-green-400"
            >
              Next &rarr;
            </Link>
          )}
        </div>
      </section>
    </>
  )
}
