<script lang="ts">
  import { searchResults } from '../stores/pictogramStore';
  import { t } from '../i18n';
  import PictogramCard from './PictogramCard.svelte';
</script>

{#if $searchResults.length > 0}
  <div class="grid">
    {#each $searchResults as picto (picto._id)}
      <PictogramCard pictogram={picto} />
    {/each}
  </div>
{:else}
  <p class="hint">{$t['grid.hint']}</p>
{/if}

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
    gap: 6px;
    overflow-y: auto;
    max-height: calc(100vh - 200px);
    padding: 4px 0;
  }
  .hint {
    color: var(--text-muted);
    font-size: 13px;
    text-align: center;
    padding: 24px 0;
  }
</style>
