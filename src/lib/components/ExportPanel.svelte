<script lang="ts">
  import { assembledModel } from '../stores/modelStore';
  import { blockConfig } from '../stores/blockConfigStore';
  import { selectedPictogram } from '../stores/pictogramStore';
  import { downloadThreeMf, downloadStlZip, downloadSingleStl } from '../export/download';
  import { downloadPrintableImage } from '../export/printableImage';
  import { t } from '../i18n';

  let hasModel = $derived($assembledModel !== null);
  let config = $derived($blockConfig);
  let picto = $derived($selectedPictogram);

  function exportThreeMf() {
    if ($assembledModel) downloadThreeMf($assembledModel);
  }

  function exportStlZip() {
    if ($assembledModel) downloadStlZip($assembledModel);
  }

  function exportSingleStl() {
    if ($assembledModel) downloadSingleStl($assembledModel);
  }

  function exportPrintable() {
    if (!picto) return;
    const hasLabel = config.labelText.trim().length > 0;
    downloadPrintableImage(picto._id, hasLabel);
  }
</script>

{#if config.pictogramMode === 'slot'}
  <div class="export-panel">
    <button class="btn primary" disabled={!hasModel} onclick={exportThreeMf}>
      {$t['export.threeMf']}
    </button>
    <button class="btn" disabled={!hasModel} onclick={exportSingleStl}>
      {$t['export.stl']}
    </button>
    <button class="btn" disabled={!picto} onclick={exportPrintable}>
      {$t['export.printableImage']}
    </button>
  </div>
{:else}
  <div class="export-panel">
    <button class="btn primary" disabled={!hasModel} onclick={exportThreeMf}>
      {$t['export.threeMf']}
    </button>
    <button class="btn" disabled={!hasModel} onclick={exportStlZip}>
      {$t['export.stlZip']}
    </button>
  </div>
{/if}

<style>
  .export-panel {
    display: flex;
    gap: 8px;
    padding: 12px 0;
  }
  .btn {
    flex: 1;
    padding: 8px 12px;
    border: 1px solid var(--border);
    border-radius: 6px;
    background: var(--surface);
    color: var(--text);
    font-size: 13px;
    cursor: pointer;
    transition: background 0.15s, border-color 0.15s;
  }
  .btn:hover:not(:disabled) {
    border-color: var(--accent);
  }
  .btn:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .btn.primary {
    background: var(--accent);
    border-color: var(--accent);
    color: white;
    font-weight: 600;
  }
  .btn.primary:hover:not(:disabled) {
    background: var(--accent-hover);
  }
</style>
