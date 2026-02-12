# Traffic Manager

A web-based traffic management game inspired by Mini Motorways and Cities: Skylines. Build roads, configure intersections, and manage traffic flow across progressively challenging levels.

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## Controls

### Tools (keyboard shortcuts)
| Key | Tool | Description |
|-----|------|-------------|
| 1 | Select | Click roads/intersections to inspect and configure |
| 2 | Road | Click to place waypoints, right-click to finish |
| 3 | Intersection | Click an intersection node to cycle: None → Stop → Signal |
| 4 | Turns | Click an intersection to edit turn restrictions |
| 5 | Demolish | Click a road to delete it |
| Space | Play/Pause | Toggle simulation |
| Escape | Cancel | Cancel current drawing / return to Select |

### Drawing Roads
1. Select the Road tool (key 2)
2. Choose a road type from the palette (Basic, Arterial, Highway)
3. Click on grid intersections to place waypoints
4. Right-click to complete the road
5. Roads auto-route Manhattan-style between waypoints with smooth curved corners

### Intersection Controls
- **Stop**: Serves one approach at a time (longest queue priority)
- **Signal**: Two-phase signal (N/S then E/W) with adjustable timing
- **Turn Restrictions**: Toggle left/straight/right for each approach

## Architecture

```
src/
├── types/index.ts           # Core data model (all interfaces)
├── engine/
│   ├── SimulationEngine.ts  # Main game loop, car spawning, movement
│   ├── GraphBuilder.ts      # Builds road graph from placed roads
│   ├── PathFinder.ts        # Dijkstra pathfinding with turn restrictions
│   └── IntersectionController.ts  # Stop/signal logic
├── data/
│   ├── roadCatalog.ts       # Road type definitions
│   └── levels/              # Level configs (level1-6.ts)
├── renderer/
│   └── CanvasRenderer.ts    # Canvas rendering (grid, roads, buildings, cars)
├── components/
│   ├── GameCanvas.tsx        # Canvas wrapper with click handling
│   ├── ToolPalette.tsx       # Left sidebar tool/road selection
│   ├── Inspector.tsx         # Right sidebar for selected element
│   ├── HUD.tsx               # Top bar metrics display
│   └── LevelControls.tsx     # Level selector, restart, next
└── state/
    └── GameState.ts          # State management, road/intersection mutations
```

### Separation of Concerns
- **Simulation engine** (pure TypeScript): State updates, pathfinding, traffic logic, graph building. No DOM or rendering dependencies.
- **Rendering layer**: Canvas drawing from state. Handles curved roads, grade styling, building icons.
- **UI layer**: React components for tools, inspectors, level controls, HUD.

## Adding a New Level

Create a new file in `src/data/levels/levelN.ts`:

```typescript
import { LevelConfig } from '../../types';

export const levelN: LevelConfig = {
  id: 7,
  name: 'My Level',
  description: 'Description shown in-game',
  gridSize: 40,
  buildings: [
    {
      id: 'house-1',
      type: 'house',       // apartments | house | office | grocery | gas
      position: { x: 5, y: 10 },
      size: { w: 2, h: 2 },
      role: 'origin',       // origin | destination | both
      spawnRate: 0.5,
    },
    // ... more buildings
  ],
  obstacles: [],            // { id, type: 'river'|'mountain', rect: {x,y,w,h} }
  demandRules: [
    { fromType: 'house', toType: 'office', weight: 1.0 },
  ],
  spawnRateMultiplier: 0.5,
  unlockedTools: ['road', 'intersection', 'turn_restriction', 'demolish'],
  unlockedCatalogItems: ['basic', 'arterial'],
  targets: [
    { type: 'deliver_count', value: 50, timeLimit: 180 },
  ],
};
```

Then add it to `src/data/levels/index.ts`.

## Grade Separation (Bridges & Tunnels)

The data model supports grade separation for roads:
- **Grade 0**: Ground level (default)
- **Grade +1**: Bridge (elevated, drawn with shadow)
- **Grade -1**: Tunnel (underground, drawn dashed)

Roads at different grades can cross without creating an intersection. The graph builder only creates intersection nodes when segments share the same grade at a crossing point.

Bridges and tunnels unlock in levels 5 and 6 respectively.

## Road Types

| Type | Lanes | Speed | Unlock |
|------|-------|-------|--------|
| Basic Road | 1 per dir | 2 | Level 1 |
| Arterial Road | 2 per dir | 3 | Level 2 |
| Highway | 3 per dir | 5 | Level 5 |

## Levels

1. **First Routes** - Basic roads + stop signs, homes to offices
2. **Growing City** - Arterials + turn restrictions
3. **Signal Control** - Traffic signals with adjustable timing
4. **Rush Hour** - Dense buildings, high demand
5. **Bridges** - River obstacle, bridge placement
6. **Underground** - Mountain obstacle, tunnel placement
