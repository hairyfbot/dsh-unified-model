# dsh-unified-model

[中文](./README.md) | English

A reusable model-first selector plugin and React component library for [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/dsh).

## Preview

| Root Menu & Trigger | Grouped Model List |
| --- | --- |
| ![Root Menu & Trigger](./docs/screenshots/root-menu.png) | ![Grouped Model List](./docs/screenshots/model-list.png) |

| Provider Groups, Tags & Multipliers | Inline Reasoning Effort Slider |
| --- | --- |
| ![Provider Groups, Tags & Multipliers](./docs/screenshots/provider-list.png) | ![Inline Reasoning Effort Slider](./docs/screenshots/reasoning-slider.png) |

## Features

- **3-level navigation**: Root menu shows Model / Group / Effort and drills down on demand.
- **Friendly names & family grouping**: Powered by `@earendil-works/pi-ai` with `pi-ai > parsed name > Title-Cased ID` fallback and `Others` bucket.
- **Generic tag & multiplier parsing**: Parses `@ [tag] group` and billing multipliers (`<1` green, `=1` neutral, `>1` amber) via extensible recognizer chains.
- **Clean trigger layout**: Renders `[labels] Display Name [ratio] Effort` with `showLabels=false` and `showRatio=true` by default.
- **Built-in `default` mode**: Works controlled or directly bound to the DSH host default model via `<ModelSelect default />`.
- **Optional reasoning slider**: Off by default; supports compact / block / pill styles, flow / gradient effects (`maxOnly=true` by default), and native DSH themes.
- **Optional composer takeover**: Built-in Settings → Model selector section (off by default) to replace the composer picker cleanly.

## Installation

```bash
pnpm add dsh-unified-model
```

Register in your plugin's `cordis.patch.yml`:

```yaml
- insert:
    - id: dsh-unified-model
      name: dsh-unified-model
    - id: dsh-taiwind
      name: dsh-taiwind
```

## Usage

### Controlled mode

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

### Host default model mode

```tsx
import { ModelSelect } from 'dsh-unified-model'

export function DefaultModelPicker() {
  return <ModelSelect default reasoningSlider />
}
```

### Custom reasoning slider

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

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `default` | `boolean` | `false` | Bind directly to the DSH host default model and catalog |
| `catalog` | `ModelCatalogLike` | Host catalog | Custom model catalog |
| `value` | `ModelSelectionValue \| null` | `null` | Controlled selection value |
| `onSelect` | `(selection) => Promise<boolean> \| boolean \| void` | — | Selection commit callback |
| `showLabels` | `boolean` | `false` | Show parsed bracket tags on the left of the trigger name |
| `showRatio` | `boolean` | `true` | Show billing multiplier badge |
| `modelMetadata` | `ModelMetadataTable` | Host `pi-ai` | Custom display-name and family-group metadata table |
| `reasoningSlider` | `boolean \| ReasoningSliderConfig` | `false` | Enable and configure the inline reasoning effort slider |
| `triggerVariant` | `'button' \| 'composer'` | `'button'` | Trigger button visual style |
| `labelRecognizers` | `readonly ModelLabelRecognizer[]` | Built-in chain | Custom label recognizer chain |
| `multiplierRecognizers` | `readonly MultiplierRecognizer[]` | Built-in chain | Custom multiplier recognizer chain |

## Development

```bash
pnpm install --frozen-lockfile
pnpm run lint --fix
pnpm run typecheck
pnpm run test -- --run
pnpm run build
```

## License

[MIT](./LICENSE.md)
