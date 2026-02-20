<script lang="ts">
  import type { FilamentMapping } from '../pipeline/types';
  import { updateMapping } from '../stores/colorMapStore';
  import { rgbToHex } from '../utils/colorUtils';
  import { t } from '../i18n';

  let { mapping, total }: { mapping: FilamentMapping; total: number } = $props();

  let pct = $derived(total > 0 ? ((mapping.skip ? 0 : 1) * 100).toFixed(0) : '0');
  let originalHex = $derived(rgbToHex(mapping.originalColor));

  function toggleSkip() {
    updateMapping(mapping.paletteIndex, { skip: !mapping.skip });
  }

  function onColorChange(e: Event) {
    const value = (e.target as HTMLInputElement).value;
    updateMapping(mapping.paletteIndex, { filamentColor: value });
  }

  function onNameChange(e: Event) {
    const value = (e.target as HTMLInputElement).value;
    updateMapping(mapping.paletteIndex, { filamentName: value });
  }
</script>

<div class="swatch" class:skipped={mapping.skip}>
  <div class="color-chip" style="background: {originalHex}"></div>
  <div class="info">
    <div class="row">
      <input
        type="color"
        value={mapping.filamentColor}
        onchange={onColorChange}
        title={$t['swatch.filamentColor']}
      />
      <input
        type="text"
        value={mapping.filamentName}
        onchange={onNameChange}
        class="name-input"
        placeholder={$t['swatch.filamentName']}
      />
    </div>
    <button class="skip-btn" onclick={toggleSkip}>
      {mapping.skip ? $t['swatch.enable'] : $t['swatch.skip']}
    </button>
  </div>
</div>

<style>
  .swatch {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border-radius: 6px;
    background: var(--surface);
  }
  .swatch.skipped {
    opacity: 0.4;
  }
  .color-chip {
    width: 28px;
    height: 28px;
    border-radius: 4px;
    border: 1px solid var(--border);
    flex-shrink: 0;
  }
  .info {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 6px;
    flex: 1;
  }
  input[type='color'] {
    width: 28px;
    height: 28px;
    padding: 0;
    border: 1px solid var(--border);
    border-radius: 4px;
    cursor: pointer;
  }
  .name-input {
    flex: 1;
    padding: 4px 6px;
    border: 1px solid var(--border);
    border-radius: 4px;
    font-size: 12px;
    min-width: 0;
  }
  .skip-btn {
    font-size: 11px;
    padding: 2px 8px;
    border: 1px solid var(--border);
    border-radius: 4px;
    background: transparent;
    color: var(--text-muted);
  }
  .skip-btn:hover {
    border-color: var(--accent);
    color: var(--text);
  }
</style>
