import type { RoadType, Grade } from '../types';

// ── Road Type Definitions ──

const two_lane: RoadType = {
  id: 'two_lane',
  name: 'Two-Lane Road',
  laneConfig: 'two_lane',
  lanesPerDirection: 1,
  speed: 2,
  intersectionCapacityMultiplier: 1.0,
  allowedGrades: [-1, 0, 1] as Grade[],
  unlockLevel: 1,
};

const lane_parking: RoadType = {
  id: 'lane_parking',
  name: 'Lane + Parking',
  laneConfig: 'lane_parking',
  lanesPerDirection: 1,
  speed: 1.5,
  intersectionCapacityMultiplier: 1.0,
  allowedGrades: [-1, 0, 1] as Grade[],
  unlockLevel: 1,
};

const lane_bike: RoadType = {
  id: 'lane_bike',
  name: 'Lane + Bike Lane',
  laneConfig: 'lane_bike',
  lanesPerDirection: 1,
  speed: 2,
  intersectionCapacityMultiplier: 1.0,
  allowedGrades: [-1, 0, 1] as Grade[],
  unlockLevel: 1,
};

const arterial: RoadType = {
  id: 'arterial',
  name: 'Arterial',
  laneConfig: 'arterial',
  lanesPerDirection: 2,
  speed: 3,
  intersectionCapacityMultiplier: 1.5,
  allowedGrades: [0, 1] as Grade[],
  unlockLevel: 3,
};

// ── Catalog ──

export const ROAD_CATALOG: Record<string, RoadType> = {
  two_lane,
  lane_parking,
  lane_bike,
  arterial,
};

/** Returns the RoadType for the given id, falling back to `two_lane` if not found. */
export function getRoadType(id: string): RoadType {
  return ROAD_CATALOG[id] ?? ROAD_CATALOG.two_lane;
}

/**
 * Returns every RoadType whose id appears in `unlockedItems`,
 * sorted by unlockLevel ascending.
 */
export function getAvailableRoadTypes(unlockedItems: string[]): RoadType[] {
  const unlocked = new Set(unlockedItems);
  return Object.values(ROAD_CATALOG)
    .filter((rt) => unlocked.has(rt.id))
    .sort((a, b) => a.unlockLevel - b.unlockLevel);
}
