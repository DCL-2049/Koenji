// World-space visibility volumes. Rows are indexed by x, -z and finally
// height, so adjacent horizontal slices can be packed as a single image.
// Supersample the geometry, then trace at the coarser shading resolution.
export const zones = [
  { name: 'halls', origin: [-30, -11, -9.25], size: [416, 640, 80], step: 8, fine: 3, columns: 10 },
  { name: 'platforms', origin: [-20.875, -82, -0.75], size: [160, 1560, 36], step: 6, fine: 3, columns: 18 },
]
