import { LevelConfig } from '../../types';

export const level4: LevelConfig = {
  id: 4,
  name: 'Rush Hour',
  description: 'Dense urban sprawl with heavy commuter demand. Build an efficient network to handle rush hour.',
  gridSize: 40,

  buildings: [
    // Houses -- left and top edges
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
      position: { x: 2, y: 12 },
      size: { w: 2, h: 2 },
      role: 'origin',
      spawnRate: 0.6,
      demandTargets: ['office-1', 'office-2', 'office-3', 'grocery-1', 'gas-1'],
    },
    {
      id: 'house-3',
      type: 'house',
      position: { x: 2, y: 21 },
      size: { w: 2, h: 2 },
      role: 'origin',
      spawnRate: 0.6,
      demandTargets: ['office-1', 'office-2', 'office-3', 'grocery-1', 'gas-1'],
    },
    {
      id: 'house-4',
      type: 'house',
      position: { x: 2, y: 30 },
      size: { w: 2, h: 2 },
      role: 'origin',
      spawnRate: 0.5,
      demandTargets: ['office-1', 'office-2', 'office-3', 'grocery-1', 'gas-1'],
    },
    {
      id: 'house-5',
      type: 'house',
      position: { x: 12, y: 2 },
      size: { w: 2, h: 2 },
      role: 'origin',
      spawnRate: 0.5,
      demandTargets: ['office-1', 'office-2', 'office-3', 'grocery-1', 'gas-1'],
    },

    // Offices -- right and center
    {
      id: 'office-1',
      type: 'office',
      position: { x: 34, y: 10 },
      size: { w: 3, h: 2 },
      role: 'destination',
    },
    {
      id: 'office-2',
      type: 'office',
      position: { x: 34, y: 20 },
      size: { w: 3, h: 2 },
      role: 'destination',
    },
    {
      id: 'office-3',
      type: 'office',
      position: { x: 22, y: 15 },
      size: { w: 3, h: 2 },
      role: 'destination',
    },

    // Grocery -- south center
    {
      id: 'grocery-1',
      type: 'grocery',
      position: { x: 20, y: 32 },
      size: { w: 2, h: 3 },
      role: 'destination',
    },

    // Gas -- northeast
    {
      id: 'gas-1',
      type: 'gas',
      position: { x: 35, y: 3 },
      size: { w: 2, h: 2 },
      role: 'destination',
    },
  ],

  obstacles: [],

  demandRules: [
    { fromType: 'house', toType: 'office', weight: 1.0 },
    { fromType: 'house', toType: 'grocery', weight: 0.4 },
    { fromType: 'house', toType: 'gas', weight: 0.2 },
  ],

  spawnRateMultiplier: 0.8,

  unlockedTools: ['road', 'intersection', 'turn_restriction', 'demolish'],

  unlockedCatalogItems: ['two_lane', 'lane_parking', 'lane_bike', 'arterial'],

  targets: [
    { type: 'deliver_count', value: 80, timeLimit: 180 },
  ],
};
