import { getSearchEntityNames } from "../../lib/search/search-entities"

/**
 * Static search areas that are not backed by `/admin/search`.
 */
export const STATIC_SEARCH_AREAS = ["all", "command", "navigation"] as const

export type StaticSearchArea = (typeof STATIC_SEARCH_AREAS)[number]

/**
 * Areas shown in the search filter dropdown: static areas plus every
 * registered dynamic search entity.
 */
export function getSearchAreas(): string[] {
  const entities = getSearchEntityNames()
  return ["all", ...entities, "command", "navigation"]
}

export const DEFAULT_SEARCH_LIMIT = 3
export const SEARCH_LIMIT_INCREMENT = 20
