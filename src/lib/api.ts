import type { ApiResponse, Character, SearchParams } from "./types"

const BASE_URL = "https://rickandmortyapi.com/api"

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options)
  if (!res.ok) throw new Error(`API error ${res.status}: ${res.statusText}`)
  return res.json()
}

export async function getAllCharacters(): Promise<Character[]> {
  const all: Character[] = []
  let nextUrl: string | null = `${BASE_URL}/character`

  while (nextUrl) {
    const data: ApiResponse = await fetchJson<ApiResponse>(nextUrl, { cache: "force-cache" })
    all.push(...data.results)
    nextUrl = data.info.next
  }

  return all
}

export async function getCharactersPage(page: number = 1): Promise<{ characters: Character[]; totalPages: number; total: number }> {
  const data: ApiResponse = await fetchJson<ApiResponse>(
    `${BASE_URL}/character?page=${page}`,
    { cache: "force-cache" }
  )
  return {
    characters: data.results,
    totalPages: data.info.pages,
    total: data.info.count,
  }
}

export async function getCharacterById(id: number): Promise<Character> {
  return fetchJson<Character>(`${BASE_URL}/character/${id}`, {
    next: { revalidate: 864000 },
  })
}

export async function getAllCharacterIds(): Promise<{ id: string }[]> {
  const data = await fetchJson<ApiResponse>(`${BASE_URL}/character`, {
    cache: "force-cache",
  })
  return data.results.map((char) => ({ id: char.id.toString() }))
}

export async function searchCharacters(
  params: SearchParams
): Promise<Character[]> {
  const query = new URLSearchParams()
  if (params.name) query.set("name", params.name)
  if (params.status) query.set("status", params.status)
  if (params.species) query.set("species", params.species)
  if (params.type) query.set("type", params.type)
  if (params.gender) query.set("gender", params.gender)

  const url = `${BASE_URL}/character?${query.toString()}`
  const res = await fetch(url)

  if (res.status === 404) return []
  if (!res.ok) throw new Error(`Search failed: ${res.status}`)

  const data: ApiResponse = await res.json()
  return data.results
}
