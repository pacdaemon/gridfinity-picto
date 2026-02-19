import type { ManifoldToplevel, Manifold, CrossSection } from 'manifold-3d';
import type { BlockConfig, MeshData } from './types';
import {
  BASE_TOP,
  CORNER_RADIUS,
  BASE_LIP_HEIGHT,
  BASE_BRIDGE,
  BASE_TOTAL_HEIGHT,
  LIP_CHAMFER_BOTTOM,
  LIP_VERTICAL,
  LIP_CHAMFER_TOP,
  LIP_TOTAL_HEIGHT,
  MAGNET_DIAMETER,
  MAGNET_DEPTH,
  MAGNET_INSET,
  BIN_WALL_THICKNESS,
  HEIGHT_UNIT,
  GRID_UNIT,
  BASE_CHAMFER_1,
  BASE_CHAMFER_2,
  BASE_VERTICAL,
} from '../utils/constants';

/**
 * Create a rounded rectangle cross-section centered at origin.
 */
function roundedRect(
  wasm: ManifoldToplevel,
  width: number,
  height: number,
  radius: number,
): CrossSection {
  // Start with a smaller square and offset outward to get rounded corners
  const inner = wasm.CrossSection.square(
    [width - 2 * radius, height - 2 * radius],
    true,
  );
  const rounded = inner.offset(radius, 'Round', 2, 0);
  inner.delete();
  return rounded;
}

/**
 * Build the bottom lip profile as a stack of cylinders with chamfers.
 * We create the full lip solid and subtract it from below.
 */
function buildBaseLip(wasm: ManifoldToplevel): Manifold {
  const bodies: Manifold[] = [];
  let z = 0;

  // Layer 1: 45° chamfer (0.8mm) — goes from GRID_UNIT-2*0.8 to GRID_UNIT
  const bottomWidth = GRID_UNIT - 2 * BASE_CHAMFER_1;
  const profile1bot = roundedRect(wasm, bottomWidth, bottomWidth, CORNER_RADIUS);
  const profile1top = roundedRect(wasm, GRID_UNIT, GRID_UNIT, CORNER_RADIUS);
  // Use loft approximation: extrude the larger, intersect with a tapered shape
  // Simpler approach: extrude full GRID_UNIT rect, then subtract a chamfer bevel
  // Even simpler: create the lip negative (what goes into the baseplate) directly
  // as a single extruded shape at full width, then chamfer edges

  // Actually, let's build the positive shape layer by layer with extrusions
  // Bottom chamfer: use profile1bot extruded, then union with transitional pieces
  // This gets complex. Simpler: use a single rounded rect at BASE_TOP size,
  // extrude to full lip height, then subtract bevels from the bottom edges.

  // Simplest correct approach: Build the lip as a solid of revolution-like profile.
  // For a 1x1 block, we build slices at key Z heights and use loft.
  // But manifold-3d doesn't have loft. So we approximate with boolean ops.

  // Let's use the subtraction approach:
  // 1. Start with a full rounded rect at GRID_UNIT extruded to BASE_LIP_HEIGHT
  // 2. Subtract a chamfer at the bottom (45° bevel)

  profile1bot.delete();
  profile1top.delete();

  // Full lip block
  const lipProfile = roundedRect(wasm, GRID_UNIT, GRID_UNIT, CORNER_RADIUS);
  const lipBlock = lipProfile.extrude(BASE_LIP_HEIGHT);
  lipProfile.delete();

  // Bottom 45° chamfer: remove material from bottom.
  // The chamfer takes off BASE_CHAMFER_1 from each side at z=0,
  // tapering to nothing at z=BASE_CHAMFER_1.
  // Approximate with a cube minus the lip profile offset inward, extruded
  const outerChamfer = wasm.CrossSection.square([GRID_UNIT + 2, GRID_UNIT + 2], true);
  const innerChamfer = roundedRect(
    wasm,
    GRID_UNIT - 2 * BASE_CHAMFER_1,
    GRID_UNIT - 2 * BASE_CHAMFER_1,
    CORNER_RADIUS > BASE_CHAMFER_1 ? CORNER_RADIUS - BASE_CHAMFER_1 : 0.5,
  );
  const chamferRing = outerChamfer.subtract(innerChamfer);
  outerChamfer.delete();
  innerChamfer.delete();
  // Extrude ring to chamfer height, place at z=0
  const chamferBody = chamferRing.extrude(BASE_CHAMFER_1);
  chamferRing.delete();

  const lip = lipBlock.subtract(chamferBody);
  lipBlock.delete();
  chamferBody.delete();

  return lip;
}

