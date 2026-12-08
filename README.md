# dsh-unified-model

中文 | [English](./README.en.md)

为 [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/dsh) 打造的通用「模型优先」选择器插件与可复用 React 组件库。

## 预览

| 一级菜单与触发器 | 模型列表（家族分组） |
| --- | --- |
| ![一级菜单与触发器](./docs/screenshots/root-menu.png) | ![模型列表](./docs/screenshots/model-list.png) |

| 渠道分组与标签 / 倍率 | 内联思考强度滑块 |
| --- | --- |
| ![渠道分组与标签倍率](./docs/screenshots/provider-list.png) | ![内联思考强度滑块](./docs/screenshots/reasoning-slider.png) |

## 特性

- **三级清晰交互**：一级菜单展示「模型 / 分组 / 推理等级」，按需下钻确认。
- **友好名称与家族分组**：优先读取 `@earendil-works/pi-ai` 名称与分组，退级顺序为 `pi-ai > 解析名 > 首字母大写 ID`。
- **通用标签与倍率解析**：自动解析 `@ [标签] 分组名` 与倍率（`<1` 绿、`=1` 灰、`>1` 橙），支持自定义识别器链。
- **精炼触发器排版**：支持 `[标签] 模型名 [倍率] 推理等级`，默认 `showLabels=false`、`showRatio=true`。
- **开箱即用 `default` 模式**：支持受控模式，也支持 `<ModelSelect default />` 直接读写 DSH 默认模型。
- **可选思考强度滑块**：默认关闭，支持紧凑 / 块面 / 胶囊样式、流光 / 渐变动画（默认仅最高档触发）并跟随 DSH 主题。
- **可选输入栏接管**：内置「设置 → 模型选择器」，默认关闭，开启后低优先级接管主对话模型选择器。

## 安装与集成

```bash
pnpm add dsh-unified-model
```

在插件的 `cordis.patch.yml` 中引入：

```yaml
- insert:
    - id: dsh-unified-model
      name: dsh-unified-model
    - id: dsh-taiwind
      name: dsh-taiwind
```

## 使用 `<ModelSelect />`

### 受控模式

```tsx
import { ModelSelect } from 'dsh-unified-model'

export function RoleModelPicker({ catalog, value, onSelect }) {
  return (
    <ModelSelect
      catalog={catalog}
      value={value}
      onSelect={onSelect}
    />
  )
}
```

### 默认模型模式

```tsx
import { ModelSelect } from 'dsh-unified-model'

export function DefaultModelPicker() {
  return <ModelSelect default reasoningSlider />
}
```

### 自定义思考强度滑块

```tsx
import { ModelSelect } from 'dsh-unified-model'

export function StyledModelPicker({ value, onSelect }) {
  return (
    <ModelSelect
      value={value}
      onSelect={onSelect}
      reasoningSlider={{
        variant: 'pill',
        dragMode: 'smooth',
        thumbShape: 'circle',
        thumbSize: 'standard',
        ticks: 'auto',
        effect: 'flow',
        closeOnCommit: false,
      }}
    />
  )
}
```

## 主要 Props

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `default` | `boolean` | `false` | 直接读写 DSH 宿主默认模型与目录 |
| `catalog` | `ModelCatalogLike` | 宿主目录 | 自定义模型目录 |
| `value` | `ModelSelectionValue \| null` | `null` | 当前选中值 |
| `onSelect` | `(selection) => Promise<boolean> \| boolean \| void` | — | 提交选中回调 |
| `showLabels` | `boolean` | `false` | 是否在触发器左侧显示方括号标签胶囊 |
| `showRatio` | `boolean` | `true` | 是否显示倍率胶囊 |
| `modelMetadata` | `ModelMetadataTable` | 宿主 `pi-ai` | 自定义显示名称与家族分组元数据 |
| `reasoningSlider` | `boolean \| ReasoningSliderConfig` | `false` | 启用并配置内联思考强度滑块 |
| `triggerVariant` | `'button' \| 'composer'` | `'button'` | 触发按钮形态 |
| `labelRecognizers` | `readonly ModelLabelRecognizer[]` | 默认链 | 自定义标签识别器链 |
| `multiplierRecognizers` | `readonly MultiplierRecognizer[]` | 默认链 | 自定义倍率识别器链 |

## 开发与验证

```bash
pnpm install --frozen-lockfile
pnpm run lint --fix
pnpm run typecheck
pnpm run test -- --run
pnpm run build
```

## License

[MIT](./LICENSE.md)
