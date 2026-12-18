// Pure data for the farmyard kit: checker solids matching the geometry in farm.tsx.
// WORLD coordinates (the kit renders inside a group at x=+14). Box = [x0,x1,y0,y1,z0,z1,name].
// The yard is disjoint in x from the main stage (x<7.4), so these solids never interact
// with lab/home/hall staging, and theirs never interact with the pig beat's staging.
type Box = [number, number, number, number, number, number, string];
export const farmSolids = (): Box[] => [
  [10.6, 13.0, 0, 0.6, 6.2, 7.25, 'farm pen'],
  [18.0, 21.1, 0, 2.6, 4.05, 6.35, 'barn'],
  [11.75, 19.25, 0, 0.6, 4.5, 5.1, 'hay rack'],
  [8, 24, 0, 0.6, 4.1, 4.2, 'farm fence'],
];
