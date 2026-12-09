import { describe, expect, it } from 'vitest'
import { getPiAiModelMetadata } from '@/server/model-metadata'
import {
  buildModelMetadataTable,
  canonicalModelMergeKey,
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
    expect(lookupModelMetadata(table, ['DeepSeek-V4.1-Flash'])).toEqual({
      name: 'DeepSeek V4.1 Flash',
      group: 'DeepSeek',
    })
  })
})

describe('canonicalModelMergeKey', () => {
  it('normalizes separators and casing while keeping distinct versions separate', () => {
    expect(canonicalModelMergeKey('DeepSeek', 'DeepSeek V4.1 Flash'))
      .toBe(canonicalModelMergeKey('DeepSeek', 'DeepSeek-V4.1-Flash'))
    expect(canonicalModelMergeKey('Anthropic', 'Claude Opus 4.7'))
      .toBe(canonicalModelMergeKey('Anthropic', 'Claude Opus 4-7'))
    expect(canonicalModelMergeKey('Z.AI', 'GLM-5.3'))
      .toBe(canonicalModelMergeKey('Z.AI', 'GLM 5.3'))
    expect(canonicalModelMergeKey('DeepSeek', 'DeepSeek V4 Pro'))
      .not
      .toBe(canonicalModelMergeKey('DeepSeek', 'DeepSeek V4.1 Pro'))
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

  it('falls back to formatted id and infers known family groups when pi-ai has no entry', () => {
    expect(resolveModelDisplay({
      metadata,
      candidateIds: ['grok-4-20-reasoning', 'gateway/grok-4-20-reasoning'],
      fallbackId: 'grok-4-20-reasoning',
    })).toEqual({
      displayName: 'Grok 4 20 Reasoning',
      group: 'xAI',
      source: 'raw',
    })
    expect(resolveModelDisplay({
      metadata,
      candidateIds: ['grok-4-20-non-reasoning', 'gateway/grok-4-20-non-reasoning'],
      fallbackId: 'grok-4-20-non-reasoning',
    })).toEqual({
      displayName: 'Grok 4 20 Non Reasoning',
      group: 'xAI',
      source: 'raw',
    })
    expect(resolveModelDisplay({
      metadata,
      candidateIds: ['gemini-4-pro', 'gateway/gemini-4-pro'],
      fallbackId: 'gemini-4-pro',
    })).toEqual({
      displayName: 'Gemini 4 Pro',
      group: 'Google',
      source: 'raw',
    })
    expect(resolveModelDisplay({
      metadata,
      candidateIds: ['gpt-5.4-codex', 'gateway/gpt-5.4-codex'],
      fallbackId: 'gpt-5.4-codex',
    })).toEqual({
      displayName: 'GPT 5.4 Codex',
      group: 'OpenAI',
      source: 'raw',
    })
    expect(resolveModelDisplay({
      metadata,
      candidateIds: ['minimax-m2.5'],
      fallbackId: 'minimax-m2.5',
    })).toEqual({
      displayName: 'MiniMax M2.5',
      group: 'MiniMax',
      source: 'raw',
    })
    expect(resolveModelDisplay({
      metadata,
      candidateIds: ['hy4flash-free'],
      fallbackId: 'hy4flash-free',
    })).toEqual({
      displayName: 'Hy4flash Free',
      group: 'Tencent',
      source: 'raw',
    })
    expect(resolveModelDisplay({
      metadata,
      candidateIds: ['flux-kontext-pro'],
      fallbackId: 'flux-kontext-pro',
    })).toEqual({
      displayName: 'Flux Kontext Pro',
      group: 'Black Forest Labs',
      source: 'raw',
    })
  })

  it('prefers bare model family over proxy provider prefixes and keeps truly unknown models in Others', () => {
    expect(resolveModelDisplay({
      metadata,
      candidateIds: ['openai-proxy/claude-4-6-sonnet'],
      fallbackId: 'claude-4-6-sonnet',
    })).toEqual({
      displayName: 'Claude 4 6 Sonnet',
      group: 'Anthropic',
      source: 'raw',
    })
    expect(resolveModelDisplay({
      metadata,
      candidateIds: ['openai-proxy/custom-internal-v1'],
      fallbackId: 'custom-internal-v1',
    })).toEqual({
      displayName: 'Custom Internal V1',
      group: OTHER_MODEL_GROUP,
      source: 'raw',
    })
    expect(formatFallbackModelId('deepseek-flash')).toBe('DeepSeek Flash')
    expect(formatFallbackModelId('x-ai/grok-4-1-fast')).toBe('Grok 4 1 Fast')
  })

  it('still supports explicit parsedName override while inferring family group', () => {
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
