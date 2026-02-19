<script lang="ts">
  import SearchBar from './lib/components/SearchBar.svelte';
  import PictogramGrid from './lib/components/PictogramGrid.svelte';
  import ColorPalette from './lib/components/ColorPalette.svelte';
  import BlockConfig from './lib/components/BlockConfig.svelte';
  import ExportPanel from './lib/components/ExportPanel.svelte';
  import Attribution from './lib/components/Attribution.svelte';
  import Viewport3D from './lib/components/Viewport3D.svelte';
  import { selectedPictogram } from './lib/stores/pictogramStore';
  import { quantizeResult, filamentMappings } from './lib/stores/colorMapStore';
  import { blockConfig } from './lib/stores/blockConfigStore';
  import { assembledModel, modelBuilding, modelError, modelWarnings } from './lib/stores/modelStore';
  import { assembleModel } from './lib/pipeline/modelAssembler';

  let debounceTimer: ReturnType<typeof setTimeout>;

  $effect(() => {
    const qr = $quantizeResult;
    const mappings = $filamentMappings;
    const config = $blockConfig;

    if (!qr || mappings.length === 0) {
      assembledModel.set(null);
      return;
    }

    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(async () => {
      modelBuilding.set(true);
      modelError.set(null);
      modelWarnings.set([]);
      try {
        const result = await assembleModel(qr, config, mappings, (baseModel) => {
          assembledModel.set(baseModel);
        });
        assembledModel.set(result.model);
        modelWarnings.set(result.warnings);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error('Model assembly failed:', err);
        modelError.set(msg);
      } finally {
        modelBuilding.set(false);
      }
    }, 400);
  });
</script>

<aside class="sidebar">
  <h1 class="title">Gridfinity Picto</h1>
  <SearchBar />

  {#if $selectedPictogram}
    <button class="back-btn" onclick={() => selectedPictogram.set(null)}>
      &larr; Back to search
    </button>
    <BlockConfig />
    <ColorPalette />
    <ExportPanel />

    {#if $modelWarnings.length > 0}
      <details class="diagnostics">
        <summary>Pipeline diagnostics ({$modelWarnings.length})</summary>
        <ul>
          {#each $modelWarnings as w}
            <li>{w}</li>
          {/each}
        </ul>
      </details>
    {/if}
  {:else}
    <PictogramGrid />
  {/if}

  <Attribution />
</aside>

<main class="main">
  {#if $selectedPictogram}
    <div class="viewport-wrapper">
      {#if $modelBuilding}
        <div class="status-overlay">Building model...</div>
      {/if}
      {#if $modelError}
        <div class="error-overlay">{$modelError}</div>
      {/if}
      <Viewport3D />
    </div>
  {:else}
    <p class="placeholder">Select a pictogram to begin</p>
  {/if}
</main>

<style>
  .sidebar {
    width: 350px;
    min-width: 350px;
    height: 100vh;
    padding: 16px;
    border-right: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    overflow-y: auto;
  }
  .title {
    font-size: 18px;
    font-weight: 700;
    margin: 0;
  }
  .main {
    flex: 1;
    display: flex;
    align-items: stretch;
    justify-content: stretch;
    position: relative;
  }
  .viewport-wrapper {
    width: 100%;
    height: 100%;
    position: relative;
  }
  .status-overlay,
  .error-overlay {
    position: absolute;
    top: 12px;
    left: 50%;
    transform: translateX(-50%);
    padding: 6px 16px;
    border-radius: 6px;
    font-size: 13px;
    z-index: 10;
    border: 1px solid var(--border);
    max-width: 80%;
    text-align: center;
  }
  .status-overlay {
    background: var(--surface);
    color: var(--accent);
  }
  .error-overlay {
    background: #3e1a1a;
    color: #ff6b6b;
    border-color: #5c2a2a;
  }
  .back-btn {
    padding: 4px 0;
    border: none;
    background: transparent;
    color: var(--accent);
    font-size: 13px;
    text-align: left;
  }
  .back-btn:hover {
    text-decoration: underline;
  }
  .diagnostics {
    font-size: 11px;
    color: var(--text-muted);
    padding: 8px 0;
  }
  .diagnostics summary {
    cursor: pointer;
    color: var(--accent);
  }
  .diagnostics ul {
    margin: 4px 0;
    padding-left: 16px;
  }
  .diagnostics li {
    padding: 1px 0;
    word-break: break-all;
  }
  .placeholder {
    color: var(--text-muted);
    font-size: 14px;
    margin: auto;
  }
</style>
