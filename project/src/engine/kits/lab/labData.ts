// Pure data for the lab/hospital kit: checker solids matching the geometry in lab.tsx.
// Box = [x0, x1, y0, y1, z0, z1, name]. The room is an open-front stage: back wall at z~4,
// actors play at z~7.4-7.6, the foreground lab bench (with the hero beaker) is at z~8.35,
// the camera stays south of the bench looking north (-z).
type Box = [number, number, number, number, number, number, string];
export const labSolids = (): Box[] => [
  [-7, 7, 0, 4.8, 3.8, 4.05, 'lab back wall'],
  [-5.35, -5.05, 0, 4.8, 3.9, 7.2, 'lab side wall L'],
  [5.05, 5.35, 0, 4.8, 3.9, 7.2, 'lab side wall R'],
  [-4.4, -1.0, 1.5, 3.2, 4.05, 4.45, 'medicine cabinets'],
  [2.7, 4.4, 1.5, 3.2, 4.05, 4.45, 'medicine cabinet R'],
  [-4.5, 4.5, 0, 0.95, 4.4, 5.15, 'lab back bench'],
  [-3.2, 3.2, 0, 0.8, 8.05, 8.65, 'lab bench'],
  [3.9, 4.85, 0, 0.85, 4.85, 6.75, 'hospital bed'],
  [-4.45, -2.9, 0, 0.6, 6.2, 7.25, 'pig pen'],
];
