declare module 'svg-path-to-polygons' {
  interface Options {
    tolerance?: number;
    decimals?: number;
  }
  type Polygon = number[][] & { closed?: boolean };
  export function pathDataToPolys(pathData: string, opts?: Options): Polygon[];
}