/**
 * Build 4 magnet holes at the corners.
 */
function buildMagnetHoles(wasm: ManifoldToplevel): Manifold {
  const r = MAGNET_DIAMETER / 2;
  const holes: Manifold[] = [];
  const halfGrid = GRID_UNIT / 2;
  const inset = MAGNET_INSET;

  for (const [sx, sy] of [[-1, -1], [-1, 1], [1, -1], [1, 1]] as const) {
    const cx = sx * (halfGrid - inset);
    const cy = sy * (halfGrid - inset);
    const cyl = wasm.Manifold.cylinder(MAGNET_DEPTH, r, r, 32);
    const placed = cyl.translate([cx, cy, 0]);
    cyl.delete();
    holes.push(placed);
  }

  const combined = wasm.Manifold.union(holes);
  for (const h of holes) h.delete();
  return combined;
}

/**
 * Build the stacking lip at the top of the block.
 */
function buildStackingLip(
  wasm: ManifoldToplevel,
  topZ: number,
): Manifold {
  // The stacking lip mirrors the base lip profile.
  // It protrudes above the top surface.
  // Profile: 45° chamfer bottom (0.7mm), vertical (1.8mm), 45° chamfer top (1.9mm)
  // Width at top: BASE_TOP, width at bottom: BASE_TOP
  // The lip fits into the base lip of the block stacked above.

  const lipProfile = roundedRect(wasm, BASE_TOP, BASE_TOP, CORNER_RADIUS);
  const lipBody = lipProfile.extrude(LIP_TOTAL_HEIGHT);
  lipProfile.delete();

  // Top chamfer: at the very top, slope inward
  const outerTop = wasm.CrossSection.square([BASE_TOP + 2, BASE_TOP + 2], true);
  const innerTop = roundedRect(
    wasm,
    BASE_TOP - 2 * LIP_CHAMFER_TOP,
    BASE_TOP - 2 * LIP_CHAMFER_TOP,
    CORNER_RADIUS > LIP_CHAMFER_TOP ? CORNER_RADIUS - LIP_CHAMFER_TOP : 0.5,
  );
  const topRing = outerTop.subtract(innerTop);
  outerTop.delete();
  innerTop.delete();
  const topChamferBody = topRing
    .extrude(LIP_CHAMFER_TOP)
    .translate([0, 0, LIP_TOTAL_HEIGHT - LIP_CHAMFER_TOP]);
  topRing.delete();

  const lip = lipBody.subtract(topChamferBody);
  lipBody.delete();
  topChamferBody.delete();

  const placed = lip.translate([0, 0, topZ]);
  lip.delete();
  return placed;
}

/**
 * Compute total block height including base.
 */
export function blockHeight(config: BlockConfig): number {
  return BASE_TOTAL_HEIGHT + config.heightUnits * HEIGHT_UNIT;
}

/**
 * Build the full Gridfinity 1x1 block.
 */
