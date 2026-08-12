import { describe, expect, beforeEach, test } from "vitest"
import {
  clearSearchEntities,
  defineSearchEntity,
  getSearchEntity,
  getSearchEntityNames,
  hasSearchEntity,
  resolveSearchEntityGroupLabel,
} from "../search-entities"

describe("search entity registry", () => {
  beforeEach(() => {
    clearSearchEntities()
  })

  test("defineSearchEntity registers and replaces by name", () => {
    defineSearchEntity("project", {
      groupLabel: "Projects",
      transform: (item) => ({
        id: item.id,
        title: item.name,
        to: `/projects/${item.id}`,
        value: `project:${item.id}`,
      }),
    })

    expect(getSearchEntityNames()).toEqual(["project"])
    expect(hasSearchEntity("project")).toBe(true)

    defineSearchEntity("project", {
      groupLabel: "Apps",
      transform: (item) => ({
        id: item.id,
        title: item.name,
        to: `/apps/${item.id}`,
        value: `project:${item.id}`,
      }),
    })

    expect(getSearchEntity("project")?.groupLabel).toEqual("Apps")
    expect(getSearchEntityNames()).toEqual(["project"])
  })

  test("clearSearchEntities removes every registration", () => {
    defineSearchEntity("organization", {
      transform: (item) => ({
        id: item.id,
        title: item.name,
        to: `/organizations/${item.id}`,
        value: `organization:${item.id}`,
      }),
    })

    clearSearchEntities()
    expect(getSearchEntityNames()).toEqual([])
    expect(hasSearchEntity("organization")).toBe(false)
  })

  test("resolveSearchEntityGroupLabel prefers groupLabel over i18n key", () => {
    const t = ((key: string) => `translated:${key}`) as any

    defineSearchEntity("organization", {
      groupLabel: "Organizations",
      transform: (item) => ({
        id: item.id,
        title: item.name,
        to: `/organizations/${item.id}`,
        value: `organization:${item.id}`,
      }),
    })

    expect(resolveSearchEntityGroupLabel("organization", t)).toEqual(
      "Organizations"
    )

    defineSearchEntity("project", {
      groupLabel: (translate) => translate("custom.projects"),
      transform: (item) => ({
        id: item.id,
        title: item.name,
        to: `/projects/${item.id}`,
        value: `project:${item.id}`,
      }),
    })

    expect(resolveSearchEntityGroupLabel("project", t)).toEqual(
      "translated:custom.projects"
    )

    defineSearchEntity("product", {
      transform: (item) => ({
        id: item.id,
        title: item.title,
        to: `/products/${item.id}`,
        value: `product:${item.id}`,
      }),
    })

    expect(resolveSearchEntityGroupLabel("product", t)).toEqual(
      "translated:app.search.groups.product"
    )
  })
})
