/** Normalized friendly display name and family group for a model ID. */
export interface ModelMetadataEntry {
  /** Human-friendly display name (e.g. `'DeepSeek V4.1 Flash'`). */
  readonly name: string
  /** Canonical model family group (e.g. `'DeepSeek'`, `'Anthropic'`, or `'Others'`). */
  readonly group: string
}

/** Lookup dictionary mapping normalized model keys to display metadata. */
export type ModelMetadataTable = Readonly<Record<string, ModelMetadataEntry>>

/** Display resolution result produced by `resolveModelDisplay`. */
export interface ResolvedModelDisplay {
  /** Final human-readable model display name. */
  readonly displayName: string
  /** Family group heading for `01-model-list` (`'Others'` when unknown). */
  readonly group: string
  /** Resolution tier that produced `displayName`. */
  readonly source: 'pi-ai' | 'parsed' | 'raw'
}

export const OTHER_MODEL_GROUP = 'Others'

export interface BuiltinModelSourceItem {
  readonly id: string
  readonly name?: string
  readonly provider?: string
}

const FIRST_PARTY_PROVIDER_GROUPS: Readonly<Record<string, string>> = {
  'deepseek': 'DeepSeek',
  'anthropic': 'Anthropic',
  'openai': 'OpenAI',
  'openai-codex': 'OpenAI',
  'google': 'Google',
  'zai': 'Z.AI',
  'zai-coding-cn': 'Z.AI',
  'moonshotai': 'Moonshot',
  'moonshotai-cn': 'Moonshot',
  'kimi-coding': 'Moonshot',
  'minimax': 'MiniMax',
  'minimax-cn': 'MiniMax',
  'xai': 'xAI',
  'mistral': 'Mistral',
  'meta': 'Meta',
  'xiaomi': 'Xiaomi',
  'ant-ling': 'Ant',
}

const ID_PREFIX_GROUPS: readonly { readonly pattern: RegExp, readonly group: string }[] = [
  { pattern: /(?:^|[/.:])deepseek/iu, group: 'DeepSeek' },
  { pattern: /(?:^|[/.:])(anthropic|claude)/iu, group: 'Anthropic' },
  { pattern: /(?:^|[/.:])(openai|gpt-|o1|o3|o4|chatgpt)/iu, group: 'OpenAI' },
  { pattern: /(?:^|[/.:])(google|gemini|gemma)/iu, group: 'Google' },
  { pattern: /(?:^|[/.:])(zai|zhipu|glm-)/iu, group: 'Z.AI' },
  { pattern: /(?:^|[/.:])(qwen|qwq)/iu, group: 'Qwen' },
  { pattern: /(?:^|[/.:])(moonshot|kimi)/iu, group: 'Moonshot' },
  { pattern: /(?:^|[/.:])minimax/iu, group: 'MiniMax' },
  { pattern: /(?:^|[/.:])(x-?ai|grok)/iu, group: 'xAI' },
  { pattern: /(?:^|[/.:])(mistral|codestral|pixtral|ministral|devstral|mixtral)/iu, group: 'Mistral' },
  { pattern: /(?:^|[/.:])(meta|llama|muse-)/iu, group: 'Meta' },
  { pattern: /(?:^|[/.:])(xiaomi|mimo)/iu, group: 'Xiaomi' },
  { pattern: /(?:^|[/.:])(amazon\.|nova-)/iu, group: 'Amazon' },
  { pattern: /(?:^|[/.:])(ant-ling|ling-)/iu, group: 'Ant' },
]

export const MODEL_GROUP_ORDER: readonly string[] = [
  'DeepSeek',
  'Anthropic',
  'OpenAI',
  'Google',
  'Z.AI',
  'Qwen',
  'Moonshot',
  'MiniMax',
  'xAI',
  'Mistral',
  'Meta',
  'Xiaomi',
  'Amazon',
  'Ant',
]

function normalizeIdKey(raw: string): string {
  return raw.trim().toLowerCase()
}

function bareIdKey(normalized: string): string {
  const withoutTilde = normalized.startsWith('~') ? normalized.slice(1) : normalized
  const slash = withoutTilde.lastIndexOf('/')
  const afterSlash = slash >= 0 ? withoutTilde.slice(slash + 1) : withoutTilde
  const colon = afterSlash.indexOf(':')
  return colon >= 0 ? afterSlash.slice(0, colon) : afterSlash
}

function compactKey(value: string): string {
  return value.replace(/[-._\s]/gu, '')
}

function cleanDisplayName(rawName: string): string {
  let cleaned = rawName.trim()
  const colonIndex = cleaned.indexOf(': ')
  if (colonIndex >= 2 && colonIndex <= 24 && /^[\w .-]+$/iu.test(cleaned.slice(0, colonIndex)))
    cleaned = cleaned.slice(colonIndex + 2).trim()
  cleaned = cleaned.replace(/\s+\((?:Global|US|EU|APAC|India|Japan|TEE)\)$/iu, '').trim()
  return cleaned
}

export function inferModelGroupFromId(id: string): string | undefined {
  const normalized = normalizeIdKey(id)
  if (normalized === '')
    return undefined
  for (const rule of ID_PREFIX_GROUPS) {
    if (rule.pattern.test(normalized))
      return rule.group
  }
  return undefined
}

