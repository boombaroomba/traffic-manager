// ── Core Data Model ──

export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

// ── Buildings ──

export type BuildingType = 'apartments' | 'house' | 'office' | 'grocery' | 'gas';
export type BuildingRole = 'origin' | 'destination' | 'both';

export interface Building {
  id: string;
  type: BuildingType;
  position: Point;       // grid cell top-left
  size: { w: number; h: number };
  role: BuildingRole;
  spawnRate?: number;     // cars per second (if origin)
  demandTargets?: string[]; // building IDs this can send to
}

// ── Roads ──

export type Grade = -1 | 0 | 1; // tunnel / ground / bridge

export type LaneConfig = 'two_lane' | 'lane_parking' | 'lane_bike' | 'arterial';

export interface RoadType {
  id: string;
  name: string;
  laneConfig: LaneConfig;
  lanesPerDirection: number;
  speed: number;             // cells per second
  intersectionCapacityMultiplier: number;
  allowedGrades: Grade[];
  unlockLevel: number;
}

export interface Road {
  id: string;
  roadTypeId: string;
  cells: Point[];            // grid cells the road occupies
  grade: Grade;
}

// ── Graph (simulation) ──

export interface GraphNode {
  id: string;
  position: Point;
  grade: Grade;
}

export interface GraphEdge {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  roadId: string;
  length: number;
  speed: number;
  laneCount: number;
  grade: Grade;
}

// ── Intersections ──

export type IntersectionControlType = 'none' | 'stop' | 'signal' | 'roundabout';

export type TurnDirection = 'left' | 'straight' | 'right';

export interface TurnPermission {
  fromEdgeId: string;
  allowed: TurnDirection[];
}

export interface SignalTiming {
  phase1Duration: number;    // seconds for N/S green
  phase2Duration: number;    // seconds for E/W green
  yellowDuration: number;
}

export interface Intersection {
  nodeId: string;
  controlType: IntersectionControlType;
  signalTiming: SignalTiming;
  turnPermissions: TurnPermission[];
  approachEdges: string[];   // edge IDs coming into this node
}

// ── Cars ──

export interface Car {
  id: string;
  originId: string;
  destinationId: string;
  route: string[];           // ordered edge IDs
  currentEdgeIndex: number;
  progress: number;          // 0..1 along current edge
  spawnTime: number;
  arrivalTime?: number;
  speed: number;             // current speed
  waiting: boolean;
  queuePosition: number;
}

// ── Obstacles ──

export interface Obstacle {
  id: string;
  type: 'river' | 'mountain' | 'placeholder';
  rect: Rect;
}

// ── Level Config ──

export interface DemandRule {
  fromType: BuildingType;
  toType: BuildingType;
  weight: number;
}

export interface LevelTarget {
  type: 'deliver_count' | 'avg_delay_under';
  value: number;
  timeLimit?: number;         // seconds
}

export type ToolType = 'road' | 'intersection' | 'turn_restriction' | 'demolish' | 'bridge' | 'tunnel';
export type CatalogItemId = string; // road type IDs

export interface LevelConfig {
  id: number;
  name: string;
  description: string;
  gridSize: number;
  buildings: Building[];
  obstacles: Obstacle[];
  demandRules: DemandRule[];
  spawnRateMultiplier: number;
  unlockedTools: ToolType[];
  unlockedCatalogItems: CatalogItemId[];
  targets: LevelTarget[];
}

// ── Game State ──

export type ActiveTool = 'select' | 'road' | 'intersection' | 'turn_restriction' | 'demolish' | 'bridge' | 'tunnel';

export interface GameMetrics {
  throughput: number;          // completed trips
  averageDelay: number;        // seconds
  maxQueueLength: number;
  totalCarsSpawned: number;
  elapsedTime: number;
}

export interface GameState {
  level: LevelConfig;
  roads: Road[];
  intersections: Intersection[];
  cars: Car[];
  graph: { nodes: GraphNode[]; edges: GraphEdge[] };
  metrics: GameMetrics;
  activeTool: ActiveTool;
  selectedRoadTypeId: string;
  selectedRoadId: string | null;
  selectedIntersectionId: string | null;
  simulationSpeed: number;
  isRunning: boolean;
  levelComplete: boolean;
  roadDragCells: Point[];     // current in-progress drag cells
  isDragging: boolean;
  gradeMode: Grade;
}
