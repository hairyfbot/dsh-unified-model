# dsh-unified-model

为 [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/dsh) 打造的通用「模型优先」选择器插件与可复用 React 组件库。

## 特性

- **三级清晰交互**：首次展开展示「模型 / 分组 / 推理等级」，点击「模型」进入按 `@earendil-works/pi-ai` 通用家族分组的去重模型列表（未匹配项归入 `Others`，支持中英文搜索与变体计数），点击任意模型下钻到按 Provider 分组的变体列表确认提交；也可直接点击「分组」快速切换当前模型的线路与倍率。
- **友好名称与退级策略**：所有模型展示名称优先取自 `@earendil-works/pi-ai`，依次退级为解析后的分组名（如 `DeepSeek 1017`）与原始模型 ID。
- **通用标签与倍率解析**：有序识别器纯函数层，自动解析 `model @ [标签][标签] 分组名` 与 `分组倍率 0.5x` / 裸 `1.5x`（`< 1` 低价绿、`= 1` 中性灰、`> 1` 警示橙），不内置供应商白名单，识别失败自动回退原始名称。
- **精炼触发器展示**：按钮排版为 `[标签胶囊（showLabels，默认关闭）] 友好模型名 [倍率胶囊（showRatio，默认开启）] 推理等级`，省去冗长分组名。
- **开箱即用 `default` 模式**：支持受控模式，也支持 `<ModelSelect default />` 直接读写 DSH 宿主全局默认模型与目录。
- **可选思考强度滑条**：`reasoningSlider` 默认关闭，支持 `compact` / `block` / `pill` 三套外观、圆/圆角方拇指、逐档/平滑拖动、刻度标签、5 种动效与昼夜主题色板。
- **可选主对话输入栏接管**：内置「设置 → 模型选择器」分区，默认不接管官方输入栏，开启开关后以低优先级平滑替换 `conversation.input.model`。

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

### 受控模式（例如角色配置页）

```tsx
import { ModelSelect } from 'dsh-unified-model'

export function RoleModelPicker({ catalog, value, onSelect }) {
  return (
    <ModelSelect
      catalog={catalog}
      value={value}
      onSelect={onSelect}
      showLabels
      showRatio
    />
  )
}
```

### 默认模型模式（直接读写 DSH 全局默认模型）

```tsx
import { ModelSelect } from 'dsh-unified-model'

export function DefaultModelPicker() {
  return <ModelSelect default reasoningSlider />
}
```

### 自定义思考强度滑条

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
        effect: 'particles',
        palette: 'mist',
        closeOnCommit: false,
      }}
    />
  )
}
```

### 主要 Props

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `default` | `boolean` | `false` | 开启后直接读写 DSH 宿主默认模型与目录 |
| `catalog` | `ModelCatalogLike` | 自动从宿主读取 | 模型目录数据 |
| `value` | `ModelSelectionValue \| null` | `null` | 当前选中值（`default={true}` 时自动同步宿主默认值） |
| `onSelect` | `(selection) => Promise<boolean> \| boolean \| void` | — | 提交选中回调 |
| `showLabels` | `boolean` | `false` | 是否在触发器左侧显示方括号标签胶囊（下拉分组列表始终显示） |
| `showRatio` | `boolean` | `true` | 是否在触发器与分组行显示倍率胶囊 |
| `modelMetadata` | `ModelMetadataTable` | 自动从宿主 `/api/unified-model/metadata` 加载 | 自定义模型显示名称与分组元数据表（默认来自 `@earendil-works/pi-ai`） |
| `reasoningSlider` | `boolean \| ReasoningSliderConfig` | `false` | 是否启用内联思考强度滑条及外观/动效/配色配置 |
| `triggerVariant` | `'button' \| 'composer'` | `'button'` | 触发按钮样式形态 |
| `labelRecognizers` | `readonly ModelLabelRecognizer[]` | 默认有序识别器 | 自定义标签识别器链 |
| `multiplierRecognizers` | `readonly MultiplierRecognizer[]` | 默认有序识别器 | 自定义倍率识别器链 |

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
