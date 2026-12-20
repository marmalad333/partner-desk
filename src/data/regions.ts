import type { Region } from "./types.ts"

/**
 * Which regions border each other, for finding nearby hosts. Regions are the prototype's own
 * numbering of Michigan areas (see CITIES in partners.ts); Region 1 (Upper Peninsula) connects
 * to 2 and 3 across the straits.
 */
export const REGION_NEIGHBORS: Record<Region, Region[]> = {
  1: [2, 3],
  2: [1, 3, 4, 5],
  3: [1, 2, 5],
  4: [2, 5, 7, 8],
  5: [2, 3, 4, 6, 7],
  6: [5, 7, 9, 10],
  7: [4, 5, 6, 8, 9],
  8: [4, 7, 9],
  9: [6, 7, 8, 10],
  10: [6, 9],
}
