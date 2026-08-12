import outdent from "outdent"
import fs from "fs/promises"
import path from "path"
import { generateModule } from "../utils"

const SEARCH_ENTITY_FILES = ["search-entities.tsx", "search-entities.ts"]

export async function generateVirtualSearchEntityModule(
  sources: Set<string>,
  pluginMode = false
) {
  const imports: string[] = []

  for (const source of sources) {
    for (const fileName of SEARCH_ENTITY_FILES) {
      const searchEntitiesPath = path.join(source, fileName)
      try {
        await fs.access(searchEntitiesPath)
        imports.push(`import "${searchEntitiesPath}"`)
        break
      } catch {
        // File doesn't exist, try next extension
      }
    }
  }

  const code = outdent`
    ${imports.join("\n")}

    ${
      pluginMode
        ? `const searchEntityModule = {}`
        : `export default {}`
    }
  `

  return generateModule(code)
}
