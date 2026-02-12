import React, { useRef, useEffect, useCallback } from 'react';
import { GameState, Point } from '../types';
import { CanvasRenderer } from '../renderer/CanvasRenderer';

interface GameCanvasProps {
  state: GameState;
  onCanvasClick: (gridPoint: Point) => void;
  onCanvasRightClick: (gridPoint: Point) => void;
  onDragStart: (gridPoint: Point) => void;
  onDragMove: (gridPoint: Point) => void;
  onDragEnd: (gridPoint: Point) => void;
  rendererRef: React.MutableRefObject<CanvasRenderer | null>;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  state,
  onCanvasClick,
  onCanvasRightClick,
  onDragStart,
  onDragMove,
  onDragEnd,
  rendererRef,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDraggingRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
      }
    };
    resize();
    window.addEventListener('resize', resize);

    rendererRef.current = new CanvasRenderer(canvas);

    return () => window.removeEventListener('resize', resize);
  }, [rendererRef]);

  useEffect(() => {
    if (rendererRef.current) {
      rendererRef.current.render(state);
    }
  }, [state, rendererRef]);

  const getGridPoint = useCallback((e: React.MouseEvent<HTMLCanvasElement>): Point | null => {
    if (!rendererRef.current || !canvasRef.current) return null;
    const rect = canvasRef.current.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    return rendererRef.current.screenToGrid(sx, sy);
  }, [rendererRef]);

  const isRoadTool = state.activeTool === 'road' || state.activeTool === 'bridge' || state.activeTool === 'tunnel';

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (e.button !== 0) return; // left button only
      const gridPoint = getGridPoint(e);
      if (!gridPoint) return;

      if (isRoadTool) {
        isDraggingRef.current = true;
        onDragStart(gridPoint);
      }
    },
    [getGridPoint, isRoadTool, onDragStart]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!isDraggingRef.current) return;
      const gridPoint = getGridPoint(e);
      if (!gridPoint) return;
      onDragMove(gridPoint);
    },
    [getGridPoint, onDragMove]
  );

  const handleMouseUp = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      const gridPoint = getGridPoint(e);
      if (!gridPoint) return;
      onDragEnd(gridPoint);
    },
    [getGridPoint, onDragEnd]
  );

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (isRoadTool) return; // handled by drag
      const gridPoint = getGridPoint(e);
      if (!gridPoint) return;
      onCanvasClick(gridPoint);
    },
    [getGridPoint, isRoadTool, onCanvasClick]
  );

  const handleContextMenu = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      const gridPoint = getGridPoint(e);
      if (!gridPoint) return;
      onCanvasRightClick(gridPoint);
    },
    [getGridPoint, onCanvasRightClick]
  );

  return (
    <canvas
      ref={canvasRef}
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onContextMenu={handleContextMenu}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        cursor: state.activeTool === 'select' ? 'default' :
          state.activeTool === 'demolish' ? 'crosshair' : 'crosshair',
      }}
    />
  );
};
