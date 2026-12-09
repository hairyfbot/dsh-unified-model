import type { ModelMetadataTable } from '@/utils/model-metadata'
import { createRequire } from 'node:module'
import process from 'node:process'
import { pathToFileURL } from 'node:url'
import { buildModelMetadataTable } from '@/utils/model-metadata'

type PiAiAllModule = typeof import('@earendil-works/pi-ai/providers/all')

let cachedTable: ModelMetadataTable | undefined
let pendingLoad: Promise<ModelMetadataTable> | undefined

async function importPiAiAll(): Promise<PiAiAllModule | undefined> {
  try {
    return await import('@earendil-works/pi-ai/providers/all') as PiAiAllModule
  }
  catch {
    const anchors = [import.meta.url]
    if (process.argv[1])
      anchors.push(pathToFileURL(process.argv[1]).href)
    for (const anchor of anchors) {
      try {
        const fromAnchor = createRequire(anchor)
        const dshLlmPiAi = fromAnchor.resolve('@deepseek-ai/dsh-llm-pi-ai/package.json')
        const resolved = createRequire(dshLlmPiAi).resolve('@earendil-works/pi-ai/providers/all')
        return await import(pathToFileURL(resolved).href) as PiAiAllModule
      }
      catch {}
    }
    return undefined
  }
}

async function loadTable(): Promise<ModelMetadataTable> {
  const piAi = await importPiAiAll()
  if (piAi === undefined)
    return {}
  try {
    const providers = piAi.getBuiltinProviders().map(id => ({
      id,
      models: piAi.getBuiltinModels(id).map(model => ({
        id: model.id,
        name: model.name,
        provider: model.provider,
      })),
    }))
    return buildModelMetadataTable(providers)
  }
  catch {
    return {}
  }
}

/** Load and cache the `@earendil-works/pi-ai` display-name and family-group lookup table on the DSH host. */
export async function getPiAiModelMetadata(): Promise<ModelMetadataTable> {
  if (cachedTable !== undefined)
    return cachedTable
  if (pendingLoad === undefined) {
    pendingLoad = loadTable().then((table) => {
      cachedTable = table
      return table
    })
  }
  return pendingLoad
}
