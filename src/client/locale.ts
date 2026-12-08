export type UnifiedLocale = 'zh' | 'en'

export const LOCALE_DICTS = {
  zh: {
    providerAccount: 'DeepSeek 账号',
    triggerFallback: '请选择模型',
    triggerUnset: '未设置（跟随 DSH 默认）',
    triggerLoading: '正在加载模型…',
    triggerAria: '选择模型，当前 {model}',
    triggerAriaEffort: '选择模型，当前 {model}，推理等级 {effort}',
    menuAria: '模型、分组与推理等级',
    menuModel: '模型',
    menuGroup: '分组',
    menuEffort: '推理等级',
    effortDefault: 'Default',
    statusLoading: '正在刷新模型列表…',
    searchPlaceholder: '搜索模型…',
    searchClear: '清除搜索',
    searchEmpty: '没有匹配的模型。',
    emptyModels: '暂无可用模型',
    emptyProviders: '当前模型暂无可用分组',
    emptyEfforts: '当前模型未提供推理等级。',
    retry: '重新加载',
    groupFailed: '{name} 加载失败：{message}',
    settingsSectionLabel: '模型选择器',
    settingsTitle: '统一模型选择器',
    settingsDescription: '配置主对话模型选择器接管以及思考强度滑条的外观、拖动与动效。',
    settingsTakeover: '接管主对话模型选择器',
    settingsTakeoverHelp: '开启后使用统一模型选择器替换主对话输入栏的默认模型按钮（默认关闭）。',
    settingsSliderEnabled: '启用思考强度滑条',
    settingsSliderEnabledHelp: '在主对话和默认开启滑条的界面中，将「推理等级」菜单替换为内联离散滑条。',
    settingsSliderVariant: '外观样式',
    settingsVariantCompact: '紧凑',
    settingsVariantBlock: '块面',
    settingsVariantPill: '胶囊',
    settingsDragMode: '拖动方式',
    settingsDragStep: '逐档吸附',
    settingsDragSmooth: '平滑跟手',
    settingsThumbShape: '拇指形状',
    settingsThumbCircle: '圆形',
    settingsThumbRounded: '圆角方',
    settingsThumbSize: '拇指大小',
    settingsSizeStandard: '标准',
    settingsSizeLarge: '大号',
    settingsTicks: '刻度标签',
    settingsTicksAuto: '自动',
    settingsTicksAlways: '全部显示',
    settingsTicksEnds: '仅两端',
    settingsTicksOff: '隐藏',
    settingsEffect: '动效',
    settingsEffectAuto: '跟随外观',
    settingsEffectNone: '关闭',
    settingsEffectFlow: '流光场',
    settingsEffectGradient: '渐变',
    settingsEffectMaxOnly: '仅最高档启用动效',
    settingsEffectTrail: '启用滑动尾迹',
    settingsEffectSpeed: '动效速度',
    settingsPreview: '实时预览',
    settingsReset: '恢复默认',
  },
  en: {
    providerAccount: 'DeepSeek Account',
    triggerFallback: 'Select model',
    triggerUnset: 'Not set (uses DSH default)',
    triggerLoading: 'Loading models…',
    triggerAria: 'Select model, current {model}',
    triggerAriaEffort: 'Select model, current {model}, reasoning effort {effort}',
    menuAria: 'Model, group, and reasoning effort',
    menuModel: 'Model',
    menuGroup: 'Group',
    menuEffort: 'Effort',
    effortDefault: 'Default',
    statusLoading: 'Refreshing model list…',
    searchPlaceholder: 'Search models…',
    searchClear: 'Clear search',
    searchEmpty: 'No matching models.',
    emptyModels: 'No models available.',
    emptyProviders: 'No groups available for this model.',
    emptyEfforts: 'This model provides no reasoning effort levels.',
    retry: 'Reload',
    groupFailed: '{name} failed to load: {message}',
    settingsSectionLabel: 'Model selector',
    settingsTitle: 'Unified model selector',
    settingsDescription: 'Configure composer model selector takeover and reasoning effort slider appearance, feel, and effects.',
    settingsTakeover: 'Take over composer model selector',
    settingsTakeoverHelp: 'Replace the built-in conversation input model picker with the unified model selector (off by default).',
    settingsSliderEnabled: 'Enable reasoning effort slider',
    settingsSliderEnabledHelp: 'Replace the effort submenu row with an inline discrete reasoning effort slider.',
    settingsSliderVariant: 'Appearance',
    settingsVariantCompact: 'Compact',
    settingsVariantBlock: 'Block',
    settingsVariantPill: 'Pill',
    settingsDragMode: 'Drag feel',
    settingsDragStep: 'Stepped',
    settingsDragSmooth: 'Smooth',
    settingsThumbShape: 'Thumb shape',
    settingsThumbCircle: 'Circle',
    settingsThumbRounded: 'Rounded square',
    settingsThumbSize: 'Thumb size',
    settingsSizeStandard: 'Standard',
    settingsSizeLarge: 'Large',
    settingsTicks: 'Tick labels',
    settingsTicksAuto: 'Auto',
    settingsTicksAlways: 'Always',
    settingsTicksEnds: 'Ends only',
    settingsTicksOff: 'Hidden',
    settingsEffect: 'Effect',
    settingsEffectAuto: 'Follow style',
    settingsEffectNone: 'Off',
    settingsEffectFlow: 'Flow field',
    settingsEffectGradient: 'Gradient',
    settingsEffectMaxOnly: 'Only at highest effort',
    settingsEffectTrail: 'Enable motion trail',
    settingsEffectSpeed: 'Effect speed',
    settingsPreview: 'Live preview',
    settingsReset: 'Reset defaults',
  },
} as const

export type UnifiedLocaleKey = keyof typeof LOCALE_DICTS.zh

export function detectLocale(preferred: UnifiedLocale | 'auto' = 'auto'): UnifiedLocale {
  if (preferred === 'zh' || preferred === 'en')
    return preferred
  if (typeof document !== 'undefined') {
    const lang = document.documentElement.lang || navigator.language || ''
    if (lang.toLowerCase().startsWith('zh'))
      return 'zh'
  }
  else if (typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('zh')) {
    return 'zh'
  }
  return 'en'
}

export function translate(
  locale: UnifiedLocale,
  key: UnifiedLocaleKey,
  params?: Record<string, string | number>,
): string {
  const template: string = LOCALE_DICTS[locale][key]
  if (!params)
    return template
  return template.replace(/\{(\w+)\}/gu, (_, name: string) => String(params[name] ?? ''))
}
