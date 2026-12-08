import type { ModelMetadataTable } from '@/utils/model-metadata'
import { buildModelMetadataTable } from '@/utils/model-metadata'

type PiAiAllModule = typeof import('@earendil-works/pi-ai/providers/all')

let cachedTable: ModelMetadataTable | undefined
let pendingLoad: Promise<ModelMetadataTable> | undefined

async function loadTable(): Promise<ModelMetadataTable> {
  try {
    const piAi = await import('@earendil-works/pi-ai/providers/all') as PiAiAllModule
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
