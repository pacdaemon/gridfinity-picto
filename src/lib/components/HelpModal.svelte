<script lang="ts">
  import { t } from '../i18n';

  interface Props {
    onclose: () => void;
  }
  let { onclose }: Props = $props();

  function onKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') onclose();
  }

  function onBackdropClick(e: MouseEvent) {
    if (e.target === e.currentTarget) onclose();
  }
</script>

<svelte:window on:keydown={onKeydown} />

<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions a11y_no_noninteractive_element_interactions -->
<div class="backdrop" onclick={onBackdropClick}>
  <div class="modal" role="dialog" aria-labelledby="help-title">
    <header>
      <h2 id="help-title">{$t['help.title']}</h2>
      <button class="close-btn" onclick={onclose} aria-label={$t['help.close']}>&times;</button>
    </header>

    <div class="body">
      <dl>
        <dt><span class="icon">&#128269;</span> Search</dt>
        <dd>{$t['help.search']}</dd>

        <dt><span class="icon">&#8597;</span> {$t['block.heading']}</dt>
        <dd>{$t['help.blockHeight']}</dd>

        <dt><span class="icon">&#9978;</span> {$t['block.magnets']}</dt>
        <dd>{$t['help.magnets']}</dd>

        <dt><span class="icon">&#9650;</span> {$t['block.embossMode']}</dt>
        <dd>{$t['help.emboss']}</dd>

        <dt><span class="icon">&#9645;</span> {$t['block.slotMode']}</dt>
        <dd>{$t['help.slot']}</dd>

        <dt><span class="icon">&#128444;</span> {$t['export.printableImage']}</dt>
        <dd>{$t['help.printable']}</dd>

        <dt><span class="icon">&#65;&#7484;</span> {$t['label.heading']}</dt>
        <dd>{$t['help.label']}</dd>

        <dt><span class="icon">&#127912;</span> Colors</dt>
        <dd>{$t['help.colors']}</dd>

        <dt><span class="icon">&#128396;</span> Filament</dt>
        <dd>{$t['help.filament']}</dd>

        <dt><span class="icon">&#128229;</span> Export</dt>
        <dd>{$t['help.export']}</dd>
      </dl>
    </div>

    <footer>
      <button class="primary-btn" onclick={onclose}>{$t['help.close']}</button>
    </footer>
  </div>
</div>

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 100;
  }
  .modal {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 10px;
    width: 420px;
    max-width: 90vw;
    max-height: 85vh;
    display: flex;
    flex-direction: column;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 18px 10px;
    border-bottom: 1px solid var(--border);
  }
  h2 {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
    color: var(--text);
  }
  .close-btn {
    background: none;
    border: none;
    font-size: 22px;
    line-height: 1;
    color: var(--text-muted);
    cursor: pointer;
    padding: 0 2px;
  }
  .close-btn:hover {
    color: var(--text);
  }
  .body {
    padding: 12px 18px;
    overflow-y: auto;
  }
  dl {
    margin: 0;
  }
  dt {
    font-weight: 600;
    font-size: 13px;
    color: var(--accent);
    margin-top: 10px;
  }
  dt:first-child {
    margin-top: 0;
  }
  dd {
    margin: 2px 0 0 0;
    font-size: 13px;
    color: var(--text);
    line-height: 1.45;
  }
  .icon {
    display: inline-block;
    width: 1.3em;
    text-align: center;
  }
  footer {
    padding: 10px 18px 14px;
    border-top: 1px solid var(--border);
    display: flex;
    justify-content: flex-end;
  }
  .primary-btn {
    padding: 6px 18px;
    border: none;
    border-radius: 6px;
    background: var(--accent);
    color: #fff;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .primary-btn:hover {
    filter: brightness(1.15);
  }
</style>
