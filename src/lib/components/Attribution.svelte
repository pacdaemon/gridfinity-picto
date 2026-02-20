<script lang="ts">
  import { t } from '../i18n';
</script>

<p class="attribution">
  {@html $t['attribution.text']}
</p>

<style>
  .attribution {
    font-size: 11px;
    color: var(--text-muted);
    text-align: center;
    padding: 8px 0;
  }
  .attribution :global(a) {
    color: var(--accent);
  }
</style>
