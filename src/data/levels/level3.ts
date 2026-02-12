import { LevelConfig } from '../../types';

export const level3: LevelConfig = {
  id: 3,
  name: 'Signal Control',
  description: 'Traffic flows from all directions. Keep average delays low with smart intersection placement.',
  gridSize: 40,

  buildings: [
    {
      id: 'house-1',
      type: 'house',
      position: { x: 3, y: 3 },
      size: { w: 2, h: 2 },
      role: 'origin',
      spawnRate: 0.5,
      demandTargets: ['office-1', 'office-2', 'gas-1'],
    },
    {
      id: 'house-2',
      type: 'house',
      position: { x: 3, y: 33 },
      size: { w: 2, h: 2 },
      role: 'origin',
      spawnRate: 0.5,
      demandTargets: ['office-1', 'office-2', 'gas-1'],
    },
    {
      id: 'house-3',
      type: 'house',
      position: { x: 33, y: 3 },
      size: { w: 2, h: 2 },
      role: 'origin',
      spawnRate: 0.5,
      demandTargets: ['office-1', 'office-2', 'gas-1'],
    },
    {
      id: 'house-4',
      type: 'house',
      position: { x: 33, y: 33 },
      size: { w: 2, h: 2 },
      role: 'origin',
      spawnRate: 0.4,
      demandTargets: ['office-1', 'office-2'],
    },
    {
      id: 'office-1',
      type: 'office',
      position: { x: 17, y: 15 },
      size: { w: 3, h: 2 },
      role: 'destination',
    },
    {
      id: 'office-2',
      type: 'office',
      position: { x: 17, y: 22 },
      size: { w: 3, h: 2 },
      role: 'destination',
    },
    {
      id: 'gas-1',
      type: 'gas',
      position: { x: 35, y: 35 },
      size: { w: 2, h: 2 },
      role: 'destination',
    },
  ],

  obstacles: [],

  demandRules: [
    { fromType: 'house', toType: 'office', weight: 1.0 },
    { fromType: 'house', toType: 'gas', weight: 0.2 },
  ],

  spawnRateMultiplier: 0.6,

  unlockedTools: ['road', 'intersection', 'turn_restriction', 'demolish'],

  unlockedCatalogItems: ['two_lane', 'lane_parking', 'lane_bike', 'arterial'],

  targets: [
    { type: 'avg_delay_under', value: 30, timeLimit: 180 },
  ],
};
