<script lang="ts">
  import { filamentMappings, quantizeResult, initMappingsFromPalette } from '../stores/colorMapStore';
  import { selectedPictogram } from '../stores/pictogramStore';
  import { modelError } from '../stores/modelStore';
  import { pictogramUrl } from '../services/arasaac';
  import { loadImageData, quantize } from '../pipeline/colorQuantize';
  import { t } from '../i18n';
  import ColorSwatch from './ColorSwatch.svelte';

  let maxColors = $state(8);
  let loading = $state(false);
  let totalPixels = $derived(
    $quantizeResult ? $quantizeResult.width * $quantizeResult.height : 0,
  );

  async function runQuantize() {
    const picto = $selectedPictogram;
    if (!picto) return;
    loading = true;
    modelError.set(null);
    try {
      const imageData = await loadImageData(pictogramUrl(picto._id, 2500));
      const result = quantize(imageData, maxColors);
      initMappingsFromPalette(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('Color extraction failed:', err);
      modelError.set(`Color extraction failed: ${msg}`);
    } finally {
      loading = false;
    }
  }

  // Re-run when pictogram changes
  let lastPictoId: number | null = null;
  $effect(() => {
    const picto = $selectedPictogram;
    if (picto && picto._id !== lastPictoId) {
      lastPictoId = picto._id;
      runQuantize();
    }
  });
</script>

{#if $selectedPictogram}
  <div class="palette-panel">
    <div class="controls">
      <label>
        {$t['palette.colors'](maxColors)}
        <input
          type="range"
          min="2"
          max="16"
          bind:value={maxColors}
          onchange={runQuantize}
        />
      </label>
      {#if loading}
        <span class="loading">{$t['palette.extracting']}</span>
      {/if}
    </div>

    {#if $filamentMappings.length > 0}
      <div class="swatches">
        {#each $filamentMappings as mapping (mapping.paletteIndex)}
          <ColorSwatch {mapping} total={totalPixels} />
        {/each}
      </div>
    {/if}
  </div>
{/if}

<style>
  .palette-panel {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 8px 0;
  }
  .controls {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  label {
    font-size: 13px;
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--text-muted);
  }
  input[type='range'] {
    width: 120px;
  }
  .loading {
    font-size: 12px;
    color: var(--accent);
  }
  .swatches {
    display: flex;
    flex-direction: column;
    gap: 4px;
    max-height: 300px;
    overflow-y: auto;
  }
</style>
