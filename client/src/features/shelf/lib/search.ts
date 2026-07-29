import type { Part, Shelf } from '../types'

export interface SearchResult {
  matchCount: number             // 一致した部品の総数
  matchedDrawerIds: Set<string>  // 一致部品を含む引き出しの id
}

function partMatches(part: Part, q: string): boolean {
  const fields = [
    part.name,
    part.model,
    part.partNumber,
    ...Object.values(part.custom ?? {}),
  ]
  return fields.some((f) => f.toLowerCase().includes(q))
}

export function searchShelves(shelves: Shelf[], query: string): SearchResult {
  const q = query.trim().toLowerCase()
  const matchedDrawerIds = new Set<string>()
  let matchCount = 0
  if (q === '') return { matchCount, matchedDrawerIds }

  for (const shelf of shelves) {
    for (const drawer of shelf.drawers) {
      let drawerHit = false
      for (const part of drawer.parts) {
        if (partMatches(part, q)) {
          matchCount++
          drawerHit = true
        }
      }
      if (drawerHit) matchedDrawerIds.add(drawer.id)
    }
  }
  return { matchCount, matchedDrawerIds }
}