export function buildBlock(
  wasm: ManifoldToplevel,
  config: BlockConfig,
): Manifold {
  const totalHeight = blockHeight(config);
  const topZ = totalHeight;

  // Main body: rounded rect at BASE_TOP, full height
  const bodyProfile = roundedRect(wasm, BASE_TOP, BASE_TOP, CORNER_RADIUS);
  let body = bodyProfile.extrude(totalHeight);
  bodyProfile.delete();

  // Subtract bottom lip cavity (the void that receives the stacking lip from below)
  const lip = buildBaseLip(wasm);
  // The lip void is cut from the bottom of the block
  // The lip solid represents what the block below's stacking lip fills.
  // We need to subtract the *inverse* — the cavity around the lip.
  // Actually: the base lip IS the cavity. The block's bottom should have the
  // baseplate-mating lip profile. Let's think about this differently:
  //
  // The bottom of a Gridfinity block has a stepped lip that mates with the
  // baseplate. The lip profile (viewed from below) steps inward.
  // We achieve this by subtracting from the body everything outside the lip.

  // Simpler approach: union the lip with the body (lip may extend beyond body at bottom)
  body = body.add(lip);
  lip.delete();

  // Magnet holes
  if (config.magnets) {
    const magnets = buildMagnetHoles(wasm);
    body = body.subtract(magnets);
    magnets.delete();
  }

  // Bin mode: hollow out the interior
  if (config.type === 'bin') {
    const innerWidth = BASE_TOP - 2 * BIN_WALL_THICKNESS;
    const innerProfile = roundedRect(
      wasm,
      innerWidth,
      innerWidth,
      CORNER_RADIUS > BIN_WALL_THICKNESS ? CORNER_RADIUS - BIN_WALL_THICKNESS : 0.5,
    );
    const innerHeight = totalHeight - BASE_TOTAL_HEIGHT;
    if (innerHeight > 0) {
      const cavity = innerProfile.extrude(innerHeight + 1).translate([0, 0, BASE_TOTAL_HEIGHT]);
      innerProfile.delete();
      body = body.subtract(cavity);
      cavity.delete();
    } else {
      innerProfile.delete();
    }
  }

  // Stacking lip at top
  const stackLip = buildStackingLip(wasm, topZ);
  body = body.add(stackLip);
  stackLip.delete();

  return body;
}

/**
 * Convert a Manifold's mesh to our MeshData format.
 */
export function manifoldToMeshData(
  wasm: ManifoldToplevel,
  manifold: Manifold,
): MeshData {
  const mesh = manifold.getMesh();
  const numTri = mesh.numTri;
  const numVert = mesh.numVert;
  const numProp = mesh.numProp;

  const vertices = new Float32Array(numVert * 3);
  const indices = new Uint32Array(numTri * 3);

  // Extract positions from interleaved vertProperties
  const vp = mesh.vertProperties;
  for (let i = 0; i < numVert; i++) {
    vertices[i * 3] = vp[i * numProp];
    vertices[i * 3 + 1] = vp[i * numProp + 1];
    vertices[i * 3 + 2] = vp[i * numProp + 2];
  }

  // Extract triangle indices
  const tv = mesh.triVerts;
  for (let i = 0; i < numTri * 3; i++) {
    indices[i] = tv[i];
  }

  // Compute normals
  const normals = new Float32Array(numVert * 3);
  for (let t = 0; t < numTri; t++) {
    const i0 = indices[t * 3], i1 = indices[t * 3 + 1], i2 = indices[t * 3 + 2];
    const ax = vertices[i1 * 3] - vertices[i0 * 3];
    const ay = vertices[i1 * 3 + 1] - vertices[i0 * 3 + 1];
    const az = vertices[i1 * 3 + 2] - vertices[i0 * 3 + 2];
    const bx = vertices[i2 * 3] - vertices[i0 * 3];
    const by = vertices[i2 * 3 + 1] - vertices[i0 * 3 + 1];
    const bz = vertices[i2 * 3 + 2] - vertices[i0 * 3 + 2];
    const nx = ay * bz - az * by;
    const ny = az * bx - ax * bz;
    const nz = ax * by - ay * bx;
    for (const idx of [i0, i1, i2]) {
      normals[idx * 3] += nx;
      normals[idx * 3 + 1] += ny;
      normals[idx * 3 + 2] += nz;
    }
  }

  // Normalize
  for (let i = 0; i < numVert; i++) {
    const off = i * 3;
    const len = Math.sqrt(
      normals[off] ** 2 + normals[off + 1] ** 2 + normals[off + 2] ** 2,
    );
    if (len > 0) {
      normals[off] /= len;
      normals[off + 1] /= len;
      normals[off + 2] /= len;
    }
  }

  return { vertices, normals, indices };
}
