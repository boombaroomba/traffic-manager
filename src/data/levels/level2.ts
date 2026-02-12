import { LevelConfig } from '../../types';

export const level2: LevelConfig = {
  id: 2,
  name: 'Growing City',
  description: 'The city is expanding. Use arterial roads and turn restrictions to manage heavier traffic.',
  gridSize: 40,

  buildings: [
    {
      id: 'house-1',
      type: 'house',
      position: { x: 2, y: 8 },
      size: { w: 2, h: 2 },
      role: 'origin',
      spawnRate: 0.5,
      demandTargets: ['office-1', 'office-2', 'grocery-1'],
    },
    {
      id: 'house-2',
      type: 'house',
      position: { x: 2, y: 18 },
      size: { w: 2, h: 2 },
      role: 'origin',
      spawnRate: 0.5,
      demandTargets: ['office-1', 'office-2', 'grocery-1'],
    },
    {
      id: 'house-3',
      type: 'house',
      position: { x: 2, y: 28 },
      size: { w: 2, h: 2 },
      role: 'origin',
      spawnRate: 0.5,
      demandTargets: ['office-1', 'office-2', 'grocery-1'],
    },
    {
      id: 'office-1',
      type: 'office',
      position: { x: 33, y: 12 },
      size: { w: 3, h: 2 },
      role: 'destination',
    },
    {
      id: 'office-2',
      type: 'office',
      position: { x: 33, y: 25 },
      size: { w: 3, h: 2 },
      role: 'destination',
    },
    {
      id: 'grocery-1',
      type: 'grocery',
      position: { x: 20, y: 5 },
      size: { w: 2, h: 3 },
      role: 'destination',
    },
  ],

  obstacles: [],

  demandRules: [
    { fromType: 'house', toType: 'office', weight: 1.0 },
    { fromType: 'house', toType: 'grocery', weight: 0.3 },
  ],

  spawnRateMultiplier: 0.5,

  unlockedTools: ['road', 'intersection', 'turn_restriction', 'demolish'],

  unlockedCatalogItems: ['two_lane', 'lane_parking', 'lane_bike'],

  targets: [
    { type: 'deliver_count', value: 40, timeLimit: 150 },
  ],
};
