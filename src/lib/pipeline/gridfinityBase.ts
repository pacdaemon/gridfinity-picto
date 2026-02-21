import type { ManifoldToplevel, Manifold, CrossSection } from 'manifold-3d';
import type { BlockConfig, MeshData } from './types';
import {
  BASE_TOP,
  CORNER_RADIUS,
  BASE_LIP_HEIGHT,
  BASE_TOTAL_HEIGHT,
  LIP_CHAMFER_TOP,
  LIP_TOTAL_HEIGHT,
  MAGNET_DIAMETER,
  MAGNET_DEPTH,
  MAGNET_INSET,
  HEIGHT_UNIT,
  GRID_UNIT,
  BASE_CHAMFER_1,
  ENGRAVE_SIZE,
  SLOT_DEPTH,
  SLOT_OPENING,
  TEXT_ZONE_TOTAL,
} from '../utils/constants';

/**
 * Create a rounded rectangle cross-section centered at origin.
 * Uses offset with 'Round' join on an inset square.
 */
function roundedRect(
  wasm: ManifoldToplevel,
  width: number,
  height: number,
  radius: number,
): CrossSection {
  const inner = wasm.CrossSection.square(
    [width - 2 * radius, height - 2 * radius],
    true,
  );
  // Don't pass circularSegments — let manifold use its defaults
  const rounded = inner.offset(radius, 'Round');
  inner.delete();
  return rounded;
}

/**
 * Build the bottom lip profile (chamfered base that mates with baseplate).
 */
function buildBaseLip(wasm: ManifoldToplevel): Manifold {
  const lipProfile = roundedRect(wasm, GRID_UNIT, GRID_UNIT, CORNER_RADIUS);
  const lipBlock = lipProfile.extrude(BASE_LIP_HEIGHT);
  lipProfile.delete();

  // Bottom 45° chamfer: remove a ring at z=0..BASE_CHAMFER_1
  const outerChamfer = wasm.CrossSection.square([GRID_UNIT + 2, GRID_UNIT + 2], true);
  const chamferRadius = CORNER_RADIUS > BASE_CHAMFER_1 ? CORNER_RADIUS - BASE_CHAMFER_1 : 0.5;
  const innerChamfer = roundedRect(
    wasm,
    GRID_UNIT - 2 * BASE_CHAMFER_1,
    GRID_UNIT - 2 * BASE_CHAMFER_1,
    chamferRadius,
  );
  const chamferRing = outerChamfer.subtract(innerChamfer);
  outerChamfer.delete();
  innerChamfer.delete();

  const chamferBody = chamferRing.extrude(BASE_CHAMFER_1);
  chamferRing.delete();

  const result = lipBlock.subtract(chamferBody);
  lipBlock.delete();
  chamferBody.delete();
  return result;
}

/**
 * Build 4 magnet holes at the corners.
 */
