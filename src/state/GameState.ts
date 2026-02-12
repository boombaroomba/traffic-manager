import {
  GameState, LevelConfig, Road, Point, Grade,
  ActiveTool, IntersectionControlType, TurnDirection,
  SignalTiming,
} from '../types';
import { rebuildGraph, resetCarIdCounter } from '../engine/SimulationEngine';

export function createInitialState(level: LevelConfig): GameState {
  resetCarIdCounter();
  const state: GameState = {
    level,
    roads: [],
    intersections: [],
    cars: [],
    graph: { nodes: [], edges: [] },
    metrics: {
      throughput: 0,
      averageDelay: 0,
      maxQueueLength: 0,
      totalCarsSpawned: 0,
      elapsedTime: 0,
    },
    activeTool: 'select',
    selectedRoadTypeId: level.unlockedCatalogItems[0] || 'two_lane',
    selectedRoadId: null,
    selectedIntersectionId: null,
    simulationSpeed: 1,
    isRunning: false,
    levelComplete: false,
    roadDragCells: [],
    isDragging: false,
    gradeMode: 0,
  };
  return state;
}

let roadIdCounter = 0;

export function addRoad(
  state: GameState,
  cells: Point[],
  roadTypeId: string,
  grade: Grade
): GameState {
  if (cells.length < 2) return state;

  // Check that road cells don't overlap buildings
  for (const c of cells) {
    for (const b of state.level.buildings) {
      if (
        c.x >= b.position.x && c.x < b.position.x + b.size.w &&
        c.y >= b.position.y && c.y < b.position.y + b.size.h
      ) {
        return state; // blocked by building
      }
    }
  }

  // Check obstacles for ground-level roads
  if (grade === 0) {
    for (const c of cells) {
      for (const obs of state.level.obstacles) {
        if (
          c.x >= obs.rect.x && c.x < obs.rect.x + obs.rect.w &&
          c.y >= obs.rect.y && c.y < obs.rect.y + obs.rect.h
        ) {
          return state; // blocked by obstacle
        }
      }
    }
  }

  const road: Road = {
    id: `road_${roadIdCounter++}`,
    roadTypeId,
    cells,
    grade,
  };

  const newState = {
    ...state,
    roads: [...state.roads, road],
    roadDragCells: [],
    isDragging: false,
  };

  return rebuildGraph(newState);
}

export function deleteRoad(state: GameState, roadId: string): GameState {
  const newState = {
    ...state,
    roads: state.roads.filter(r => r.id !== roadId),
    selectedRoadId: state.selectedRoadId === roadId ? null : state.selectedRoadId,
  };
  return rebuildGraph(newState);
}

export function changeRoadType(
  state: GameState,
  roadId: string,
  newTypeId: string
): GameState {
  const roads = state.roads.map(r => {
    if (r.id === roadId) {
      return { ...r, roadTypeId: newTypeId };
    }
    return r;
  });
  return rebuildGraph({ ...state, roads });
}

export function setIntersectionControl(
  state: GameState,
  nodeId: string,
  controlType: IntersectionControlType
): GameState {
  const intersections = state.intersections.map(inter => {
    if (inter.nodeId === nodeId) {
      return { ...inter, controlType };
    }
    return inter;
  });
  return { ...state, intersections };
}

export function setIntersectionTiming(
  state: GameState,
  nodeId: string,
  timing: SignalTiming
): GameState {
  const intersections = state.intersections.map(inter => {
    if (inter.nodeId === nodeId) {
      return { ...inter, signalTiming: timing };
    }
    return inter;
  });
  return { ...state, intersections };
}

export function setTurnPermission(
  state: GameState,
  nodeId: string,
  fromEdgeId: string,
  allowed: TurnDirection[]
): GameState {
  const intersections = state.intersections.map(inter => {
    if (inter.nodeId === nodeId) {
      const turnPermissions = inter.turnPermissions.map(tp => {
        if (tp.fromEdgeId === fromEdgeId) {
          return { ...tp, allowed };
        }
        return tp;
      });
      return { ...inter, turnPermissions };
    }
    return inter;
  });
  return { ...state, intersections };
}
