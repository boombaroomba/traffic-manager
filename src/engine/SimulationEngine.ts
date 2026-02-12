import {
  GameState, Car, Building, GraphEdge, GraphNode,
  DemandRule, LevelConfig, GameMetrics, Point,
} from '../types';
import { buildGraph, findBuildingAccessNode, BuiltGraph } from './GraphBuilder';
import { findPath } from './PathFinder';
import { canCarProceed } from './IntersectionController';

let carIdCounter = 0;

export function resetCarIdCounter(): void {
  carIdCounter = 0;
}

function pickDestination(
  origin: Building,
  buildings: Building[],
  demandRules: DemandRule[]
): Building | null {
  const applicableRules = demandRules.filter(r => r.fromType === origin.type);
  if (applicableRules.length === 0) return null;

  // Weighted random pick
  const totalWeight = applicableRules.reduce((s, r) => s + r.weight, 0);
  let rand = Math.random() * totalWeight;

  for (const rule of applicableRules) {
    rand -= rule.weight;
    if (rand <= 0) {
      const candidates = buildings.filter(
        b => b.type === rule.toType &&
          (b.role === 'destination' || b.role === 'both') &&
          b.id !== origin.id
      );
      if (candidates.length === 0) continue;
      return candidates[Math.floor(Math.random() * candidates.length)];
    }
  }
  return null;
}

export function rebuildGraph(state: GameState): GameState {
  const built: BuiltGraph = buildGraph(state.roads, state.intersections);
  return {
    ...state,
    graph: { nodes: built.nodes, edges: built.edges },
    intersections: built.intersections,
  };
}

function spawnCars(state: GameState, dt: number): Car[] {
  const newCars: Car[] = [];
  const origins = state.level.buildings.filter(
    b => b.role === 'origin' || b.role === 'both'
  );

  const nodeMap = new Map<string, GraphNode>();
  for (const n of state.graph.nodes) nodeMap.set(n.id, n);

  for (const origin of origins) {
    const rate = (origin.spawnRate || 0.2) * state.level.spawnRateMultiplier;
    if (Math.random() > rate * dt) continue;

    const destination = pickDestination(
      origin, state.level.buildings, state.level.demandRules
    );
    if (!destination) continue;

    const originNode = findBuildingAccessNode(origin, state.graph.nodes);
    const destNode = findBuildingAccessNode(destination, state.graph.nodes);
    if (!originNode || !destNode) continue;

    const pathResult = findPath(
      originNode.id,
      destNode.id,
      state.graph.nodes,
      state.graph.edges,
      state.intersections
    );
    if (!pathResult || pathResult.path.length === 0) continue;

    const car: Car = {
      id: `car_${carIdCounter++}`,
      originId: origin.id,
      destinationId: destination.id,
      route: pathResult.path,
      currentEdgeIndex: 0,
      progress: 0,
      spawnTime: state.metrics.elapsedTime,
      speed: 0,
      waiting: false,
      queuePosition: 0,
    };
    newCars.push(car);
  }

  return newCars;
}

function updateCarPositions(state: GameState, dt: number): Car[] {
  const edgeMap = new Map<string, GraphEdge>();
  for (const e of state.graph.edges) edgeMap.set(e.id, e);

  const nodeMap = new Map<string, GraphNode>();
  for (const n of state.graph.nodes) nodeMap.set(n.id, n);

  const interMap = new Map<string, typeof state.intersections[0]>();
  for (const i of state.intersections) interMap.set(i.nodeId, i);

  // Group cars by current edge for queue management
  const carsOnEdge = new Map<string, Car[]>();
  for (const car of state.cars) {
    if (car.currentEdgeIndex >= car.route.length) continue;
    const edgeId = car.route[car.currentEdgeIndex];
    if (!carsOnEdge.has(edgeId)) carsOnEdge.set(edgeId, []);
    carsOnEdge.get(edgeId)!.push(car);
  }

  // Sort cars on each edge by progress (furthest first)
  for (const [, cars] of carsOnEdge) {
    cars.sort((a, b) => b.progress - a.progress);
    cars.forEach((car, idx) => { car.queuePosition = idx; });
  }

  return state.cars.map(car => {
    if (car.arrivalTime != null) return car; // already arrived
    if (car.currentEdgeIndex >= car.route.length) {
      return { ...car, arrivalTime: state.metrics.elapsedTime };
    }

    const edgeId = car.route[car.currentEdgeIndex];
    const edge = edgeMap.get(edgeId);
    if (!edge) return { ...car, arrivalTime: state.metrics.elapsedTime };

    // Check if at intersection and needs to wait
    if (car.progress >= 0.95) {
      const intersection = interMap.get(edge.toNodeId);
      if (intersection && intersection.controlType !== 'none') {
        const canGo = canCarProceed(
          car, intersection, state.graph.edges, nodeMap,
          state.cars, state.metrics.elapsedTime
        );
        if (!canGo) {
          return { ...car, waiting: true, speed: 0 };
        }
      }
    }

    // Check spacing with car ahead
    const edgeCars = carsOnEdge.get(edgeId) || [];
    const myIdx = edgeCars.indexOf(car);
    if (myIdx > 0) {
      const carAhead = edgeCars[myIdx - 1];
      const minSpacing = 0.08; // minimum gap as fraction of edge
      if (carAhead.progress - car.progress < minSpacing) {
        return { ...car, waiting: true, speed: 0 };
      }
    }

    // Move the car
    const travelSpeed = edge.speed;
    const progressPerSec = edge.length > 0 ? travelSpeed / edge.length : 1;
    const newProgress = car.progress + progressPerSec * dt;

    if (newProgress >= 1.0) {
      // Move to next edge
      const nextEdgeIndex = car.currentEdgeIndex + 1;
      if (nextEdgeIndex >= car.route.length) {
        return {
          ...car,
          currentEdgeIndex: nextEdgeIndex,
          progress: 1,
          arrivalTime: state.metrics.elapsedTime,
          waiting: false,
          speed: travelSpeed,
        };
      }
      return {
        ...car,
        currentEdgeIndex: nextEdgeIndex,
        progress: 0,
        waiting: false,
        speed: travelSpeed,
      };
    }

    return {
      ...car,
      progress: newProgress,
      waiting: false,
      speed: travelSpeed,
    };
  });
}

