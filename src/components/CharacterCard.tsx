import Link from "next/link"
import Image from "next/image"
import type { Character } from "@/src/lib/types"

const statusColors: Record<string, string> = {
  Alive: "bg-green-500",
  Dead: "bg-red-500",
  unknown: "bg-zinc-500",
}

export default function CharacterCard({ character }: { character: Character }) {
  return (
    <Link
      href={`/character/${character.id}`}
      className="group relative overflow-hidden rounded-2xl border border-white/5 bg-white/5 transition-all duration-500 hover:border-green-500/30 hover:bg-white/10 hover:shadow-2xl hover:shadow-green-500/5"
    >
      <div className="relative aspect-square overflow-hidden">
        <Image
          src={character.image}
          alt={character.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-all duration-700 group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-4">
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${
              statusColors[character.status] ?? "bg-zinc-500"
            }`}
          />
          <span className="text-xs font-medium text-zinc-400">
            {character.status}
          </span>
        </div>
        <h3 className="mt-1 text-lg font-bold text-white transition-colors group-hover:text-green-400">
          {character.name}
        </h3>
        <p className="text-sm text-zinc-400">
          {character.species} &middot; {character.gender}
        </p>
      </div>
    </Link>
  )
}