function buildMagnetHoles(wasm: ManifoldToplevel): Manifold {
  const r = MAGNET_DIAMETER / 2;
  const holes: Manifold[] = [];
  const halfGrid = GRID_UNIT / 2;

  for (const [sx, sy] of [[-1, -1], [-1, 1], [1, -1], [1, 1]] as const) {
    const cx = sx * (halfGrid - MAGNET_INSET);
    const cy = sy * (halfGrid - MAGNET_INSET);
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
function buildStackingLip(wasm: ManifoldToplevel, topZ: number): Manifold {
  // The stacking lip is a hollow rim around the perimeter.
  // Profile: bottom chamfer (0.7mm 45°) → vertical (1.8mm) → top chamfer (1.9mm 45°)
  // Wall thickness at base = LIP_CHAMFER_BOTTOM (the 45° sets the wall width).

  const lipWall = LIP_CHAMFER_TOP; // wall thickness at base of lip

  // Outer profile
  const outerProfile = roundedRect(wasm, BASE_TOP, BASE_TOP, CORNER_RADIUS);

  // Inner profile — hollows out the center, leaving just the rim
  const innerSize = BASE_TOP - 2 * lipWall;
  const innerRadius = CORNER_RADIUS > lipWall ? CORNER_RADIUS - lipWall : 0.5;
  const innerProfile = roundedRect(wasm, innerSize, innerSize, innerRadius);

  const rimProfile = outerProfile.subtract(innerProfile);
  outerProfile.delete();
  innerProfile.delete();

  const rimBody = rimProfile.extrude(LIP_TOTAL_HEIGHT);
  rimProfile.delete();

  // Top chamfer: subtract a wedge ring at the top
  const outerTop = wasm.CrossSection.square([BASE_TOP + 2, BASE_TOP + 2], true);
  const chamferRadius = CORNER_RADIUS > LIP_CHAMFER_TOP ? CORNER_RADIUS - LIP_CHAMFER_TOP : 0.5;
  const innerTop = roundedRect(
    wasm,
    BASE_TOP - 2 * LIP_CHAMFER_TOP,
    BASE_TOP - 2 * LIP_CHAMFER_TOP,
    chamferRadius,
  );
  const topRing = outerTop.subtract(innerTop);
  outerTop.delete();
  innerTop.delete();

  const topChamferExtruded = topRing.extrude(LIP_CHAMFER_TOP);
  topRing.delete();
  const topChamferBody = topChamferExtruded.translate([0, 0, LIP_TOTAL_HEIGHT - LIP_CHAMFER_TOP]);
  topChamferExtruded.delete();

  const lip = rimBody.subtract(topChamferBody);
  rimBody.delete();
  topChamferBody.delete();

  const placed = lip.translate([0, 0, topZ]);
  lip.delete();
  return placed;
}

/**
 * Build a slot (recessed pocket + insertion slit) for a printed card.
 */
function buildSlot(wasm: ManifoldToplevel, config: BlockConfig, topZ: number): Manifold {
  const hasLabel = config.labelText.trim().length > 0;

  // Pocket dimensions — same logic as emboss shrink
  const pocketW = ENGRAVE_SIZE;
  let pocketH = ENGRAVE_SIZE;
  let pocketOffsetY = 0;

  if (hasLabel) {
    pocketH = ENGRAVE_SIZE - TEXT_ZONE_TOTAL;
    pocketOffsetY = config.labelPosition === 'below'
      ? TEXT_ZONE_TOTAL / 2
      : -TEXT_ZONE_TOTAL / 2;
  }

  // Pocket: rounded rect extruded SLOT_DEPTH, positioned at top surface
  const pocketProfile = roundedRect(wasm, pocketW, pocketH, 1.0);
  const pocketExtruded = pocketProfile.extrude(SLOT_DEPTH);
  pocketProfile.delete();
  const pocket = pocketExtruded.translate([0, pocketOffsetY, topZ - SLOT_DEPTH]);
  pocketExtruded.delete();

  // Slit: thin opening from pocket edge to past the block perimeter.
  // Opens on the edge opposite to the label (or +Y if no label).
  const slitWidth = pocketW;
  const halfBase = BASE_TOP / 2;
  const halfPocket = pocketH / 2;

  // Slit extends from pocket edge to beyond the block edge
  const slitLength = halfBase - (halfPocket - Math.abs(pocketOffsetY)) + 1;

  const slitProfile = wasm.CrossSection.square([slitWidth, slitLength], false);
  const slitExtruded = slitProfile.extrude(SLOT_OPENING);
  slitProfile.delete();

  // Position: centered on X, extending from pocket edge outward
  let slitY: number;
  if (!hasLabel || config.labelPosition === 'below') {
    // Open on +Y side (top edge)
    slitY = pocketOffsetY + halfPocket;
  } else {
    // Label is above, open on -Y side (bottom edge)
    slitY = pocketOffsetY - halfPocket - slitLength;
  }

  const slit = slitExtruded.translate([
    -slitWidth / 2,
    slitY,
    topZ - SLOT_OPENING,
  ]);
  slitExtruded.delete();

  // Union pocket + slit
  const combined = pocket.add(slit);
  pocket.delete();
  slit.delete();

  return combined;
}

/** Compute total block height including base. */
export function blockHeight(config: BlockConfig): number {
  return BASE_TOTAL_HEIGHT + config.heightUnits * HEIGHT_UNIT;
}

/** Build the full Gridfinity 1x1 block. */
export function buildBlock(wasm: ManifoldToplevel, config: BlockConfig): Manifold {
  const totalHeight = blockHeight(config);

  // Main body
  const bodyProfile = roundedRect(wasm, BASE_TOP, BASE_TOP, CORNER_RADIUS);
  let body = bodyProfile.extrude(totalHeight);
  bodyProfile.delete();

  // Base lip (union extends the bottom)
  const lip = buildBaseLip(wasm);
  const afterLip = body.add(lip);
  body.delete();
  lip.delete();
  body = afterLip;

  // Magnet holes
  if (config.magnets) {
    const magnets = buildMagnetHoles(wasm);
    const afterMagnets = body.subtract(magnets);
    body.delete();
    magnets.delete();
    body = afterMagnets;
  }

  // Slot pocket for printed card
  if (config.pictogramMode === 'slot') {
    const slot = buildSlot(wasm, config, totalHeight);
    const afterSlot = body.subtract(slot);
    body.delete();
    slot.delete();
    body = afterSlot;
  }

  // Stacking lip at top
  const stackLip = buildStackingLip(wasm, totalHeight);
  const afterStackLip = body.add(stackLip);
  body.delete();
  stackLip.delete();
  body = afterStackLip;

  return body;
}

/**
 * Convert a Manifold's mesh to our MeshData format.
 * Uses per-element accessors (position/verts) to avoid WASM heap view issues.
 */
export function manifoldToMeshData(manifold: Manifold): MeshData {
  const mesh = manifold.getMesh();
  const numTri = mesh.numTri;
  const numVert = mesh.numVert;

  const vertices = new Float32Array(numVert * 3);
  const indices = new Uint32Array(numTri * 3);

  // Use per-element accessors — avoids "offset is out of bounds" on raw heap views
  for (let i = 0; i < numVert; i++) {
    const pos = mesh.position(i);
    vertices[i * 3] = pos[0];
    vertices[i * 3 + 1] = pos[1];
    vertices[i * 3 + 2] = pos[2];
  }

  for (let t = 0; t < numTri; t++) {
    const tri = mesh.verts(t);
    indices[t * 3] = tri[0];
    indices[t * 3 + 1] = tri[1];
    indices[t * 3 + 2] = tri[2];
  }

  // Compute smooth normals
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

  for (let i = 0; i < numVert; i++) {
    const off = i * 3;
    const len = Math.sqrt(normals[off] ** 2 + normals[off + 1] ** 2 + normals[off + 2] ** 2);
    if (len > 0) {
      normals[off] /= len;
      normals[off + 1] /= len;
      normals[off + 2] /= len;
    }
  }

  return { vertices, normals, indices };
}
