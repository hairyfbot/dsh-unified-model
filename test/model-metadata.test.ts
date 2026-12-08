import { describe, expect, it } from 'vitest'
import { getPiAiModelMetadata } from '@/server/model-metadata'
import {
  buildModelMetadataTable,
  compareModelGroups,
  formatFallbackModelId,
  lookupModelMetadata,
  OTHER_MODEL_GROUP,
  resolveModelDisplay,
} from '@/utils/model-metadata'

describe('buildModelMetadataTable & lookupModelMetadata', () => {
  it('prefers first-party provider entries and cleans aggregator prefixes/regions', () => {
    const table = buildModelMetadataTable([
      {
        id: 'openrouter',
        models: [
          { id: 'anthropic/claude-opus-4-7', name: 'Anthropic: Claude Opus 4.7' },
          { id: 'deepseek/deepseek-flash', name: 'DeepSeek: DeepSeek Flash (Global)' },
        ],
      },
      {
        id: 'deepseek',
        models: [
          { id: 'deepseek-flash', name: 'DeepSeek V4.1 Flash' },
        ],
      },
    ])

    expect(lookupModelMetadata(table, ['deepseek-flash'])).toEqual({
      name: 'DeepSeek V4.1 Flash',
      group: 'DeepSeek',
    })
    expect(lookupModelMetadata(table, ['claude-opus-4-7'])).toEqual({
      name: 'Claude Opus 4.7',
      group: 'Anthropic',
    })
    expect(lookupModelMetadata(table, ['claude-opus-4.7'])).toEqual({
      name: 'Claude Opus 4.7',
      group: 'Anthropic',
    })
    expect(lookupModelMetadata(table, ['claude-opus-4-7-20260401'])).toEqual({
      name: 'Claude Opus 4.7',
      group: 'Anthropic',
    })
  })
})

describe('resolveModelDisplay fallback chain', () => {
  const metadata = buildModelMetadataTable([
    {
      id: 'deepseek',
      models: [{ id: 'deepseek-flash', name: 'DeepSeek V4.1 Flash' }],
    },
  ])

  it('prefers pi-ai display name and group over parsed name and raw id', () => {
    expect(resolveModelDisplay({
      metadata,
      candidateIds: ['deepseek-flash'],
      parsedName: 'DeepSeek 1017',
      fallbackId: 'deepseek-flash',
    })).toEqual({
      displayName: 'DeepSeek V4.1 Flash',
      group: 'DeepSeek',
      source: 'pi-ai',
    })
  })

  it('falls back to parsed name and Others group when pi-ai has no entry', () => {
    expect(resolveModelDisplay({
      metadata,
      candidateIds: ['custom-flash-1017'],
      parsedName: 'DeepSeek 1017',
      fallbackId: 'custom-flash-1017',
    })).toEqual({
      displayName: 'DeepSeek 1017',
      group: OTHER_MODEL_GROUP,
      source: 'parsed',
    })
  })

  it('falls back to title-cased id and Others group when neither pi-ai nor parsed name exists', () => {
    expect(resolveModelDisplay({
      metadata,
      candidateIds: ['custom-internal-v1'],
      parsedName: '',
      fallbackId: 'custom-internal-v1',
    })).toEqual({
      displayName: 'Custom Internal V1',
      group: OTHER_MODEL_GROUP,
      source: 'raw',
    })
    expect(formatFallbackModelId('deepseek-flash')).toBe('Deepseek Flash')
  })
})

describe('compareModelGroups', () => {
  it('orders known families before custom families and always places Others last', () => {
    const sorted = ['Others', 'Z.AI', 'OpenAI', 'CustomVendor', 'DeepSeek', 'Anthropic']
      .sort(compareModelGroups)
    expect(sorted).toEqual(['DeepSeek', 'Anthropic', 'OpenAI', 'Z.AI', 'CustomVendor', 'Others'])
  })
})

describe('getPiAiModelMetadata', () => {
  it('loads real @earendil-works/pi-ai models with friendly names and groups', async () => {
    const metadata = await getPiAiModelMetadata()
    expect(Object.keys(metadata).length).toBeGreaterThan(100)
    expect(lookupModelMetadata(metadata, ['deepseek-flash'])).toEqual({
      name: 'DeepSeek V4.1 Flash',
      group: 'DeepSeek',
    })
    expect(lookupModelMetadata(metadata, ['claude-opus-4-7'])).toEqual({
      name: 'Claude Opus 4.7',
      group: 'Anthropic',
    })
    expect(lookupModelMetadata(metadata, ['glm-5.3'])).toEqual({
      name: 'GLM-5.3',
      group: 'Z.AI',
    })
    expect(lookupModelMetadata(metadata, ['deepseek-v4-pro'])).toEqual({
      name: 'DeepSeek V4 Pro',
      group: 'DeepSeek',
    })
  })
})