/** Build a lookup table of friendly model names and family groups from provider model lists. */
export function buildModelMetadataTable(
  providers: readonly { readonly id: string, readonly models: readonly BuiltinModelSourceItem[] }[],
): Record<string, ModelMetadataEntry> {
  const table: Record<string, ModelMetadataEntry> = {}
  const ordered = [...providers].sort((left, right) => {
    const leftFirst = left.id.toLowerCase() in FIRST_PARTY_PROVIDER_GROUPS ? 0 : 1
    const rightFirst = right.id.toLowerCase() in FIRST_PARTY_PROVIDER_GROUPS ? 0 : 1
    return leftFirst - rightFirst
  })

  for (const provider of ordered) {
    const providerKey = provider.id.toLowerCase()
    const firstPartyGroup = FIRST_PARTY_PROVIDER_GROUPS[providerKey]
    for (const model of provider.models) {
      const normalized = normalizeIdKey(model.id)
      if (normalized === '')
        continue
      const name = cleanDisplayName(model.name ?? '')
      if (name === '')
        continue
      const group = inferModelGroupFromId(model.id) ?? firstPartyGroup ?? OTHER_MODEL_GROUP
      const entry: ModelMetadataEntry = { name, group }
      const fullKey = `${providerKey}/${normalized}`
      if (table[fullKey] === undefined)
        table[fullKey] = entry
      if (table[normalized] === undefined)
        table[normalized] = entry
      const bare = bareIdKey(normalized)
      if (bare !== '' && table[bare] === undefined)
        table[bare] = entry
    }
  }

  return table
}

const compactCache = new WeakMap<ModelMetadataTable, ReadonlyMap<string, ModelMetadataEntry>>()

function getCompactIndex(table: ModelMetadataTable): ReadonlyMap<string, ModelMetadataEntry> {
  const cached = compactCache.get(table)
  if (cached !== undefined)
    return cached
  const index = new Map<string, ModelMetadataEntry>()
  for (const [key, entry] of Object.entries(table)) {
    if (key.includes('/'))
      continue
    const compacted = compactKey(key)
    if (compacted !== '' && !index.has(compacted))
      index.set(compacted, entry)
  }
  compactCache.set(table, index)
  return index
}

function stripDateSuffix(bare: string): string {
  return bare.replace(/-(?:20\d{6}|\d{4}-\d{2}-\d{2}|latest)$/u, '')
}

/** Look up model metadata using exact, bare, compact, and undated candidate IDs. */
export function lookupModelMetadata(
  table: ModelMetadataTable | undefined,
  candidates: readonly (string | undefined)[],
): ModelMetadataEntry | undefined {
  if (table === undefined)
    return undefined
  const compact = getCompactIndex(table)
  for (const raw of candidates) {
    if (raw === undefined)
      continue
    const normalized = normalizeIdKey(raw)
    if (normalized === '')
      continue
    const direct = table[normalized]
    if (direct !== undefined)
      return direct
    const bare = bareIdKey(normalized)
    if (bare !== '' && table[bare] !== undefined)
      return table[bare]
    const compacted = compact.get(compactKey(bare))
    if (compacted !== undefined)
      return compacted
    const undated = stripDateSuffix(bare)
    if (undated !== bare && undated !== '') {
      if (table[undated] !== undefined)
        return table[undated]
      const undatedCompact = compact.get(compactKey(undated))
      if (undatedCompact !== undefined)
        return undatedCompact
    }
  }
  return undefined
}

/** Convert a raw hyphenated model ID into a title-cased fallback label (`deepseek-flash` -> `Deepseek Flash`). */
export function formatFallbackModelId(rawId: string): string {
  const trimmed = rawId.trim()
  if (trimmed === '')
    return ''
  return trimmed
    .replace(/-+/gu, ' ')
    .replace(/\s+/gu, ' ')
    .split(' ')
    .map(word => (word === '' ? '' : `${word.charAt(0).toUpperCase()}${word.slice(1)}`))
    .join(' ')
}

/** Resolve display name and family group following `pi-ai > parsed name > title-cased ID` fallback order. */
export function resolveModelDisplay({
  metadata,
  candidateIds,
  parsedName,
  fallbackId,
}: {
  readonly metadata?: ModelMetadataTable
  readonly candidateIds: readonly (string | undefined)[]
  readonly parsedName?: string
  readonly fallbackId: string
}): ResolvedModelDisplay {
  const hit = lookupModelMetadata(metadata, candidateIds)
  if (hit !== undefined) {
    return {
      displayName: hit.name,
      group: hit.group || OTHER_MODEL_GROUP,
      source: 'pi-ai',
    }
  }

  const trimmedParsed = parsedName?.trim() ?? ''
  if (trimmedParsed !== '') {
    return {
      displayName: trimmedParsed,
      group: OTHER_MODEL_GROUP,
      source: 'parsed',
    }
  }

  return {
    displayName: formatFallbackModelId(fallbackId),
    group: OTHER_MODEL_GROUP,
    source: 'raw',
  }
}

/** Compare two family group names with known families first and `'Others'` always last. */
export function compareModelGroups(left: string, right: string): number {
  if (left === right)
    return 0
  if (left === OTHER_MODEL_GROUP)
    return 1
  if (right === OTHER_MODEL_GROUP)
    return -1
  const leftRank = MODEL_GROUP_ORDER.indexOf(left)
  const rightRank = MODEL_GROUP_ORDER.indexOf(right)
  if (leftRank !== -1 && rightRank !== -1)
    return leftRank - rightRank
  if (leftRank !== -1)
    return -1
  if (rightRank !== -1)
    return 1
  return left.localeCompare(right)
}
