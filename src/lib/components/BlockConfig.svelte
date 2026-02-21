<script lang="ts">
  import { blockConfig } from '../stores/blockConfigStore';
  import { t } from '../i18n';
  import type { BlockConfig } from '../pipeline/types';

  let config = $derived($blockConfig);
  let labelEnabled = $derived(config.labelText.trim().length > 0);

  function update(partial: Partial<BlockConfig>) {
    blockConfig.update((c) => ({ ...c, ...partial }));
  }
</script>

<div class="block-config">
  <h3>{$t['block.heading']}</h3>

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
    <label class="radio-group">
      <span class="label">{$t['block.pictogramMode']}</span>
      <label>
        <input
          type="radio"
          name="pictogramMode"
          value="emboss"
          checked={config.pictogramMode === 'emboss'}
          onchange={() => update({ pictogramMode: 'emboss' })}
        /> {$t['block.embossMode']}
      </label>
      <label>
        <input
          type="radio"
          name="pictogramMode"
          value="slot"
          checked={config.pictogramMode === 'slot'}
          onchange={() => update({ pictogramMode: 'slot', labelText: '' })}
        /> {$t['block.slotMode']}
      </label>
    </label>
  </div>

  {#if config.pictogramMode === 'emboss'}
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
  {/if}

  {#if config.pictogramMode === 'emboss'}
    <h3>{$t['label.heading']}</h3>

    <div class="row">
      <label>
        <input
          type="checkbox"
          checked={labelEnabled}
          onchange={(e) => {
            const checked = (e.target as HTMLInputElement).checked;
            if (!checked) {
              update({ labelText: '' });
            } else {
              update({ labelText: config.labelText || 'label' });
            }
          }}
        />
        {$t['label.enable']}
      </label>
    </div>

    {#if labelEnabled}
      <div class="row">
        <label class="text-label">
          {$t['label.text']}
          <input
            type="text"
            class="text-input"
            value={config.labelText}
            oninput={(e) => update({ labelText: (e.target as HTMLInputElement).value })}
          />
        </label>
      </div>

      <div class="row">
        <label class="radio-group">
          <label>
            <input
              type="radio"
              name="labelPos"
              value="above"
              checked={config.labelPosition === 'above'}
              onchange={() => update({ labelPosition: 'above' })}
            /> {$t['label.above']}
          </label>
          <label>
            <input
              type="radio"
              name="labelPos"
              value="below"
              checked={config.labelPosition === 'below'}
              onchange={() => update({ labelPosition: 'below' })}
            /> {$t['label.below']}
          </label>
        </label>
      </div>

      <div class="row">
        <label>
          {$t['label.color']}
          <input
            type="color"
            value={config.labelColor}
            onchange={(e) => update({ labelColor: (e.target as HTMLInputElement).value })}
          />
        </label>
      </div>
    {/if}
  {/if}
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
  .text-label {
    flex: 1;
  }
  .text-input {
    flex: 1;
    padding: 3px 6px;
    border: 1px solid var(--border);
    border-radius: 4px;
    background: var(--surface);
    color: var(--text);
    font-size: 13px;
  }
  .text-input:focus {
    outline: none;
    border-color: var(--accent);
  }
  input[type='color'] {
    width: 32px;
    height: 24px;
    padding: 0;
    border: 1px solid var(--border);
    border-radius: 4px;
    cursor: pointer;
    background: none;
  }
</style>
