"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import type { Character, SearchParams } from "@/src/lib/types"

const statusOptions = ["", "Alive", "Dead", "unknown"]
const genderOptions = ["", "Female", "Male", "Genderless", "unknown"]

export default function SearchPage() {
  const [filters, setFilters] = useState<SearchParams>({
    name: "",
    status: "",
    species: "",
    type: "",
    gender: "",
  })
  const [results, setResults] = useState<Character[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    const hasFilters = Object.values(filters).some((v) => v.length > 0)
    if (!hasFilters) {
      setResults([])
      return
    }

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    const timer = setTimeout(async () => {
      setLoading(true)
      setError(null)
      try {
        const query = new URLSearchParams()
        if (filters.name) query.set("name", filters.name)
        if (filters.status) query.set("status", filters.status)
        if (filters.species) query.set("species", filters.species)
        if (filters.type) query.set("type", filters.type)
        if (filters.gender) query.set("gender", filters.gender)

        const url = `https://rickandmortyapi.com/api/character?${query.toString()}`
        const res = await fetch(url, { signal: controller.signal })

        if (res.status === 404) {
          setResults([])
          return
        }
        if (!res.ok) throw new Error(`Error ${res.status}`)

        const data = await res.json()
        if (!controller.signal.aborted) {
          setResults(data.results)
        }
      } catch (e) {
        if (controller.signal.aborted) return
        setError(e instanceof Error ? e.message : "Search failed")
        setResults([])
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }, 400)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [filters])

  function updateField(key: keyof SearchParams, value: string) {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  const statusColor = (status: string) => {
    switch (status) {
      case "Alive":
        return "bg-green-500"
      case "Dead":
        return "bg-red-500"
      default:
        return "bg-zinc-500"
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-white">
          Search Characters
        </h1>
        <p className="mt-2 text-zinc-400">
          Find characters by name, status, species, type, or gender
        </p>
      </div>

      <div className="mx-auto mb-10 max-w-3xl">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
          <div className="mb-4">
            <input
              type="text"
              placeholder="Search by name..."
              value={filters.name}
              onChange={(e) => updateField("name", e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-zinc-500 outline-none transition-all duration-200 focus:border-green-500/50 focus:ring-2 focus:ring-green-500/20"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-500 uppercase tracking-wider">
                Status
              </label>
              <select
                value={filters.status}
                onChange={(e) => updateField("status", e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white outline-none transition-all duration-200 focus:border-green-500/50 focus:ring-2 focus:ring-green-500/20"
              >
                {statusOptions.map((opt) => (
                  <option key={opt} value={opt} className="bg-zinc-900">
                    {opt || "All"}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-500 uppercase tracking-wider">
                Gender
              </label>
              <select
                value={filters.gender}
                onChange={(e) => updateField("gender", e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white outline-none transition-all duration-200 focus:border-green-500/50 focus:ring-2 focus:ring-green-500/20"
              >
                {genderOptions.map((opt) => (
                  <option key={opt} value={opt} className="bg-zinc-900">
                    {opt || "All"}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-500 uppercase tracking-wider">
                Species
              </label>
              <input
                type="text"
                placeholder="e.g. Human"
                value={filters.species}
                onChange={(e) => updateField("species", e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white placeholder-zinc-600 outline-none transition-all duration-200 focus:border-green-500/50 focus:ring-2 focus:ring-green-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-500 uppercase tracking-wider">
                Type
              </label>
              <input
                type="text"
                placeholder="e.g. Clone"
                value={filters.type}
                onChange={(e) => updateField("type", e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white placeholder-zinc-600 outline-none transition-all duration-200 focus:border-green-500/50 focus:ring-2 focus:ring-green-500/20"
              />
            </div>
          </div>
        </div>
      </div>

      {loading && (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-green-500 border-t-transparent" />
        </div>
      )}

      {error && (
        <div className="mx-auto max-w-md rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-center text-red-400">
          {error}
        </div>
      )}

      {!loading && !error && results.length === 0 && (
        <div className="py-20 text-center">
          <p className="text-zinc-500">
            {Object.values(filters).some((v) => v.length > 0)
              ? "No characters found matching your criteria."
              : "Start typing or select filters to search."}
          </p>
        </div>
      )}

      {!loading && results.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {results.map((char) => (
            <Link
              key={char.id}
              href={`/character/${char.id}`}
              className="group relative overflow-hidden rounded-2xl border border-white/5 bg-white/5 transition-all duration-500 hover:border-green-500/30 hover:bg-white/10 hover:shadow-2xl hover:shadow-green-500/5"
            >
              <div className="relative aspect-square overflow-hidden">
                <Image
                  src={char.image}
                  alt={char.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                  className="object-cover transition-all duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <div className="flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${statusColor(char.status)}`} />
                  <span className="text-xs text-zinc-400">{char.status}</span>
                </div>
                <h3 className="mt-0.5 text-sm font-bold text-white transition-colors group-hover:text-green-400">
                  {char.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