function computeMetrics(state: GameState, dt: number): GameMetrics {
  const arrived = state.cars.filter(c => c.arrivalTime != null);
  const throughput = arrived.length;

  const delays = arrived
    .filter(c => c.arrivalTime != null)
    .map(c => c.arrivalTime! - c.spawnTime);
  const averageDelay = delays.length > 0
    ? delays.reduce((s, d) => s + d, 0) / delays.length
    : 0;

  const waitingCars = state.cars.filter(c => c.waiting);
  // Group by edge to find max queue
  const queues = new Map<string, number>();
  for (const car of waitingCars) {
    if (car.currentEdgeIndex < car.route.length) {
      const edgeId = car.route[car.currentEdgeIndex];
      queues.set(edgeId, (queues.get(edgeId) || 0) + 1);
    }
  }
  const maxQueueLength = queues.size > 0
    ? Math.max(...queues.values())
    : 0;

  return {
    throughput,
    averageDelay,
    maxQueueLength,
    totalCarsSpawned: state.cars.length,
    elapsedTime: state.metrics.elapsedTime + dt,
  };
}

function checkLevelComplete(state: GameState): boolean {
  for (const target of state.level.targets) {
    switch (target.type) {
      case 'deliver_count':
        if (state.metrics.throughput >= target.value) return true;
        if (target.timeLimit && state.metrics.elapsedTime > target.timeLimit) return false;
        break;
      case 'avg_delay_under':
        if (target.timeLimit && state.metrics.elapsedTime >= target.timeLimit) {
          return state.metrics.averageDelay <= target.value && state.metrics.throughput > 0;
        }
        break;
    }
  }
  return false;
}

export function simulationStep(state: GameState, dt: number): GameState {
  if (!state.isRunning) return state;

  // Spawn new cars
  const newCars = spawnCars(state, dt);
  const allCars = [...state.cars, ...newCars];

  // Update state with new cars for position update
  const stateWithCars = { ...state, cars: allCars };

  // Move cars
  const updatedCars = updateCarPositions(stateWithCars, dt);

  // Remove cars that arrived more than 3 seconds ago (cleanup)
  const activeCars = updatedCars.filter(
    c => c.arrivalTime == null || state.metrics.elapsedTime - c.arrivalTime < 3
  );

  const metrics = computeMetrics(
    { ...state, cars: updatedCars },
    dt
  );

  const levelComplete = checkLevelComplete({ ...state, metrics });

  return {
    ...state,
    cars: activeCars,
    metrics,
    levelComplete,
  };
}

export function getCarWorldPosition(
  car: Car,
  edges: GraphEdge[],
  nodes: GraphNode[]
): Point | null {
  if (car.currentEdgeIndex >= car.route.length) return null;

  const edgeId = car.route[car.currentEdgeIndex];
  const edge = edges.find(e => e.id === edgeId);
  if (!edge) return null;

  const fromNode = nodes.find(n => n.id === edge.fromNodeId);
  const toNode = nodes.find(n => n.id === edge.toNodeId);
  if (!fromNode || !toNode) return null;

  return {
    x: fromNode.position.x + (toNode.position.x - fromNode.position.x) * car.progress,
    y: fromNode.position.y + (toNode.position.y - fromNode.position.y) * car.progress,
  };
}
