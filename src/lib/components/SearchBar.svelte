<script lang="ts">
  import { debouncedSearch, searching } from '../stores/pictogramStore';
  import { t } from '../i18n';

  let query = $state('');

  function onInput() {
    debouncedSearch(query);
  }
</script>

<div class="search-bar">
  <input
    type="text"
    placeholder={$t['search.placeholder']}
    bind:value={query}
    oninput={onInput}
  />
  {#if $searching}
    <span class="spinner"></span>
  {/if}
</div>

<style>
  .search-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 0;
  }
  input {
    flex: 1;
    padding: 8px 12px;
    border: 1px solid var(--border);
    border-radius: 6px;
    font-size: 14px;
    background: var(--surface);
    color: var(--text);
  }
  input:focus {
    outline: none;
    border-color: var(--accent);
  }
  .spinner {
    width: 18px;
    height: 18px;
    border: 2px solid var(--border);
    border-top-color: var(--accent);
    border-radius: 50%;
    animation: spin 0.6s linear infinite;
  }
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
</style>
