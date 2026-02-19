<script lang="ts">
  import type { ArasaacPictogram } from '../services/arasaac';
  import { pictogramUrl } from '../services/arasaac';
  import { selectedPictogram } from '../stores/pictogramStore';

  let { pictogram }: { pictogram: ArasaacPictogram } = $props();

  let selected = $derived($selectedPictogram?._id === pictogram._id);
  let label = $derived(pictogram.keywords[0]?.keyword ?? `#${pictogram._id}`);

  function select() {
    selectedPictogram.set(pictogram);
  }
</script>

<button class="card" class:selected onclick={select} title={label}>
  <img src={pictogramUrl(pictogram._id, 300)} alt={label} loading="lazy" />
  <span class="label">{label}</span>
</button>

<style>
  .card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 6px;
    border: 2px solid transparent;
    border-radius: 8px;
    background: var(--surface);
    cursor: pointer;
    transition: border-color 0.15s;
  }
  .card:hover {
    border-color: var(--border);
  }
  .card.selected {
    border-color: var(--accent);
  }
  img {
    width: 80px;
    height: 80px;
    object-fit: contain;
  }
  .label {
    font-size: 11px;
    color: var(--text-muted);
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 90px;
  }
</style>
