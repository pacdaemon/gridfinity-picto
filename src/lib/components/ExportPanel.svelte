<script lang="ts">
  import { assembledModel } from '../stores/modelStore';
  import { downloadThreeMf, downloadStlZip } from '../export/download';
  import { t } from '../i18n';

  let hasModel = $derived($assembledModel !== null);

  function exportThreeMf() {
    if ($assembledModel) downloadThreeMf($assembledModel);
  }

  function exportStl() {
    if ($assembledModel) downloadStlZip($assembledModel);
  }
</script>

<div class="export-panel">
  <button class="btn primary" disabled={!hasModel} onclick={exportThreeMf}>
    {$t['export.threeMf']}
  </button>
  <button class="btn" disabled={!hasModel} onclick={exportStl}>
    {$t['export.stlZip']}
  </button>
</div>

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
