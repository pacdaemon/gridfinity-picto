export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface PaletteEntry {
  color: RgbColor;
  count: number;
  isBackground: boolean;
}

export interface QuantizeResult {
  palette: PaletteEntry[];
  indices: Uint8Array;
  width: number;
  height: number;
}

export interface FilamentMapping {
  paletteIndex: number;
  originalColor: RgbColor;
  filamentColor: string;
  filamentName: string;
  skip: boolean;
}

export interface TracedLayer {
  paletteIndex: number;
  svgPaths: string[];
}

export interface PolygonLayer {
  paletteIndex: number;
  /** Polygons grouped by source SVG <path> element. Each group's contours
   *  share an EvenOdd fill relationship (outer boundary + holes). */
  pathGroups: number[][][][];
}

export interface MeshData {
  vertices: Float32Array;
  normals: Float32Array;
  indices: Uint32Array;
}

export interface ColoredMesh {
  mesh: MeshData;
  color: string;
  name: string;
}

export interface AssembledModel {
  baseMesh: ColoredMesh;
  embossMeshes: ColoredMesh[];
}

export interface BlockConfig {
  pictogramMode: 'emboss' | 'slot';
  heightUnits: number;
  magnets: boolean;
  embossHeight: number;
  labelText: string;
  labelPosition: 'above' | 'below';
  labelColor: string;
}
