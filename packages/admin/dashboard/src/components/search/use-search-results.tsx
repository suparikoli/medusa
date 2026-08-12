import { HttpTypes } from "@medusajs/types"
import { useEffect, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { useAdminSearch } from "../../hooks/api"
import {
  getSearchEntity,
  getSearchEntityNames,
  hasSearchEntity,
  resolveSearchEntityGroupLabel,
} from "../../lib/search/search-entities"
import { Shortcut, ShortcutType } from "../../providers/keybind-provider"
import { useGlobalShortcuts } from "../../providers/keybind-provider/hooks"
import { DynamicSearchResult, SearchArea } from "./types"

type UseSearchProps = {
  q?: string
  limit: number
  area?: SearchArea
}

export const useSearchResults = ({
  q,
  limit,
  area = "all",
}: UseSearchProps) => {
  const staticResults = useStaticSearchResults(area)
  const { dynamicResults, isFetching } = useDynamicSearchResults(area, limit, q)

  return {
    staticResults,
    dynamicResults,
    isFetching,
  }
}

const useStaticSearchResults = (currentArea: SearchArea) => {
  const globalCommands = useGlobalShortcuts()

  const results = useMemo(() => {
    const groups = new Map<ShortcutType, Shortcut[]>()

    globalCommands.forEach((command) => {
      const group = groups.get(command.type) || []
      group.push(command)
      groups.set(command.type, group)
    })

    let filteredGroups: [ShortcutType, Shortcut[]][]

    switch (currentArea) {
      case "all":
        filteredGroups = Array.from(groups)
        break
      case "navigation":
        filteredGroups = Array.from(groups).filter(
          ([type]) => type === "pageShortcut" || type === "settingShortcut"
        )
        break
      case "command":
        filteredGroups = Array.from(groups).filter(
          ([type]) => type === "commandShortcut"
        )
        break
      default:
        filteredGroups = []
    }

    return filteredGroups.map(([title, items]) => ({
      title,
      items,
    }))
  }, [globalCommands, currentArea])

  return results
}

const useDynamicSearchResults = (
  currentArea: SearchArea,
  limit: number,
  q?: string
) => {
  const { t } = useTranslation()
  const debouncedSearch = useDebouncedSearch(q, 300)

  const registeredEntities = useMemo(() => getSearchEntityNames(), [])

  const entity = useMemo(() => {
    if (currentArea === "all") {
      // Always send the registered set so apps that replaced the defaults only
      // search their entities (and so the Search Module path stays covered).
      return registeredEntities.length ? registeredEntities : undefined
    }

    if (hasSearchEntity(currentArea)) {
      return [currentArea]
    }

    return undefined
  }, [currentArea, registeredEntities])

  const isDynamicArea =
    currentArea === "all" || hasSearchEntity(currentArea)

  const { results, isFetching } = useAdminSearch(
    {
      q: debouncedSearch,
      limit,
      entity,
    },
    {
      enabled: Boolean(debouncedSearch) && isDynamicArea,
    }
  )

  const dynamicResults = useMemo(() => {
    if (!q || !results?.length) {
      return []
    }

    return results
      .map((group) => transformSearchResultGroup(group, limit, t as any))
      .filter(
        (group): group is DynamicSearchResult =>
          !!group && group.items.length > 0
      )
  }, [q, results, limit, t])

  return {
    dynamicResults,
    isFetching: Boolean(debouncedSearch) && isDynamicArea && isFetching,
  }
}

const useDebouncedSearch = (value: string | undefined, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])

  return debouncedValue
}

function transformSearchResultGroup(
  group: HttpTypes.AdminSearchResultGroup,
  limit: number,
  t: (key: string) => string
): DynamicSearchResult | undefined {
  const definition = getSearchEntity(group.entity)

  if (!definition || !Array.isArray(group.data)) {
    return undefined
  }

  return {
    title: resolveSearchEntityGroupLabel(group.entity, t),
    area: group.entity,
    hasMore: group.count > limit,
    count: group.count,
    items: group.data.map(definition.transform),
  }
}
