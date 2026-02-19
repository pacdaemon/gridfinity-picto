<script lang="ts">
  import { onMount } from 'svelte';
  import { assembledModel } from '../stores/modelStore';
  import { createScene, resizeRenderer, startRenderLoop, type SceneContext } from '../preview/sceneSetup';
  import { meshDataToThreeMesh } from '../preview/meshConverter';
  import * as THREE from 'three';

  let canvasEl: HTMLCanvasElement;
  let container: HTMLDivElement;
  let ctx: SceneContext | null = null;

  onMount(() => {
    ctx = createScene(canvasEl);
    const rect = container.getBoundingClientRect();
    resizeRenderer(ctx, rect.width, rect.height);

    const stopLoop = startRenderLoop(ctx);

    const observer = new ResizeObserver((entries) => {
      if (!ctx) return;
      const { width, height } = entries[0].contentRect;
      resizeRenderer(ctx, width, height);
    });
    observer.observe(container);

    return () => {
      stopLoop();
      observer.disconnect();
      ctx?.renderer.dispose();
    };
  });

  $effect(() => {
    const model = $assembledModel;
    if (!ctx) return;

    // Clear existing meshes
    while (ctx.modelGroup.children.length > 0) {
      const child = ctx.modelGroup.children[0];
      ctx.modelGroup.remove(child);
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        (child.material as THREE.Material).dispose();
      }
    }

    if (!model) return;

    // Add base mesh
    const baseMesh = meshDataToThreeMesh(model.baseMesh.mesh, model.baseMesh.color);
    ctx.modelGroup.add(baseMesh);

    // Add emboss meshes
    for (const emboss of model.embossMeshes) {
      const mesh = meshDataToThreeMesh(emboss.mesh, emboss.color);
      ctx.modelGroup.add(mesh);
    }
  });
</script>

<div class="viewport" bind:this={container}>
  <canvas bind:this={canvasEl}></canvas>
</div>

<style>
  .viewport {
    width: 100%;
    height: 100%;
    position: relative;
  }
  canvas {
    display: block;
    width: 100%;
    height: 100%;
  }
</style>
