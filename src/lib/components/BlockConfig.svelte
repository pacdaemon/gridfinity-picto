<script lang="ts">
  import { blockConfig } from '../stores/blockConfigStore';
  import { t } from '../i18n';
  import type { BlockConfig } from '../pipeline/types';

  let config = $derived($blockConfig);

  function update(partial: Partial<BlockConfig>) {
    blockConfig.update((c) => ({ ...c, ...partial }));
  }
</script>

<div class="block-config">
  <h3>{$t['block.heading']}</h3>

  <div class="row">
    <label class="radio-group">
      <span class="label">{$t['block.type']}</span>
      <label>
        <input
          type="radio"
          name="type"
          value="tile"
          checked={config.type === 'tile'}
          onchange={() => update({ type: 'tile' })}
        /> {$t['block.tile']}
      </label>
      <label>
        <input
          type="radio"
          name="type"
          value="bin"
          checked={config.type === 'bin'}
          onchange={() => update({ type: 'bin' })}
        /> {$t['block.bin']}
      </label>
    </label>
  </div>

  <div class="row">
    <label>
      {$t['block.heightUnits'](config.heightUnits)}
      <input
        type="range"
        min="1"
        max="6"
        value={config.heightUnits}
        onchange={(e) => update({ heightUnits: parseInt((e.target as HTMLInputElement).value) })}
      />
    </label>
  </div>

  <div class="row">
    <label>
      <input
        type="checkbox"
        checked={config.magnets}
        onchange={(e) => update({ magnets: (e.target as HTMLInputElement).checked })}
      />
      {$t['block.magnets']}
    </label>
  </div>

  <div class="row">
    <label>
      {$t['block.emboss'](config.embossHeight.toFixed(1))}
      <input
        type="range"
        min="0.2"
        max="2.0"
        step="0.1"
        value={config.embossHeight}
        onchange={(e) => update({ embossHeight: parseFloat((e.target as HTMLInputElement).value) })}
      />
    </label>
  </div>
</div>

<style>
  .block-config {
    padding: 8px 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  h3 {
    font-size: 14px;
    font-weight: 600;
    margin: 0;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  label {
    font-size: 13px;
    color: var(--text-muted);
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .radio-group {
    gap: 12px;
  }
  .label {
    color: var(--text-muted);
  }
  input[type='range'] {
    width: 100px;
  }
  input[type='radio'],
  input[type='checkbox'] {
    accent-color: var(--accent);
  }
</style>
