import { GameState, Point, Building, Road, Car, Intersection, Grade, GraphNode, GraphEdge, LaneConfig } from '../types';
import { ROAD_CATALOG } from '../data/roadCatalog';
import { getCarWorldPosition } from '../engine/SimulationEngine';
import { getSignalPhase } from '../engine/IntersectionController';

const COLORS = {
  bg: '#fafafa',
  gridLine: '#e8e8e8',
  gridDot: '#d8d8d8',
  road: '#cccccc',
  roadBridge: '#c0c0c0',
  roadTunnel: '#d8d8d8',
  roadStroke: '#b0b0b0',
  building: '#222222',
  buildingFill: '#f0f0f0',
  car: '#111111',
  carWaiting: '#cc3333',
  intersection: '#666666',
  signalGreen: '#22aa44',
  signalRed: '#cc3333',
  signalYellow: '#ddaa00',
  dragPreview: 'rgba(180,180,180,0.5)',
  selection: '#4488ff',
  text: '#333333',
  laneMarking: '#999999',
  bikeLane: '#88bb88',
  parkingSlot: '#aaaaaa',
};

export class CanvasRenderer {
  private ctx: CanvasRenderingContext2D;
  private cellSize: number = 0;
  private offsetX: number = 0;
  private offsetY: number = 0;
  private gridSize: number = 40;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
  }

  private computeLayout(gridSize: number): void {
    this.gridSize = gridSize;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const maxCellW = (w - 40) / gridSize;
    const maxCellH = (h - 40) / gridSize;
    this.cellSize = Math.floor(Math.min(maxCellW, maxCellH));
    const totalW = this.cellSize * gridSize;
    const totalH = this.cellSize * gridSize;
    this.offsetX = Math.floor((w - totalW) / 2);
    this.offsetY = Math.floor((h - totalH) / 2);
  }

  gridToScreen(p: Point): Point {
    return {
      x: this.offsetX + p.x * this.cellSize,
      y: this.offsetY + p.y * this.cellSize,
    };
  }

  screenToGrid(sx: number, sy: number): Point {
    return {
      x: Math.round((sx - this.offsetX) / this.cellSize),
      y: Math.round((sy - this.offsetY) / this.cellSize),
    };
  }

  screenToGridCell(sx: number, sy: number): Point {
    return {
      x: Math.floor((sx - this.offsetX) / this.cellSize),
      y: Math.floor((sy - this.offsetY) / this.cellSize),
    };
  }

  getCellSize(): number {
    return this.cellSize;
  }

  render(state: GameState): void {
    const { width, height } = this.canvas;
    const ctx = this.ctx;

    this.computeLayout(state.level.gridSize);

    // Clear
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, width, height);

    this.drawGrid();
    this.drawObstacles(state);
    this.drawRoads(state.roads, state.selectedRoadId);
    this.drawDragPreview(state.roadDragCells);
    this.drawBuildings(state.level.buildings);
    this.drawIntersections(state);
    this.drawCars(state);
  }

  private drawGrid(): void {
    const ctx = this.ctx;

    for (let i = 0; i <= this.gridSize; i++) {
      for (let j = 0; j <= this.gridSize; j++) {
        const dotX = this.offsetX + j * this.cellSize;
        const dotY = this.offsetY + i * this.cellSize;
        ctx.fillStyle = COLORS.gridDot;
        ctx.beginPath();
        ctx.arc(dotX, dotY, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private drawObstacles(state: GameState): void {
    const ctx = this.ctx;
    for (const obs of state.level.obstacles) {
      const tl = this.gridToScreen(obs.rect);
      const w = obs.rect.w * this.cellSize;
      const h = obs.rect.h * this.cellSize;

      ctx.fillStyle = obs.type === 'river' ? '#e0e8f0' : '#e8e4e0';
      ctx.fillRect(tl.x, tl.y, w, h);
      ctx.strokeStyle = '#cccccc';
      ctx.lineWidth = 1;
      ctx.strokeRect(tl.x, tl.y, w, h);

      ctx.fillStyle = '#aaaaaa';
      ctx.font = `${Math.max(10, this.cellSize * 0.6)}px system-ui`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        obs.type === 'river' ? '~' : '^',
        tl.x + w / 2,
        tl.y + h / 2
      );
    }
  }

  private drawBuildings(buildings: Building[]): void {
    const ctx = this.ctx;
    const cs = this.cellSize;

    for (const b of buildings) {
      const tl = this.gridToScreen(b.position);
      const w = b.size.w * cs;
      const h = b.size.h * cs;

      // Fill
      ctx.fillStyle = COLORS.buildingFill;
      ctx.fillRect(tl.x + 2, tl.y + 2, w - 4, h - 4);

      // Border
      ctx.strokeStyle = COLORS.building;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(tl.x + 2, tl.y + 2, w - 4, h - 4);

      // Emoji icon
      const emoji = this.getBuildingEmoji(b.type);
      ctx.font = `${Math.max(12, cs * 0.8)}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(emoji, tl.x + w / 2, tl.y + h / 2 - cs * 0.1);

      // Label
      ctx.font = `${Math.max(8, cs * 0.35)}px system-ui`;
      ctx.fillStyle = '#666666';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.type, tl.x + w / 2, tl.y + h / 2 + cs * 0.4);

      // Role indicator
      if (b.role === 'origin' || b.role === 'both') {
        ctx.fillStyle = '#44aa44';
        ctx.beginPath();
        ctx.arc(tl.x + 8, tl.y + 8, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      if (b.role === 'destination' || b.role === 'both') {
        ctx.fillStyle = '#4444aa';
        ctx.beginPath();
        ctx.arc(tl.x + w - 8, tl.y + 8, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private getBuildingEmoji(type: string): string {
    switch (type) {
      case 'house': return '\u{1F3E0}';       // 🏠
      case 'apartments': return '\u{1F3E2}';   // 🏢
      case 'office': return '\u{1F3E2}';       // 🏢
      case 'grocery': return '\u{1F6D2}';      // 🛒
      case 'gas': return '\u26FD';             // ⛽
      default: return '\u{1F3E0}';             // 🏠
    }
  }

  private drawRoads(roads: Road[], selectedId: string | null): void {
    const ctx = this.ctx;
    const cs = this.cellSize;

    for (const road of roads) {
      const roadType = ROAD_CATALOG[road.roadTypeId] || ROAD_CATALOG['two_lane'];
      const isSelected = road.id === selectedId;

      for (let i = 0; i < road.cells.length; i++) {
        const cell = road.cells[i];
        const sp = this.gridToScreen(cell);

        // Determine cell fill color
        let fillColor: string;
        if (isSelected) {
          fillColor = '#b8d4ff';
        } else if (road.grade === 1) {
          fillColor = COLORS.roadBridge;
        } else if (road.grade === -1) {
          fillColor = COLORS.roadTunnel;
        } else {
          fillColor = COLORS.road;
        }

        // Draw filled cell
        const pad = 1;
        ctx.fillStyle = fillColor;
        ctx.beginPath();
        ctx.roundRect(sp.x - cs / 2 + pad, sp.y - cs / 2 + pad, cs - pad * 2, cs - pad * 2, 3);
        ctx.fill();

        // Stroke for selection
        if (isSelected) {
          ctx.strokeStyle = COLORS.selection;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Bridge shadow
        if (road.grade === 1) {
          ctx.strokeStyle = '#aaaaaa';
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Tunnel dashed border
        if (road.grade === -1) {
          ctx.strokeStyle = '#aaaaaa';
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 3]);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Draw lane markings
        this.drawLaneMarkings(cell, road, i, roadType.laneConfig);
      }

      // Draw connections between consecutive cells
      for (let i = 0; i < road.cells.length - 1; i++) {
        const a = road.cells[i];
        const b = road.cells[i + 1];
        const sa = this.gridToScreen(a);
        const sb = this.gridToScreen(b);

        let fillColor: string;
        if (isSelected) {
          fillColor = '#b8d4ff';
        } else if (road.grade === 1) {
          fillColor = COLORS.roadBridge;
        } else if (road.grade === -1) {
          fillColor = COLORS.roadTunnel;
        } else {
          fillColor = COLORS.road;
        }

        // Fill connector between adjacent cells
        ctx.fillStyle = fillColor;
        const dx = sb.x - sa.x;
        const dy = sb.y - sa.y;
        const pad = 1;
        if (dx !== 0) {
          // Horizontal connection
          const minX = Math.min(sa.x, sb.x) - cs / 2 + pad;
          ctx.fillRect(minX, sa.y - cs / 2 + pad, Math.abs(dx) + cs - pad * 2, cs - pad * 2);
        } else if (dy !== 0) {
          // Vertical connection
          const minY = Math.min(sa.y, sb.y) - cs / 2 + pad;
          ctx.fillRect(sa.x - cs / 2 + pad, minY, cs - pad * 2, Math.abs(dy) + cs - pad * 2);
        }
      }
    }
  }

  private drawLaneMarkings(cell: Point, road: Road, cellIdx: number, laneConfig: LaneConfig): void {
    const ctx = this.ctx;
    const cs = this.cellSize;
    const sp = this.gridToScreen(cell);

    // Determine road direction from neighboring cells
    const prev = cellIdx > 0 ? road.cells[cellIdx - 1] : null;
    const next = cellIdx < road.cells.length - 1 ? road.cells[cellIdx + 1] : null;
    const isHorizontal = (prev && prev.y === cell.y) || (next && next.y === cell.y);

    switch (laneConfig) {
      case 'two_lane': {
        // Dashed center divider
        ctx.strokeStyle = COLORS.laneMarking;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        if (isHorizontal) {
          ctx.moveTo(sp.x - cs / 2 + 2, sp.y);
          ctx.lineTo(sp.x + cs / 2 - 2, sp.y);
        } else {
          ctx.moveTo(sp.x, sp.y - cs / 2 + 2);
          ctx.lineTo(sp.x, sp.y + cs / 2 - 2);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        break;
      }

      case 'lane_parking': {
        // Center divider
        ctx.strokeStyle = COLORS.laneMarking;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        if (isHorizontal) {
          ctx.moveTo(sp.x - cs / 2 + 2, sp.y);
          ctx.lineTo(sp.x + cs / 2 - 2, sp.y);
        } else {
          ctx.moveTo(sp.x, sp.y - cs / 2 + 2);
          ctx.lineTo(sp.x, sp.y + cs / 2 - 2);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Parking slot markers on one side
        ctx.strokeStyle = COLORS.parkingSlot;
        ctx.lineWidth = 1;
        const pOffset = cs * 0.35;
        if (isHorizontal) {
          // Small perpendicular marks at bottom
          for (let m = -cs / 2 + 4; m < cs / 2 - 2; m += 6) {
            ctx.beginPath();
            ctx.moveTo(sp.x + m, sp.y + pOffset);
            ctx.lineTo(sp.x + m, sp.y + cs / 2 - 2);
            ctx.stroke();
          }
        } else {
          // Small perpendicular marks at right
          for (let m = -cs / 2 + 4; m < cs / 2 - 2; m += 6) {
            ctx.beginPath();
            ctx.moveTo(sp.x + pOffset, sp.y + m);
            ctx.lineTo(sp.x + cs / 2 - 2, sp.y + m);
            ctx.stroke();
          }
        }
        break;
      }

      case 'lane_bike': {
        // Center divider
        ctx.strokeStyle = COLORS.laneMarking;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        if (isHorizontal) {
          ctx.moveTo(sp.x - cs / 2 + 2, sp.y);
          ctx.lineTo(sp.x + cs / 2 - 2, sp.y);
        } else {
          ctx.moveTo(sp.x, sp.y - cs / 2 + 2);
          ctx.lineTo(sp.x, sp.y + cs / 2 - 2);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Green bike stripe on one side
        ctx.fillStyle = COLORS.bikeLane;
        const bikeW = cs * 0.15;
        if (isHorizontal) {
          ctx.fillRect(sp.x - cs / 2 + 2, sp.y + cs / 2 - bikeW - 2, cs - 4, bikeW);
        } else {
          ctx.fillRect(sp.x + cs / 2 - bikeW - 2, sp.y - cs / 2 + 2, bikeW, cs - 4);
        }
        break;
      }

      case 'arterial': {
        // Double center lines (solid)
        ctx.strokeStyle = '#eebb00';
        ctx.lineWidth = 1;
        ctx.setLineDash([]);
        const gap = 2;
        ctx.beginPath();
        if (isHorizontal) {
          ctx.moveTo(sp.x - cs / 2 + 2, sp.y - gap);
          ctx.lineTo(sp.x + cs / 2 - 2, sp.y - gap);
          ctx.moveTo(sp.x - cs / 2 + 2, sp.y + gap);
          ctx.lineTo(sp.x + cs / 2 - 2, sp.y + gap);
        } else {
          ctx.moveTo(sp.x - gap, sp.y - cs / 2 + 2);
          ctx.lineTo(sp.x - gap, sp.y + cs / 2 - 2);
          ctx.moveTo(sp.x + gap, sp.y - cs / 2 + 2);
          ctx.lineTo(sp.x + gap, sp.y + cs / 2 - 2);
        }
        ctx.stroke();

        // Dashed lane dividers for each direction
        ctx.strokeStyle = COLORS.laneMarking;
        ctx.setLineDash([3, 3]);
        const laneOff = cs * 0.25;
        ctx.beginPath();
        if (isHorizontal) {
          ctx.moveTo(sp.x - cs / 2 + 2, sp.y - laneOff);
          ctx.lineTo(sp.x + cs / 2 - 2, sp.y - laneOff);
          ctx.moveTo(sp.x - cs / 2 + 2, sp.y + laneOff);
          ctx.lineTo(sp.x + cs / 2 - 2, sp.y + laneOff);
        } else {
          ctx.moveTo(sp.x - laneOff, sp.y - cs / 2 + 2);
          ctx.lineTo(sp.x - laneOff, sp.y + cs / 2 - 2);
          ctx.moveTo(sp.x + laneOff, sp.y - cs / 2 + 2);
          ctx.lineTo(sp.x + laneOff, sp.y + cs / 2 - 2);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        break;
      }
    }
  }

  private drawDragPreview(cells: Point[]): void {
    if (cells.length === 0) return;
    const ctx = this.ctx;
    const cs = this.cellSize;

    for (const cell of cells) {
      const sp = this.gridToScreen(cell);
      ctx.fillStyle = COLORS.dragPreview;
      ctx.beginPath();
      ctx.roundRect(sp.x - cs / 2 + 1, sp.y - cs / 2 + 1, cs - 2, cs - 2, 3);
      ctx.fill();
    }

    // Draw connections between consecutive preview cells
    for (let i = 0; i < cells.length - 1; i++) {
      const sa = this.gridToScreen(cells[i]);
      const sb = this.gridToScreen(cells[i + 1]);
      ctx.fillStyle = COLORS.dragPreview;
      const dx = sb.x - sa.x;
      const dy = sb.y - sa.y;
      if (dx !== 0) {
        const minX = Math.min(sa.x, sb.x) - cs / 2 + 1;
        ctx.fillRect(minX, sa.y - cs / 2 + 1, Math.abs(dx) + cs - 2, cs - 2);
      } else if (dy !== 0) {
        const minY = Math.min(sa.y, sb.y) - cs / 2 + 1;
        ctx.fillRect(sa.x - cs / 2 + 1, minY, cs - 2, Math.abs(dy) + cs - 2);
      }
    }
  }

  private drawIntersections(state: GameState): void {
    const ctx = this.ctx;
    const nodeMap = new Map<string, GraphNode>();
    for (const n of state.graph.nodes) nodeMap.set(n.id, n);

    for (const inter of state.intersections) {
      const node = nodeMap.get(inter.nodeId);
      if (!node) continue;

      const sp = this.gridToScreen(node.position);
      const isSelected = state.selectedIntersectionId === inter.nodeId;
      const size = this.cellSize * 0.3;

      if (inter.controlType === 'stop') {
        ctx.fillStyle = isSelected ? COLORS.selection : '#cc3333';
        ctx.beginPath();
        const r = size;
        for (let i = 0; i < 8; i++) {
          const angle = (Math.PI * 2 * i) / 8 - Math.PI / 8;
          const px = sp.x + r * Math.cos(angle);
          const py = sp.y + r * Math.sin(angle);
          i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = `bold ${Math.max(6, size * 0.8)}px system-ui`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('S', sp.x, sp.y);
      } else if (inter.controlType === 'signal') {
        const phase = getSignalPhase(inter, state.metrics.elapsedTime);

        ctx.fillStyle = isSelected ? COLORS.selection : '#333333';
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, size, 0, Math.PI * 2);
        ctx.fill();

        // NS direction
        const nsColor = phase.phase === 'NS' ? COLORS.signalGreen : COLORS.signalRed;
        ctx.fillStyle = nsColor;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y - size * 0.4, size * 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(sp.x, sp.y + size * 0.4, size * 0.25, 0, Math.PI * 2);
        ctx.fill();

        // EW direction
        const ewColor = phase.phase === 'EW' ? COLORS.signalGreen : COLORS.signalRed;
        ctx.fillStyle = ewColor;
        ctx.beginPath();
        ctx.arc(sp.x - size * 0.4, sp.y, size * 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(sp.x + size * 0.4, sp.y, size * 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private drawCars(state: GameState): void {
    const ctx = this.ctx;

    for (const car of state.cars) {
      if (car.arrivalTime != null) continue;

      const pos = getCarWorldPosition(car, state.graph.edges, state.graph.nodes);
      if (!pos) continue;

      const sp = this.gridToScreen(pos);
      const size = this.cellSize * 0.15;

      ctx.fillStyle = car.waiting ? COLORS.carWaiting : COLORS.car;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, Math.max(2, size), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
