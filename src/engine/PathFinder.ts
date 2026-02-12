import { GraphNode, GraphEdge, Intersection, TurnDirection } from '../types';

interface DijkstraResult {
  path: string[];       // edge IDs
  cost: number;
}

function getDirection(fromNode: GraphNode, toNode: GraphNode): 'N' | 'S' | 'E' | 'W' {
  const dx = toNode.position.x - fromNode.position.x;
  const dy = toNode.position.y - fromNode.position.y;
  if (Math.abs(dx) > Math.abs(dy)) {
    return dx > 0 ? 'E' : 'W';
  }
  return dy > 0 ? 'S' : 'N';
}

function getTurnType(
  inDir: 'N' | 'S' | 'E' | 'W',
  outDir: 'N' | 'S' | 'E' | 'W'
): TurnDirection {
  const turns: Record<string, Record<string, TurnDirection>> = {
    N: { N: 'straight', E: 'right', W: 'left', S: 'straight' },
    S: { S: 'straight', W: 'right', E: 'left', N: 'straight' },
    E: { E: 'straight', S: 'right', N: 'left', W: 'straight' },
    W: { W: 'straight', N: 'right', S: 'left', E: 'straight' },
  };
  return turns[inDir][outDir];
}

function isTurnAllowed(
  incomingEdge: GraphEdge,
  outgoingEdge: GraphEdge,
  nodeId: string,
  nodes: Map<string, GraphNode>,
  intersections: Map<string, Intersection>
): boolean {
  const intersection = intersections.get(nodeId);
  if (!intersection) return true;

  const permission = intersection.turnPermissions.find(
    tp => tp.fromEdgeId === incomingEdge.id
  );
  if (!permission) return true; // no restriction = all allowed

  const fromNode = nodes.get(incomingEdge.fromNodeId);
  const midNode = nodes.get(nodeId);
  const toNode = nodes.get(outgoingEdge.toNodeId);
  if (!fromNode || !midNode || !toNode) return true;

  const inDir = getDirection(fromNode, midNode);
  const outDir = getDirection(midNode, toNode);
  const turn = getTurnType(inDir, outDir);

  return permission.allowed.includes(turn);
}

export function findPath(
  startNodeId: string,
  endNodeId: string,
  nodes: GraphNode[],
  edges: GraphEdge[],
  intersections: Intersection[],
  intersectionDelay: number = 2 // base delay per intersection in seconds
): DijkstraResult | null {
  const nodeMap = new Map<string, GraphNode>();
  for (const n of nodes) nodeMap.set(n.id, n);

  const interMap = new Map<string, Intersection>();
  for (const i of intersections) interMap.set(i.nodeId, i);

  // Adjacency: nodeId -> outgoing edges
  const adj = new Map<string, GraphEdge[]>();
  for (const edge of edges) {
    if (!adj.has(edge.fromNodeId)) adj.set(edge.fromNodeId, []);
    adj.get(edge.fromNodeId)!.push(edge);
  }

  // Dijkstra
  const dist = new Map<string, number>();
  const prev = new Map<string, { nodeId: string; edgeId: string } | null>();
  const visited = new Set<string>();

  // Priority queue (simple array-based for now)
  const pq: { nodeId: string; cost: number }[] = [];

  dist.set(startNodeId, 0);
  prev.set(startNodeId, null);
  pq.push({ nodeId: startNodeId, cost: 0 });

  while (pq.length > 0) {
    pq.sort((a, b) => a.cost - b.cost);
    const current = pq.shift()!;

    if (visited.has(current.nodeId)) continue;
    visited.add(current.nodeId);

    if (current.nodeId === endNodeId) break;

    const outEdges = adj.get(current.nodeId) || [];
    for (const edge of outEdges) {
      if (visited.has(edge.toNodeId)) continue;

      // Check turn restrictions if coming from a previous edge
      const prevEntry = prev.get(current.nodeId);
      if (prevEntry) {
        const prevEdge = edges.find(e => e.id === prevEntry.edgeId);
        if (prevEdge && !isTurnAllowed(prevEdge, edge, current.nodeId, nodeMap, interMap)) {
          continue;
        }
      }

      const travelTime = edge.length / edge.speed;
      const inter = interMap.get(edge.toNodeId);
      const delay = inter ? intersectionDelay / (edge.laneCount || 1) : 0;
      const newCost = current.cost + travelTime + delay;

      if (!dist.has(edge.toNodeId) || newCost < dist.get(edge.toNodeId)!) {
        dist.set(edge.toNodeId, newCost);
        prev.set(edge.toNodeId, { nodeId: current.nodeId, edgeId: edge.id });
        pq.push({ nodeId: edge.toNodeId, cost: newCost });
      }
    }
  }

  if (!prev.has(endNodeId)) return null;

  // Reconstruct path
  const path: string[] = [];
  let curr = endNodeId;
  while (prev.get(curr)) {
    const entry = prev.get(curr)!;
    path.unshift(entry.edgeId);
    curr = entry.nodeId;
  }

  return { path, cost: dist.get(endNodeId)! };
}
