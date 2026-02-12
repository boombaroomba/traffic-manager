import { LevelConfig } from '../../types';

export const level6: LevelConfig = {
  id: 6,
  name: 'Underground',
  description: 'A mountain range blocks direct routes. Dig tunnels to create shortcuts through the rock.',
  gridSize: 40,

  buildings: [
    // Houses -- west side of the mountain
    {
      id: 'house-1',
      type: 'house',
      position: { x: 2, y: 5 },
      size: { w: 2, h: 2 },
      role: 'origin',
      spawnRate: 0.6,
      demandTargets: ['office-1', 'office-2', 'office-3', 'grocery-1', 'gas-1'],
    },
    {
      id: 'house-2',
      type: 'house',
      position: { x: 2, y: 14 },
      size: { w: 2, h: 2 },
      role: 'origin',
      spawnRate: 0.6,
      demandTargets: ['office-1', 'office-2', 'office-3', 'grocery-1', 'gas-1'],
    },
    {
      id: 'house-3',
      type: 'house',
      position: { x: 2, y: 23 },
      size: { w: 2, h: 2 },
      role: 'origin',
      spawnRate: 0.5,
      demandTargets: ['office-1', 'office-2', 'office-3', 'grocery-1', 'gas-1'],
    },
    {
      id: 'house-4',
      type: 'house',
      position: { x: 2, y: 32 },
      size: { w: 2, h: 2 },
      role: 'origin',
      spawnRate: 0.5,
      demandTargets: ['office-1', 'office-2', 'office-3', 'grocery-1', 'gas-1'],
    },
    {
      id: 'house-5',
      type: 'house',
      position: { x: 10, y: 5 },
      size: { w: 2, h: 2 },
      role: 'origin',
      spawnRate: 0.5,
      demandTargets: ['office-1', 'office-2', 'office-3', 'grocery-1', 'gas-1'],
    },

    // Offices -- east side of the mountain
    {
      id: 'office-1',
      type: 'office',
      position: { x: 30, y: 8 },
      size: { w: 3, h: 2 },
      role: 'destination',
    },
    {
      id: 'office-2',
      type: 'office',
      position: { x: 30, y: 18 },
      size: { w: 3, h: 2 },
      role: 'destination',
    },
    {
      id: 'office-3',
      type: 'office',
      position: { x: 30, y: 28 },
      size: { w: 3, h: 2 },
      role: 'destination',
    },

    // Grocery -- east side
    {
      id: 'grocery-1',
      type: 'grocery',
      position: { x: 35, y: 14 },
      size: { w: 2, h: 3 },
      role: 'destination',
    },

    // Gas -- east side
    {
      id: 'gas-1',
      type: 'gas',
      position: { x: 35, y: 33 },
      size: { w: 2, h: 2 },
      role: 'destination',
    },
  ],

  obstacles: [
    {
      id: 'mountain-1',
      type: 'mountain',
      rect: { x: 17, y: 0, w: 6, h: 40 },
    },
  ],

  demandRules: [
    { fromType: 'house', toType: 'office', weight: 1.0 },
    { fromType: 'house', toType: 'grocery', weight: 0.4 },
    { fromType: 'house', toType: 'gas', weight: 0.2 },
  ],

  spawnRateMultiplier: 0.8,

  unlockedTools: ['road', 'intersection', 'turn_restriction', 'demolish', 'bridge', 'tunnel'],

  unlockedCatalogItems: ['two_lane', 'lane_parking', 'lane_bike', 'arterial'],

  targets: [
    { type: 'deliver_count', value: 80, timeLimit: 240 },
  ],
};
