import { ReactNode } from "react";
//#region src/utils/model-label.d.ts
interface ModelVariantTag {
  readonly text: string;
  readonly hue: number;
}
interface ParsedModelLabel {
  readonly baseName: string;
  readonly variantText?: string;
  readonly tags: readonly ModelVariantTag[];
  readonly groupName: string;
}
type ModelLabelRecognizer = (name: string) => ParsedModelLabel | undefined;
type MultiplierTone = 'discount' | 'neutral' | 'surcharge';
interface ParsedMultiplier {
  readonly value: number;
  readonly label: string;
  readonly tone: MultiplierTone;
}
interface MultiplierSource {
  readonly description?: string;
  readonly badgeText?: string;
}
type MultiplierRecognizer = (text: string) => ParsedMultiplier | undefined;
interface ModelBadgeLike {
  readonly text: string | Record<string, string>;
  readonly tone: 'info' | 'success' | 'warning' | 'neutral';
}
interface ModelReasoningEffortLike {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
}
interface ModelReasoningLike {
  readonly efforts: readonly ModelReasoningEffortLike[];
  readonly defaultEffort?: string;
}
interface CatalogModelLike {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
  readonly reasoning?: ModelReasoningLike;
  readonly badge?: ModelBadgeLike;
}
interface CatalogProviderLike<M extends CatalogModelLike = CatalogModelLike> {
  readonly id: string;
  readonly name: string;
  readonly models: readonly M[];
}
type ProviderModelOf<P extends CatalogProviderLike> = P['models'][number];
interface ModelVariantEntry<P extends CatalogProviderLike> {
  readonly provider: P;
  readonly model: ProviderModelOf<P>;
  readonly parsed: ParsedModelLabel;
  readonly multiplier?: ParsedMultiplier;
  readonly multiplierFromBadge: boolean;
}
interface MergedProviderGroup<P extends CatalogProviderLike> {
  readonly provider: P;
  readonly variants: readonly ModelVariantEntry<P>[];
}
interface MergedModelGroup<P extends CatalogProviderLike> {
  readonly key: string;
  readonly name: string;
  readonly variants: readonly ModelVariantEntry<P>[];
  readonly providers: readonly MergedProviderGroup<P>[];
}
interface MergeCatalogModelsOptions {
  readonly resolveBadgeText?: (text: string | Record<string, string>) => string;
  readonly labelRecognizers?: readonly ModelLabelRecognizer[];
  readonly multiplierRecognizers?: readonly MultiplierRecognizer[];
}
declare function tagHueFor(tag: string): number;
declare function parseVariantTags(variantText: string): {
  readonly tags: readonly ModelVariantTag[];
  readonly groupName: string;
};
declare function atSeparatorLabelRecognizer(name: string): ParsedModelLabel | undefined;
declare const DEFAULT_LABEL_RECOGNIZERS: readonly ModelLabelRecognizer[];
declare function parseModelLabel(name: string, recognizers?: readonly ModelLabelRecognizer[]): ParsedModelLabel;
declare function keywordMultiplierRecognizer(text: string): ParsedMultiplier | undefined;
declare function bareMultiplierRecognizer(text: string): ParsedMultiplier | undefined;
declare const DEFAULT_MULTIPLIER_RECOGNIZERS: readonly MultiplierRecognizer[];
declare function parseMultiplierFromText(text: string | undefined, recognizers?: readonly MultiplierRecognizer[]): ParsedMultiplier | undefined;
declare function parseModelMultiplier(source: MultiplierSource, recognizers?: readonly MultiplierRecognizer[]): ParsedMultiplier | undefined;
declare function normalizeModelMergeKey(baseName: string): string;
declare function resolveBadgeText(text: string | Record<string, string>, isZh: boolean): string;
declare function mergeCatalogModels<P extends CatalogProviderLike>(providers: readonly P[], options?: MergeCatalogModelsOptions): readonly MergedModelGroup<P>[];
//#endregion
//#region src/utils/model-metadata.d.ts
interface ModelMetadataEntry {
  readonly name: string;
  readonly group: string;
}
type ModelMetadataTable = Readonly<Record<string, ModelMetadataEntry>>;
interface ResolvedModelDisplay {
  readonly displayName: string;
  readonly group: string;
  readonly source: 'pi-ai' | 'parsed' | 'raw';
}
declare const OTHER_MODEL_GROUP = "Others";
interface BuiltinModelSourceItem {
  readonly id: string;
  readonly name?: string;
  readonly provider?: string;
}
declare const MODEL_GROUP_ORDER: readonly string[];
declare function inferModelGroupFromId(id: string): string | undefined;
declare function buildModelMetadataTable(providers: readonly {
  readonly id: string;
  readonly models: readonly BuiltinModelSourceItem[];
}[]): Record<string, ModelMetadataEntry>;
declare function lookupModelMetadata(table: ModelMetadataTable | undefined, candidates: readonly (string | undefined)[]): ModelMetadataEntry | undefined;
declare function formatFallbackModelId(rawId: string): string;
declare function resolveModelDisplay({ metadata, candidateIds, parsedName, fallbackId }: {
  readonly metadata?: ModelMetadataTable;
  readonly candidateIds: readonly (string | undefined)[];
  readonly parsedName?: string;
  readonly fallbackId: string;
}): ResolvedModelDisplay;
declare function compareModelGroups(left: string, right: string): number;
//#endregion
//#region src/client/host-model.d.ts
interface ModelSelectionValue {
  readonly provider: string;
  readonly model: string;
  readonly reasoningEffort?: string;
}
interface ModelCatalogFailureLike {
  readonly id: string;
  readonly name: string;
  readonly message: string;
}
interface ModelCatalogLike {
  readonly default?: ModelSelectionValue;
  readonly routableProviders?: readonly string[];
  readonly groups: readonly CatalogProviderLike[];
  readonly failures: readonly ModelCatalogFailureLike[];
}
declare const EMPTY_CATALOG: ModelCatalogLike;
declare function refreshHostModelData(includeDefault: boolean): Promise<void>;
declare function saveHostDefaultModel(selection: ModelSelectionValue): Promise<boolean>;
declare function refreshHostModelMetadata(): Promise<void>;
declare function useHostModelMetadata(enabled: boolean): ModelMetadataTable | undefined;
declare function useHostModelState(enabledCatalog: boolean, enabledDefault: boolean): {
  readonly catalog: ModelCatalogLike;
  readonly defaultSelection: ModelSelectionValue | null;
  readonly loading: boolean;
  readonly error: string | null;
  readonly saving: ModelSelectionValue | null;
  readonly reload: () => void;
  readonly saveDefault: (selection: ModelSelectionValue) => Promise<boolean>;
};
//#endregion
//#region src/client/locale.d.ts
type UnifiedLocale = 'zh' | 'en';
//#endregion
//#region src/utils/slider-config.d.ts
type ReasoningSliderVariant = 'compact' | 'block' | 'pill';
type ReasoningSliderDragMode = 'step' | 'smooth';
type ReasoningSliderThumbShape = 'rounded' | 'circle';
type ReasoningSliderThumbSize = 'standard' | 'large';
type ReasoningSliderTicksMode = 'auto' | 'always' | 'ends' | 'off';
type ReasoningSliderEffect = 'auto' | 'none' | 'flow' | 'particles' | 'heartbeat' | 'matrix' | 'gradient';
type ReasoningSliderPaletteId = 'auto' | 'mist' | 'frost' | 'rose' | 'violet';
type ReasoningSliderTrailLength = 'short' | 'medium' | 'long';
interface ReasoningSliderPaletteColors {
  readonly track?: string;
  readonly fill?: string;
  readonly accent?: string;
  readonly thumb?: string;
  readonly thumbBorder?: string;
  readonly tick?: string;
  readonly text?: string;
  readonly effect?: string;
}
interface ReasoningSliderEffectOptions {
  readonly maxOnly?: boolean;
  readonly speed?: number;
  readonly trail?: boolean;
  readonly trailLength?: ReasoningSliderTrailLength;
  readonly gradientColors?: readonly string[];
  readonly gradientReverse?: boolean;
}
interface ReasoningSliderConfig {
  readonly enabled?: boolean;
  readonly variant?: ReasoningSliderVariant;
  readonly dragMode?: ReasoningSliderDragMode;
  readonly thumbShape?: ReasoningSliderThumbShape;
  readonly thumbSize?: ReasoningSliderThumbSize;
  readonly ticks?: boolean | ReasoningSliderTicksMode;
  readonly effect?: ReasoningSliderEffect;
  readonly effectOptions?: ReasoningSliderEffectOptions;
  readonly palette?: ReasoningSliderPaletteId | ReasoningSliderPaletteColors;
  readonly closeOnCommit?: boolean;
  readonly keyboardDebounceMs?: number;
}
interface ResolvedReasoningSliderConfig {
  readonly enabled: boolean;
  readonly variant: ReasoningSliderVariant;
  readonly dragMode: ReasoningSliderDragMode;
  readonly thumbShape: ReasoningSliderThumbShape;
  readonly thumbSize: ReasoningSliderThumbSize;
  readonly ticks: ReasoningSliderTicksMode;
  readonly effect: Exclude<ReasoningSliderEffect, 'auto'>;
  readonly rawEffect: ReasoningSliderEffect;
  readonly effectOptions: {
    readonly maxOnly: boolean;
    readonly speed: number;
    readonly trail: boolean;
    readonly trailLength: ReasoningSliderTrailLength;
    readonly gradientColors: readonly string[];
    readonly gradientReverse: boolean;
  };
  readonly paletteId: ReasoningSliderPaletteId;
  readonly customColors: ReasoningSliderPaletteColors;
  readonly closeOnCommit: boolean;
  readonly keyboardDebounceMs: number;
}
interface BuiltinPaletteDefinition {
  readonly id: Exclude<ReasoningSliderPaletteId, 'auto'>;
  readonly labelZh: string;
  readonly labelEn: string;
  readonly light: Required<ReasoningSliderPaletteColors>;
  readonly dark: Required<ReasoningSliderPaletteColors>;
}
declare const BUILTIN_SLIDER_PALETTES: readonly BuiltinPaletteDefinition[];
declare const DEFAULT_GRADIENT_COLORS: readonly string[];
declare const DEFAULT_SLIDER_CONFIG: ReasoningSliderConfig;
declare function resolveSliderConfig(input: boolean | ReasoningSliderConfig | undefined, base?: ReasoningSliderConfig): ResolvedReasoningSliderConfig;
declare function resolveSliderPaletteColors(config: Pick<ResolvedReasoningSliderConfig, 'paletteId' | 'customColors'>, dark: boolean): ReasoningSliderPaletteColors;
declare function ratioForIndex(index: number, count: number): number;
declare function indexForRatio(ratio: number, count: number): number;
declare function shouldShowTickLabel(mode: ReasoningSliderTicksMode, index: number, count: number, activeIndex: number): boolean;
//#endregion
//#region src/client/components/model-select.d.ts
interface ModelSelectProps {
  /** Bind directly to the DSH host default model and catalog. Defaults to `false`. */
  readonly default?: boolean;
  readonly catalog?: ModelCatalogLike;
  readonly value?: ModelSelectionValue | null;
  readonly pending?: ModelSelectionValue | null;
  readonly disabled?: boolean;
  readonly loading?: boolean;
  readonly error?: string | null;
  readonly onReload?: () => void;
  readonly onSelect?: (selection: ModelSelectionValue) => Promise<boolean> | boolean | void;
  /** Render parsed bracket tags on the trigger button. Defaults to `false`. */
  readonly showLabels?: boolean;
  /** Render parsed billing multiplier as a toned capsule. Defaults to `true`. */
  readonly showRatio?: boolean;
  /** Optional display-name and family-group metadata table. Defaults to host pi-ai metadata. */
  readonly modelMetadata?: ModelMetadataTable;
  /** Enable and configure inline reasoning effort slider. Defaults to `false`. */
  readonly reasoningSlider?: boolean | ReasoningSliderConfig;
  readonly labelRecognizers?: readonly ModelLabelRecognizer[];
  readonly multiplierRecognizers?: readonly MultiplierRecognizer[];
  readonly triggerVariant?: 'button' | 'composer';
  readonly locale?: UnifiedLocale | 'auto';
  readonly className?: string;
}
declare function ModelSelect({ default: useDefaultModel, catalog: catalogProp, value: valueProp, pending: pendingProp, disabled, loading: loadingProp, error: errorProp, onReload: onReloadProp, onSelect: onSelectProp, showLabels, showRatio, modelMetadata: modelMetadataProp, reasoningSlider, labelRecognizers, multiplierRecognizers, triggerVariant, locale: localeProp, className }: ModelSelectProps): ReactNode;
//#endregion
//#region src/client/components/reasoning-slider.d.ts
interface ReasoningSliderOption {
  readonly key: string;
  readonly effort: string | undefined;
  readonly label: string;
}
declare function ReasoningSlider({ label, options, value, disabled, config, onCommit }: {
  label: string;
  options: readonly ReasoningSliderOption[];
  value: string | undefined;
  disabled?: boolean;
  config: ResolvedReasoningSliderConfig;
  onCommit: (effort: string | undefined) => void;
}): ReactNode;
//#endregion
//#region src/client/components/variant-badges.d.ts
declare function VariantTagChip({ tag }: {
  tag: ModelVariantTag;
}): ReactNode;
declare function MultiplierChip({ multiplier }: {
  multiplier: ParsedMultiplier;
}): ReactNode;
declare function VariantRowContent({ modelName, displayName, parsed, multiplier, badge, showLabels, showRatio, fallbackText }: {
  modelName: string;
  displayName?: string;
  parsed: ParsedModelLabel;
  multiplier?: ParsedMultiplier;
  badge?: {
    text: string;
    tone: 'info' | 'success' | 'warning' | 'neutral';
  };
  showLabels?: boolean;
  showRatio?: boolean;
  fallbackText?: string;
}): ReactNode;
declare function TriggerModelContent({ displayName, parsed, multiplier, badge, showLabels, showRatio }: {
  displayName?: string;
  parsed: ParsedModelLabel;
  multiplier?: ParsedMultiplier;
  badge?: {
    text: string;
    tone: 'info' | 'success' | 'warning' | 'neutral';
  };
  showLabels?: boolean;
  showRatio?: boolean;
}): ReactNode;
//#endregion
//#region src/client/preferences.d.ts
interface UnifiedModelPreferences {
  readonly takeoverComposer: boolean;
  readonly slider: ReasoningSliderConfig;
}
declare function getPreferences(): UnifiedModelPreferences;
declare function setPreferences(next: UnifiedModelPreferences): void;
declare function updatePreferences(updater: (current: UnifiedModelPreferences) => UnifiedModelPreferences): void;
declare function resetPreferences(): void;
declare function subscribePreferences(listener: () => void): () => void;
declare function useUnifiedModelPreferences(): UnifiedModelPreferences;
//#endregion
export { BUILTIN_SLIDER_PALETTES, type BuiltinModelSourceItem, type BuiltinPaletteDefinition, type CatalogModelLike, type CatalogProviderLike, DEFAULT_GRADIENT_COLORS, DEFAULT_LABEL_RECOGNIZERS, DEFAULT_MULTIPLIER_RECOGNIZERS, DEFAULT_SLIDER_CONFIG, EMPTY_CATALOG, MODEL_GROUP_ORDER, type MergeCatalogModelsOptions, type MergedModelGroup, type MergedProviderGroup, type ModelBadgeLike, type ModelCatalogFailureLike, type ModelCatalogLike, type ModelLabelRecognizer, type ModelMetadataEntry, type ModelMetadataTable, type ModelReasoningEffortLike, type ModelReasoningLike, ModelSelect, type ModelSelectProps, type ModelSelectionValue, type ModelVariantEntry, type ModelVariantTag, MultiplierChip, type MultiplierRecognizer, type MultiplierSource, type MultiplierTone, OTHER_MODEL_GROUP, type ParsedModelLabel, type ParsedMultiplier, type ProviderModelOf, ReasoningSlider, type ReasoningSliderConfig, type ReasoningSliderDragMode, type ReasoningSliderEffect, type ReasoningSliderEffectOptions, type ReasoningSliderOption, type ReasoningSliderPaletteColors, type ReasoningSliderPaletteId, type ReasoningSliderThumbShape, type ReasoningSliderThumbSize, type ReasoningSliderTicksMode, type ReasoningSliderTrailLength, type ReasoningSliderVariant, type ResolvedModelDisplay, type ResolvedReasoningSliderConfig, TriggerModelContent, type UnifiedModelPreferences, VariantRowContent, VariantTagChip, atSeparatorLabelRecognizer, bareMultiplierRecognizer, buildModelMetadataTable, compareModelGroups, formatFallbackModelId, getPreferences, indexForRatio, inferModelGroupFromId, keywordMultiplierRecognizer, lookupModelMetadata, mergeCatalogModels, normalizeModelMergeKey, parseModelLabel, parseModelMultiplier, parseMultiplierFromText, parseVariantTags, ratioForIndex, refreshHostModelData, refreshHostModelMetadata, resetPreferences, resolveBadgeText, resolveModelDisplay, resolveSliderConfig, resolveSliderPaletteColors, saveHostDefaultModel, setPreferences, shouldShowTickLabel, subscribePreferences, tagHueFor, updatePreferences, useHostModelMetadata, useHostModelState, useUnifiedModelPreferences };