import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getAllCharacterIds, getCharacterById } from "@/src/lib/api"
import type { Metadata } from "next"
import type { Character } from "@/src/lib/types"

interface Props {
  params: Promise<{ id: string }>
}

export async function generateStaticParams() {
  return getAllCharacterIds()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  try {
    const character = await getCharacterById(Number(id))
    return {
      title: `${character.name} - Rick & Morty Explorer`,
      description: `${character.name} is a ${character.status.toLowerCase()} ${character.species.toLowerCase()} from ${character.origin.name}`,
    }
  } catch {
    return { title: "Character Not Found" }
  }
}

export const revalidate = 864000

export const dynamicParams = true

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between border-b border-white/5 py-3">
      <span className="text-sm font-medium text-zinc-500">{label}</span>
      <span className="text-right text-sm text-white">{value || "Unknown"}</span>
    </div>
  )
}

function Badge({ label, variant = "default" }: { label: string; variant?: "default" | "green" | "red" | "yellow" }) {
  const colors: Record<string, string> = {
    default: "bg-zinc-800 text-zinc-300",
    green: "bg-green-500/20 text-green-400",
    red: "bg-red-500/20 text-red-400",
    yellow: "bg-yellow-500/20 text-yellow-400",
  }
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${colors[variant]}`}>
      {label}
    </span>
  )
}

function EpisodeList({ episodes }: { episodes: string[] }) {
  const episodeNumbers = episodes.map((ep) => {
    const parts = ep.split("/")
    return parts[parts.length - 1]
  })

  return (
    <div className="flex flex-wrap gap-1.5">
      {episodeNumbers.slice(0, 20).map((num) => (
        <span
          key={num}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-white/5 text-xs font-medium text-zinc-400"
          title={`Episode ${num}`}
        >
          {num}
        </span>
      ))}
      {episodeNumbers.length > 20 && (
        <span className="inline-flex h-7 items-center rounded-md bg-white/5 px-2 text-xs font-medium text-zinc-500">
          +{episodeNumbers.length - 20}
        </span>
      )}
    </div>
  )
}

const statusVariant: Record<string, "green" | "red" | "yellow"> = {
  Alive: "green",
  Dead: "red",
  unknown: "yellow",
}

export default async function CharacterDetailPage({ params }: Props) {
  const { id } = await params
  let character: Character

  try {
    character = await getCharacterById(Number(id))
  } catch {
    notFound()
  }

  const episodeCount = character.episode.length
  const createdDate = new Date(character.created).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-2 text-sm text-zinc-500 transition-colors hover:text-green-400"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to characters
      </Link>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <div className="sticky top-24">
            <div className="relative mx-auto aspect-square w-full max-w-xs overflow-hidden rounded-2xl border border-white/10 shadow-2xl shadow-green-500/5">
              <Image
                src={character.image}
                alt={character.name}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
                priority
              />
            </div>

            <div className="mt-6 text-center lg:text-left">
              <h1 className="text-2xl font-bold text-white">
                {character.name}
              </h1>
              <div className="mt-2 flex flex-wrap justify-center gap-2 lg:justify-start">
                <Badge label={character.status} variant={statusVariant[character.status] ?? "default"} />
                <Badge label={character.species} />
                <Badge label={character.gender} />
              </div>
              <p className="mt-4 text-sm text-zinc-500">
                Appears in {episodeCount} episode{episodeCount !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm sm:p-8">
            <h2 className="mb-6 text-lg font-semibold text-white">
              Character Information
            </h2>

            <InfoRow label="ID" value={`#${character.id}`} />
            <InfoRow label="Name" value={character.name} />
            <InfoRow label="Status" value={character.status} />
            <InfoRow label="Species" value={character.species} />
            <InfoRow label="Type" value={character.type || "N/A"} />
            <InfoRow label="Gender" value={character.gender} />
            <InfoRow label="Origin" value={character.origin.name} />
            <InfoRow label="Location" value={character.location.name} />
            <InfoRow label="Created" value={createdDate} />

            <div className="mt-8">
              <h3 className="mb-3 text-sm font-medium text-zinc-500 uppercase tracking-wider">
                Episodes ({episodeCount})
              </h3>
              <EpisodeList episodes={character.episode} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
