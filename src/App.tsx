import React, { useState, useRef, useCallback, useEffect } from 'react';
import type { GameState } from './types';
import {
  Point, ActiveTool, Grade,
  IntersectionControlType, TurnDirection,
} from './types';
import { LEVELS, getLevel } from './data/levels';
import { createInitialState, addRoad, deleteRoad, changeRoadType, setIntersectionControl, setIntersectionTiming, setTurnPermission } from './state/GameState';
import { simulationStep } from './engine/SimulationEngine';
import type { CanvasRenderer } from './renderer/CanvasRenderer';
import { GameCanvas } from './components/GameCanvas';
import { ToolPalette } from './components/ToolPalette';
import { Inspector } from './components/Inspector';
import { HUD } from './components/HUD';
import { LevelControls } from './components/LevelControls';

const FIXED_DT = 1 / 30;

function computeManhattanCells(start: Point, end: Point): Point[] {
  const cells: Point[] = [];
  let x = start.x;
  let y = start.y;
  const dx = end.x > start.x ? 1 : end.x < start.x ? -1 : 0;
  const dy = end.y > start.y ? 1 : end.y < start.y ? -1 : 0;

  // Go horizontal first, then vertical
  while (x !== end.x) {
    cells.push({ x, y });
    x += dx;
  }
  while (y !== end.y) {
    cells.push({ x, y });
    y += dy;
  }
  cells.push({ x: end.x, y: end.y });

  return cells;
}

