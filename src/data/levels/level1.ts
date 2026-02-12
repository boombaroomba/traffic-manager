import { LevelConfig } from '../../types';

export const level1: LevelConfig = {
  id: 1,
  name: 'First Routes',
  description: 'Connect homes to offices with simple roads. Learn the basics of road building.',
  gridSize: 40,

  buildings: [
    {
      id: 'house-1',
      type: 'house',
      position: { x: 3, y: 15 },
      size: { w: 2, h: 2 },
      role: 'origin',
      spawnRate: 0.5,
      demandTargets: ['office-1', 'office-2'],
    },
    {
      id: 'house-2',
      type: 'house',
      position: { x: 3, y: 22 },
      size: { w: 2, h: 2 },
      role: 'origin',
      spawnRate: 0.5,
      demandTargets: ['office-1', 'office-2'],
    },
    {
      id: 'office-1',
      type: 'office',
      position: { x: 33, y: 15 },
      size: { w: 3, h: 2 },
      role: 'destination',
    },
    {
      id: 'office-2',
      type: 'office',
      position: { x: 33, y: 22 },
      size: { w: 3, h: 2 },
      role: 'destination',
    },
  ],

  obstacles: [],

  demandRules: [
    { fromType: 'house', toType: 'office', weight: 1.0 },
  ],

  spawnRateMultiplier: 0.3,

  unlockedTools: ['road', 'demolish'],

  unlockedCatalogItems: ['two_lane', 'lane_parking', 'lane_bike'],

  targets: [
    { type: 'deliver_count', value: 20, timeLimit: 120 },
  ],
};
