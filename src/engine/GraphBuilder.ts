import {
  Road, GraphNode, GraphEdge, Building, Intersection,
  Point, Grade, IntersectionControlType, TurnPermission,
  SignalTiming,
} from '../types';
import { ROAD_CATALOG } from '../data/roadCatalog';

function pointKey(p: Point, grade: Grade = 0): string {
  return `${p.x},${p.y},${grade}`;
}

function nodeId(p: Point, grade: Grade): string {
  return `node_${p.x}_${p.y}_${grade}`;
}

function distance(a: Point, b: Point): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export interface BuiltGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
  intersections: Intersection[];
}

export function buildGraph(
  roads: Road[],
  existingIntersections: Intersection[]
): BuiltGraph {
  const nodeMap = new Map<string, GraphNode>();
  const edges: GraphEdge[] = [];
  const intersectionMap = new Map<string, Intersection>();

  // Copy existing intersection settings
  for (const inter of existingIntersections) {
    intersectionMap.set(inter.nodeId, { ...inter });
  }

  for (const road of roads) {
    const roadType = ROAD_CATALOG[road.roadTypeId] || ROAD_CATALOG['two_lane'];

    // Each cell becomes a node
    for (const cell of road.cells) {
      const key = pointKey(cell, road.grade);
      const nid = nodeId(cell, road.grade);
      if (!nodeMap.has(key)) {
        nodeMap.set(key, { id: nid, position: cell, grade: road.grade });
      }
    }

    // Create edges between consecutive cells (bidirectional)
    for (let i = 0; i < road.cells.length - 1; i++) {
      const from = road.cells[i];
      const to = road.cells[i + 1];
      const fromId = nodeId(from, road.grade);
      const toId = nodeId(to, road.grade);
      const len = distance(from, to);

      const edgeIdFwd = `edge_${road.id}_${i}_fwd`;
      const edgeIdRev = `edge_${road.id}_${i}_rev`;

      edges.push({
        id: edgeIdFwd,
        fromNodeId: fromId,
        toNodeId: toId,
        roadId: road.id,
        length: len,
        speed: roadType.speed,
        laneCount: roadType.lanesPerDirection,
        grade: road.grade,
      });

      edges.push({
        id: edgeIdRev,
        fromNodeId: toId,
        toNodeId: fromId,
        roadId: road.id,
        length: len,
        speed: roadType.speed,
        laneCount: roadType.lanesPerDirection,
        grade: road.grade,
      });
    }
  }

  // Detect intersections: nodes with more than 2 connected edges
  const nodeEdgeCount = new Map<string, string[]>();
  for (const edge of edges) {
    if (!nodeEdgeCount.has(edge.fromNodeId)) nodeEdgeCount.set(edge.fromNodeId, []);
    nodeEdgeCount.get(edge.fromNodeId)!.push(edge.id);
    if (!nodeEdgeCount.has(edge.toNodeId)) nodeEdgeCount.set(edge.toNodeId, []);
    nodeEdgeCount.get(edge.toNodeId)!.push(edge.id);
  }

  const intersections: Intersection[] = [];
  for (const [nid, edgeIds] of nodeEdgeCount) {
    const incomingEdges = edges.filter(e => e.toNodeId === nid).map(e => e.id);
    // Node is an intersection if it has >= 4 unique edges (bidirectional, meaning 2+ roads meet)
    const uniqueEdges = new Set(edgeIds);
    if (uniqueEdges.size >= 4) {
      const existing = intersectionMap.get(nid);
      if (existing) {
        existing.approachEdges = incomingEdges;
        intersections.push(existing);
      } else {
        const defaultTiming: SignalTiming = {
          phase1Duration: 10,
          phase2Duration: 10,
          yellowDuration: 2,
        };
        intersections.push({
          nodeId: nid,
          controlType: 'none',
          signalTiming: defaultTiming,
          turnPermissions: incomingEdges.map(eid => ({
            fromEdgeId: eid,
            allowed: ['left', 'straight', 'right'],
          })),
          approachEdges: incomingEdges,
        });
      }
    }
  }

  return {
    nodes: Array.from(nodeMap.values()),
    edges,
    intersections,
  };
}

export function findNearestNode(
  nodes: GraphNode[],
  position: Point,
  maxDist: number = 3
): GraphNode | null {
  let best: GraphNode | null = null;
  let bestDist = maxDist + 1;
  for (const node of nodes) {
    const d = distance(node.position, position);
    if (d < bestDist) {
      bestDist = d;
      best = node;
    }
  }
  return best;
}

export function findBuildingAccessNode(
  building: Building,
  nodes: GraphNode[]
): GraphNode | null {
  // Find the nearest node to any edge of the building
  const candidates: Point[] = [];
  const { x, y } = building.position;
  const { w, h } = building.size;

  // Check all cells adjacent to the building
  for (let bx = x - 1; bx <= x + w; bx++) {
    candidates.push({ x: bx, y: y - 1 });
    candidates.push({ x: bx, y: y + h });
  }
  for (let by = y; by < y + h; by++) {
    candidates.push({ x: x - 1, y: by });
    candidates.push({ x: x + w, y: by });
  }

  let best: GraphNode | null = null;
  let bestDist = Infinity;
  for (const candidate of candidates) {
    for (const node of nodes) {
      const d = distance(candidate, node.position);
      if (d < bestDist) {
        bestDist = d;
        best = node;
      }
    }
  }
  return bestDist <= 2 ? best : null;
}
