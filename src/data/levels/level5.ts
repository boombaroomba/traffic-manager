import { LevelConfig } from '../../types';

export const level5: LevelConfig = {
  id: 5,
  name: 'Bridges',
  description: 'A river splits the city in two. Build bridges to reconnect neighborhoods with workplaces.',
  gridSize: 40,

  buildings: [
    // Houses -- north side (above the river at y:18-20)
    {
      id: 'house-1',
      type: 'house',
      position: { x: 2, y: 3 },
      size: { w: 2, h: 2 },
      role: 'origin',
      spawnRate: 0.6,
      demandTargets: ['office-1', 'office-2', 'office-3', 'grocery-1', 'gas-1'],
    },
    {
      id: 'house-2',
      type: 'house',
      position: { x: 2, y: 10 },
      size: { w: 2, h: 2 },
      role: 'origin',
      spawnRate: 0.6,
      demandTargets: ['office-1', 'office-2', 'office-3', 'grocery-1', 'gas-1'],
    },
    {
      id: 'house-3',
      type: 'house',
      position: { x: 12, y: 3 },
      size: { w: 2, h: 2 },
      role: 'origin',
      spawnRate: 0.5,
      demandTargets: ['office-1', 'office-2', 'office-3', 'grocery-1', 'gas-1'],
    },
    {
      id: 'house-4',
      type: 'house',
      position: { x: 12, y: 10 },
      size: { w: 2, h: 2 },
      role: 'origin',
      spawnRate: 0.5,
      demandTargets: ['office-1', 'office-2', 'office-3', 'grocery-1', 'gas-1'],
    },
    {
      id: 'house-5',
      type: 'house',
      position: { x: 30, y: 5 },
      size: { w: 2, h: 2 },
      role: 'origin',
      spawnRate: 0.5,
      demandTargets: ['office-1', 'office-2', 'office-3', 'grocery-1', 'gas-1'],
    },

    // Offices -- south side (below the river)
    {
      id: 'office-1',
      type: 'office',
      position: { x: 34, y: 24 },
      size: { w: 3, h: 2 },
      role: 'destination',
    },
    {
      id: 'office-2',
      type: 'office',
      position: { x: 34, y: 32 },
      size: { w: 3, h: 2 },
      role: 'destination',
    },
    {
      id: 'office-3',
      type: 'office',
      position: { x: 20, y: 28 },
      size: { w: 3, h: 2 },
      role: 'destination',
    },

    // Grocery -- south side
    {
      id: 'grocery-1',
      type: 'grocery',
      position: { x: 8, y: 25 },
      size: { w: 2, h: 3 },
      role: 'destination',
    },

    // Gas -- south side
    {
      id: 'gas-1',
      type: 'gas',
      position: { x: 8, y: 34 },
      size: { w: 2, h: 2 },
      role: 'destination',
    },
  ],

  obstacles: [
    {
      id: 'river-1',
      type: 'river',
      rect: { x: 0, y: 18, w: 40, h: 2 },
    },
  ],

  demandRules: [
    { fromType: 'house', toType: 'office', weight: 1.0 },
    { fromType: 'house', toType: 'grocery', weight: 0.4 },
    { fromType: 'house', toType: 'gas', weight: 0.2 },
  ],

  spawnRateMultiplier: 0.7,

  unlockedTools: ['road', 'intersection', 'turn_restriction', 'demolish', 'bridge'],

  unlockedCatalogItems: ['two_lane', 'lane_parking', 'lane_bike', 'arterial'],

  targets: [
    { type: 'deliver_count', value: 60, timeLimit: 200 },
  ],
};
