import { DynamicSearchResultItem } from "../../components/search/types"

export type SearchEntityTransform = (item: any) => DynamicSearchResultItem

type SearchLabelTranslator = (
  key: string,
  options?: Record<string, unknown>
) => string

export type SearchEntityDefinition = {
  /**
   * Group heading shown in the search palette.
   * - omitted → `t("app.search.groups.<name>")`
   * - string → used as-is (plain label)
   * - function → called with the i18n `t` function
   */
  groupLabel?: string | ((t: SearchLabelTranslator) => string)
  transform: SearchEntityTransform
}

const searchEntities = new Map<string, SearchEntityDefinition>()

/**
 * Registers (or replaces) a searchable entity for the admin global search.
 *
 * Apps and plugins can call this from `src/admin/search-entities.tsx` to add
 * custom entities or override built-in transforms. Use {@link clearSearchEntities}
 * first when replacing the default commerce set entirely.
 *
 * @example
 * ```tsx
 * import { defineSearchEntity } from "@medusajs/dashboard/lib"
 *
 * defineSearchEntity("organization", {
 *   groupLabel: "Organizations",
 *   transform: (org) => ({
 *     id: org.id,
 *     title: org.name,
 *     subtitle: org.billing_email,
 *     to: `/organizations/${org.id}`,
 *     value: `organization:${org.id}`,
 *   }),
 * })
 * ```
 */
export function defineSearchEntity(
  name: string,
  definition: SearchEntityDefinition
) {
  searchEntities.set(name, definition)
}

/**
 * Removes every registered search entity. Call before re-registering a custom
 * set when the default commerce entities should not appear in admin search.
 */
export function clearSearchEntities() {
  searchEntities.clear()
}

export function getSearchEntity(
  name: string
): SearchEntityDefinition | undefined {
  return searchEntities.get(name)
}

export function getSearchEntityNames(): string[] {
  return [...searchEntities.keys()]
}

export function hasSearchEntity(name: string): boolean {
  return searchEntities.has(name)
}

export function resolveSearchEntityGroupLabel(
  name: string,
  t: SearchLabelTranslator
): string {
  const definition = searchEntities.get(name)
  const label = definition?.groupLabel

  if (typeof label === "function") {
    return label(t)
  }

  if (typeof label === "string") {
    return label
  }

  return t(`app.search.groups.${name}`)
}
