import { Intersection, Car, GraphEdge, GraphNode } from '../types';

interface QueueInfo {
  edgeId: string;
  count: number;
  totalWaitTime: number;
}

function getEdgeDirection(
  edge: GraphEdge,
  nodes: Map<string, GraphNode>
): 'NS' | 'EW' {
  const from = nodes.get(edge.fromNodeId);
  const to = nodes.get(edge.toNodeId);
  if (!from || !to) return 'NS';
  const dx = Math.abs(to.position.x - from.position.x);
  const dy = Math.abs(to.position.y - from.position.y);
  return dx > dy ? 'EW' : 'NS';
}

export function canCarProceed(
  car: Car,
  intersection: Intersection,
  edges: GraphEdge[],
  nodes: Map<string, GraphNode>,
  cars: Car[],
  currentTime: number,
  dischargRate: number = 0.8 // cars per second per lane
): boolean {
  if (car.currentEdgeIndex >= car.route.length) return true;

  const currentEdge = edges.find(e => e.id === car.route[car.currentEdgeIndex]);
  if (!currentEdge) return true;

  // Check if car is at the end of its current edge
  if (car.progress < 0.95) return true; // not at intersection yet

  // Check queue position - only first car in queue can proceed
  if (car.queuePosition > 0) return false;

  switch (intersection.controlType) {
    case 'none':
      return true;

    case 'stop':
      return handleStop(intersection, currentEdge, cars, edges, currentTime);

    case 'signal':
      return handleSignal(intersection, currentEdge, edges, nodes, currentTime);

    default:
      return true;
  }
}

function handleStop(
  intersection: Intersection,
  currentEdge: GraphEdge,
  cars: Car[],
  edges: GraphEdge[],
  currentTime: number
): boolean {
  // Simple policy: serve the approach with the most waiting cars
  const queues: QueueInfo[] = [];

  for (const approachEdgeId of intersection.approachEdges) {
    const waitingCars = cars.filter(
      c => c.route[c.currentEdgeIndex] === approachEdgeId &&
        c.progress >= 0.95 &&
        c.waiting
    );
    queues.push({
      edgeId: approachEdgeId,
      count: waitingCars.length,
      totalWaitTime: waitingCars.reduce(
        (sum, c) => sum + (currentTime - c.spawnTime),
        0
      ),
    });
  }

  // Find the approach with highest priority (most cars * wait time)
  let bestEdge = '';
  let bestPriority = -1;

  for (const q of queues) {
    if (q.count === 0) continue;
    const priority = q.count + q.totalWaitTime * 0.1;
    if (priority > bestPriority) {
      bestPriority = priority;
      bestEdge = q.edgeId;
    }
  }

  return currentEdge.id === bestEdge || bestEdge === '';
}

function handleSignal(
  intersection: Intersection,
  currentEdge: GraphEdge,
  edges: GraphEdge[],
  nodes: Map<string, GraphNode>,
  currentTime: number
): boolean {
  const timing = intersection.signalTiming;
  const totalCycle = timing.phase1Duration + timing.phase2Duration + timing.yellowDuration * 2;
  const cycleTime = currentTime % totalCycle;

  const direction = getEdgeDirection(currentEdge, nodes);

  // Phase 1: N/S green
  if (cycleTime < timing.phase1Duration) {
    return direction === 'NS';
  }
  // Yellow 1
  if (cycleTime < timing.phase1Duration + timing.yellowDuration) {
    return false;
  }
  // Phase 2: E/W green
  if (cycleTime < timing.phase1Duration + timing.yellowDuration + timing.phase2Duration) {
    return direction === 'EW';
  }
  // Yellow 2
  return false;
}

export function getSignalPhase(
  intersection: Intersection,
  currentTime: number
): { phase: 'NS' | 'EW' | 'yellow'; timeRemaining: number } {
  if (intersection.controlType !== 'signal') {
    return { phase: 'NS', timeRemaining: 0 };
  }

  const timing = intersection.signalTiming;
  const totalCycle = timing.phase1Duration + timing.phase2Duration + timing.yellowDuration * 2;
  const cycleTime = currentTime % totalCycle;

  if (cycleTime < timing.phase1Duration) {
    return { phase: 'NS', timeRemaining: timing.phase1Duration - cycleTime };
  }
  if (cycleTime < timing.phase1Duration + timing.yellowDuration) {
    return {
      phase: 'yellow',
      timeRemaining: timing.phase1Duration + timing.yellowDuration - cycleTime,
    };
  }
  if (cycleTime < timing.phase1Duration + timing.yellowDuration + timing.phase2Duration) {
    return {
      phase: 'EW',
      timeRemaining: timing.phase1Duration + timing.yellowDuration + timing.phase2Duration - cycleTime,
    };
  }
  return {
    phase: 'yellow',
    timeRemaining: totalCycle - cycleTime,
  };
}
