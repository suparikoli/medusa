import fs from "fs/promises"
import path from "path"
import { generateHash } from "../utils"

const SEARCH_ENTITY_FILES = ["search-entities.tsx", "search-entities.ts"]

export async function generateSearchEntityHash(
  sources: Set<string>
): Promise<string> {
  const contents: string[] = []

  for (const source of sources) {
    for (const fileName of SEARCH_ENTITY_FILES) {
      const searchEntitiesPath = path.join(source, fileName)
      try {
        const content = await fs.readFile(searchEntitiesPath, "utf-8")
        contents.push(content)
        break
      } catch {
        // File doesn't exist, try next extension
      }
    }
  }

  const totalContent = contents.join("")
  return generateHash(totalContent)
}
