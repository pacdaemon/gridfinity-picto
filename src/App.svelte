<script lang="ts">
  import SearchBar from './lib/components/SearchBar.svelte';
  import PictogramGrid from './lib/components/PictogramGrid.svelte';
  import ColorPalette from './lib/components/ColorPalette.svelte';
  import BlockConfig from './lib/components/BlockConfig.svelte';
  import ExportPanel from './lib/components/ExportPanel.svelte';
  import Attribution from './lib/components/Attribution.svelte';
  import Viewport3D from './lib/components/Viewport3D.svelte';
  import HelpModal from './lib/components/HelpModal.svelte';
  import { selectedPictogram } from './lib/stores/pictogramStore';
  import { quantizeResult, filamentMappings } from './lib/stores/colorMapStore';
  import { blockConfig } from './lib/stores/blockConfigStore';
  import { assembledModel, modelBuilding, modelError, modelWarnings } from './lib/stores/modelStore';
  import { assembleModel } from './lib/pipeline/modelAssembler';
  import { locale, t, supportedLocales, type Locale } from './lib/i18n';

  const HELP_SEEN_KEY = 'gridfinity-picto-help-seen';
  let showHelp = $state(!localStorage.getItem(HELP_SEEN_KEY));
  let debounceTimer: ReturnType<typeof setTimeout>;
  let lastLabelPictoId: number | null = null;

  function contrastColor(hex: string): string {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '#000000' : '#ffffff';
  }

  // Auto-fill label text and color when a new pictogram is selected (emboss mode only)
  $effect(() => {
    const picto = $selectedPictogram;
    const mappings = $filamentMappings;
    const config = $blockConfig;

    if (!picto) return;
    if (config.pictogramMode === 'slot') return;
    if (mappings.length === 0) return;
    if (picto._id === lastLabelPictoId) return;

    lastLabelPictoId = picto._id;

    const keyword = picto.keywords[0]?.keyword ?? '';
    const bgMapping = mappings.find((m) => m.skip) ?? mappings[0];
    const baseColor = bgMapping?.filamentColor ?? '#cccccc';

    blockConfig.update((c) => ({
      ...c,
      labelText: keyword,
      labelColor: contrastColor(baseColor),
    }));
  });

  $effect(() => {
    const qr = $quantizeResult;
    const mappings = $filamentMappings;
    const config = $blockConfig;

    // In emboss mode, we need qr and mappings; in slot mode, we can proceed without them
    if (config.pictogramMode === 'emboss' && (!qr || mappings.length === 0)) {
      assembledModel.set(null);
      return;
    }
    if (config.pictogramMode === 'slot' && !$selectedPictogram) {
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

  const localeLabels: Record<Locale, string> = {
    en: 'EN',
    es: 'ES',
    ca: 'CA',
  };

  function onLocaleChange(e: Event) {
    locale.set((e.target as HTMLSelectElement).value as Locale);
  }
</script>

<aside class="sidebar">
  <div class="title-row">
    <h1 class="title">Gridfinity Picto</h1>
    <div class="title-actions">
      <button class="help-btn" onclick={() => showHelp = true} aria-label="Help">?</button>
      <select class="lang-select" value={$locale} onchange={onLocaleChange}>
        {#each supportedLocales as loc}
          <option value={loc}>{localeLabels[loc]}</option>
        {/each}
      </select>
      <a href="https://github.com/pacdaemon/gridfinity-picto" target="_blank" rel="noopener" class="github-link" title="View on GitHub">
        <svg viewBox="0 0 16 16" width="18" height="18" fill="currentColor">
          <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z"/>
        </svg>
      </a>
    </div>
  </div>
  <SearchBar />

  {#if $selectedPictogram}
    <button class="back-btn" onclick={() => selectedPictogram.set(null)}>
      {$t['app.backToSearch']}
    </button>
    <BlockConfig />
    {#if $blockConfig.pictogramMode === 'emboss'}
      <ColorPalette />
    {/if}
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
        <div class="status-overlay">{$t['app.buildingModel']}</div>
      {/if}
      {#if $modelError}
        <div class="error-overlay">{$modelError}</div>
      {/if}
      <Viewport3D />
    </div>
  {:else}
    <p class="placeholder">{$t['app.selectPictogram']}</p>
  {/if}
</main>

{#if showHelp}
  <HelpModal onclose={() => { showHelp = false; localStorage.setItem(HELP_SEEN_KEY, '1'); }} />
{/if}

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
  .title-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .title {
    font-size: 18px;
    font-weight: 700;
    margin: 0;
  }
  .title-actions {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .help-btn {
    width: 22px;
    height: 22px;
    padding: 0;
    border: 1px solid var(--border);
    border-radius: 50%;
    background: var(--surface);
    color: var(--text-muted);
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    line-height: 1;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .help-btn:hover {
    color: var(--accent);
    border-color: var(--accent);
  }
  .lang-select {
    padding: 2px 4px;
    border: 1px solid var(--border);
    border-radius: 4px;
    background: var(--surface);
    color: var(--text);
    font-size: 12px;
    cursor: pointer;
  }
  .lang-select:focus {
    outline: none;
    border-color: var(--accent);
  }
  .github-link {
    color: var(--text-muted);
    display: flex;
    align-items: center;
  }
  .github-link:hover {
    color: var(--accent);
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