export default function App() {
  const [state, setState] = useState<GameState>(() =>
    createInitialState(LEVELS[0])
  );
  const rendererRef = useRef<CanvasRenderer | null>(null);
  const animFrameRef = useRef<number>(0);
  const stateRef = useRef<GameState>(state);
  const dragStartRef = useRef<Point | null>(null);

  stateRef.current = state;

  // Game loop
  useEffect(() => {
    const loop = () => {
      const current = stateRef.current;
      if (current.isRunning && !current.levelComplete) {
        const dt = FIXED_DT * current.simulationSpeed;
        setState(prev => simulationStep(prev, dt));
      }
      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, []);

  // Drag-to-place handlers
  const handleDragStart = useCallback((gridPoint: Point) => {
    dragStartRef.current = gridPoint;
    setState(prev => ({
      ...prev,
      isDragging: true,
      roadDragCells: [gridPoint],
    }));
  }, []);

  const handleDragMove = useCallback((gridPoint: Point) => {
    if (!dragStartRef.current) return;
    const cells = computeManhattanCells(dragStartRef.current, gridPoint);
    setState(prev => ({
      ...prev,
      roadDragCells: cells,
    }));
  }, []);

  const handleDragEnd = useCallback((gridPoint: Point) => {
    if (!dragStartRef.current) return;
    const cells = computeManhattanCells(dragStartRef.current, gridPoint);
    dragStartRef.current = null;

    if (cells.length < 2) {
      setState(prev => ({ ...prev, roadDragCells: [], isDragging: false }));
      return;
    }

    setState(prev => {
      const grade: Grade = prev.activeTool === 'bridge' ? 1 :
        prev.activeTool === 'tunnel' ? -1 : prev.gradeMode;
      return addRoad(prev, cells, prev.selectedRoadTypeId, grade);
    });
  }, []);

  const handleCanvasClick = useCallback((gridPoint: Point) => {
    setState(prev => {
      const tool = prev.activeTool;

      if (tool === 'select') {
        const clickedIntersection = prev.intersections.find(inter => {
          const node = prev.graph.nodes.find(n => n.id === inter.nodeId);
          if (!node) return false;
          return Math.abs(node.position.x - gridPoint.x) <= 1 &&
            Math.abs(node.position.y - gridPoint.y) <= 1;
        });

        if (clickedIntersection) {
          return {
            ...prev,
            selectedIntersectionId: clickedIntersection.nodeId,
            selectedRoadId: null,
          };
        }

        // Check cell occupancy for road selection
        let closestRoad: string | null = null;
        let closestDist = 2;
        for (const road of prev.roads) {
          for (const c of road.cells) {
            const d = Math.abs(c.x - gridPoint.x) + Math.abs(c.y - gridPoint.y);
            if (d < closestDist) {
              closestDist = d;
              closestRoad = road.id;
            }
          }
        }

        return {
          ...prev,
          selectedRoadId: closestRoad,
          selectedIntersectionId: null,
        };
      }

      if (tool === 'intersection') {
        const clicked = prev.intersections.find(inter => {
          const node = prev.graph.nodes.find(n => n.id === inter.nodeId);
          if (!node) return false;
          return Math.abs(node.position.x - gridPoint.x) <= 1 &&
            Math.abs(node.position.y - gridPoint.y) <= 1;
        });

        if (clicked) {
          const types: IntersectionControlType[] = ['none', 'stop', 'signal'];
          const currentIdx = types.indexOf(clicked.controlType);
          const nextType = types[(currentIdx + 1) % types.length];
          return setIntersectionControl(prev, clicked.nodeId, nextType);
        }
        return prev;
      }

      if (tool === 'turn_restriction') {
        const clicked = prev.intersections.find(inter => {
          const node = prev.graph.nodes.find(n => n.id === inter.nodeId);
          if (!node) return false;
          return Math.abs(node.position.x - gridPoint.x) <= 1 &&
            Math.abs(node.position.y - gridPoint.y) <= 1;
        });

        if (clicked) {
          return {
            ...prev,
            selectedIntersectionId: clicked.nodeId,
            selectedRoadId: null,
          };
        }
        return prev;
      }

      if (tool === 'demolish') {
        // Check cell occupancy for demolish
        let closestRoadId: string | null = null;
        let closestD = 2;
        for (const road of prev.roads) {
          for (const c of road.cells) {
            const d = Math.abs(c.x - gridPoint.x) + Math.abs(c.y - gridPoint.y);
            if (d < closestD) {
              closestD = d;
              closestRoadId = road.id;
            }
          }
        }
        if (closestRoadId) {
          return deleteRoad(prev, closestRoadId);
        }
        return prev;
      }

      return prev;
    });
  }, []);

  const handleCanvasRightClick = useCallback((_gridPoint: Point) => {
    setState(prev => ({ ...prev, roadDragCells: [], isDragging: false }));
  }, []);

  const handleToolChange = useCallback((tool: ActiveTool) => {
    setState(prev => ({
      ...prev,
      activeTool: tool,
      roadDragCells: [],
      isDragging: false,
      selectedRoadId: null,
      selectedIntersectionId: null,
    }));
  }, []);

  const handleRoadTypeSelect = useCallback((id: string) => {
    setState(prev => ({ ...prev, selectedRoadTypeId: id }));
  }, []);

  const handleGradeChange = useCallback((grade: Grade) => {
    setState(prev => ({ ...prev, gradeMode: grade }));
  }, []);

  const handleRoadTypeChange = useCallback((roadId: string, newTypeId: string) => {
    setState(prev => changeRoadType(prev, roadId, newTypeId));
  }, []);

  const handleIntersectionControlChange = useCallback((nodeId: string, type: IntersectionControlType) => {
    setState(prev => setIntersectionControl(prev, nodeId, type));
  }, []);

  const handleSignalTimingChange = useCallback((nodeId: string, p1: number, p2: number) => {
    setState(prev => setIntersectionTiming(prev, nodeId, {
      phase1Duration: p1,
      phase2Duration: p2,
      yellowDuration: 2,
    }));
  }, []);

  const handleTurnPermissionChange = useCallback((nodeId: string, edgeId: string, allowed: TurnDirection[]) => {
    setState(prev => setTurnPermission(prev, nodeId, edgeId, allowed));
  }, []);

  const handleDeleteRoad = useCallback((roadId: string) => {
    setState(prev => deleteRoad(prev, roadId));
  }, []);

  const handleToggleRun = useCallback(() => {
    setState(prev => ({ ...prev, isRunning: !prev.isRunning }));
  }, []);

  const handleSpeedChange = useCallback((speed: number) => {
    setState(prev => ({ ...prev, simulationSpeed: speed }));
  }, []);

  const handleLevelChange = useCallback((levelId: number) => {
    const level = getLevel(levelId);
    setState(createInitialState(level));
  }, []);

  const handleRestart = useCallback(() => {
    setState(prev => createInitialState(prev.level));
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        e.preventDefault();
        handleToggleRun();
      }
      if (e.key === 'Escape') {
        setState(prev => ({
          ...prev,
          roadDragCells: [],
          isDragging: false,
          activeTool: 'select' as const,
        }));
      }
      if (e.key === '1') handleToolChange('select');
      if (e.key === '2') handleToolChange('road');
      if (e.key === '3') handleToolChange('intersection');
      if (e.key === '4') handleToolChange('turn_restriction');
      if (e.key === '5') handleToolChange('demolish');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleToggleRun, handleToolChange]);

  return (
    <div style={styles.root}>
      <div style={styles.topBar}>
        <LevelControls
          currentLevel={state.level}
          levelComplete={state.levelComplete}
          onLevelChange={handleLevelChange}
          onRestart={handleRestart}
        />
        <HUD
          metrics={state.metrics}
          level={state.level}
          isRunning={state.isRunning}
          levelComplete={state.levelComplete}
          simulationSpeed={state.simulationSpeed}
          onToggleRun={handleToggleRun}
          onSpeedChange={handleSpeedChange}
        />
      </div>
      <div style={styles.main}>
        <ToolPalette
          state={state}
          onToolChange={handleToolChange}
          onRoadTypeChange={handleRoadTypeSelect}
          onGradeChange={handleGradeChange}
        />
        <div style={styles.canvasArea}>
          <GameCanvas
            state={state}
            onCanvasClick={handleCanvasClick}
            onCanvasRightClick={handleCanvasRightClick}
            onDragStart={handleDragStart}
            onDragMove={handleDragMove}
            onDragEnd={handleDragEnd}
            rendererRef={rendererRef}
          />
          {state.isDragging && state.roadDragCells.length > 0 && (
            <div style={styles.drawHint}>
              Drag to draw road. Release to place.
            </div>
          )}
          <div style={styles.levelInfo}>
            <strong>{state.level.name}</strong>
            <span style={{ color: '#888', marginLeft: 8 }}>{state.level.description}</span>
          </div>
        </div>
        <Inspector
          state={state}
          onRoadTypeChange={handleRoadTypeChange}
          onIntersectionControlChange={handleIntersectionControlChange}
          onSignalTimingChange={handleSignalTimingChange}
          onTurnPermissionChange={handleTurnPermissionChange}
          onDeleteRoad={handleDeleteRoad}
        />
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  root: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    overflow: 'hidden',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    background: '#fafafa',
  },
  topBar: {
    flexShrink: 0,
  },
  main: {
    flex: 1,
    display: 'flex',
    overflow: 'hidden',
  },
  canvasArea: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  drawHint: {
    position: 'absolute',
    bottom: 40,
    left: '50%',
    transform: 'translateX(-50%)',
    background: 'rgba(0,0,0,0.7)',
    color: '#fff',
    padding: '6px 16px',
    borderRadius: 20,
    fontSize: 12,
    pointerEvents: 'none' as const,
  },
  levelInfo: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    fontSize: 11,
    color: '#666',
  },
};
