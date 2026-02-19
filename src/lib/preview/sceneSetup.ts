import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export interface SceneContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  modelGroup: THREE.Group;
}

export function createScene(canvas: HTMLCanvasElement): SceneContext {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1a1a2e);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
  camera.position.set(60, 40, 60);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.1;
  controls.target.set(0, 0, 5);
  controls.update();

  // Lights
  const ambient = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(ambient);
  const dir = new THREE.DirectionalLight(0xffffff, 1.0);
  dir.position.set(30, 50, 40);
  scene.add(dir);
  const fill = new THREE.DirectionalLight(0xffffff, 0.3);
  fill.position.set(-20, 20, -30);
  scene.add(fill);

  // Grid helper on XY plane
  const grid = new THREE.GridHelper(100, 10, 0x3a3a5c, 0x2a2a4c);
  grid.rotation.x = Math.PI / 2;
  scene.add(grid);

  const modelGroup = new THREE.Group();
  scene.add(modelGroup);

  return { scene, camera, renderer, controls, modelGroup };
}

export function resizeRenderer(ctx: SceneContext, width: number, height: number): void {
  ctx.renderer.setSize(width, height);
  ctx.camera.aspect = width / height;
  ctx.camera.updateProjectionMatrix();
}

export function startRenderLoop(ctx: SceneContext): () => void {
  let running = true;
  function loop() {
    if (!running) return;
    requestAnimationFrame(loop);
    ctx.controls.update();
    ctx.renderer.render(ctx.scene, ctx.camera);
  }
  loop();
  return () => { running = false; };
}
