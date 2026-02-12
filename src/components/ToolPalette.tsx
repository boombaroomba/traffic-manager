import React from 'react';
import { ActiveTool, ToolType, Grade, GameState } from '../types';
import { ROAD_CATALOG } from '../data/roadCatalog';

interface ToolPaletteProps {
  state: GameState;
  onToolChange: (tool: ActiveTool) => void;
  onRoadTypeChange: (id: string) => void;
  onGradeChange: (grade: Grade) => void;
}

const TOOL_LABELS: Record<ActiveTool, { label: string; icon: string }> = {
  select: { label: 'Select', icon: '\u25C7' },
  road: { label: 'Road', icon: '\u2501' },
  intersection: { label: 'Intersection', icon: '\u254B' },
  turn_restriction: { label: 'Turns', icon: '\u21B0' },
  demolish: { label: 'Demolish', icon: '\u2715' },
  bridge: { label: 'Bridge', icon: '\u2312' },
  tunnel: { label: 'Tunnel', icon: '\u2313' },
};

const ROAD_TYPE_DESCRIPTIONS: Record<string, string> = {
  two_lane: '1 lane each way',
  lane_parking: '1 lane + parking',
  lane_bike: '1 lane + bike',
  arterial: '2 lanes each way',
};

const ALL_TOOLS: ActiveTool[] = [
  'select', 'road', 'intersection', 'turn_restriction', 'demolish', 'bridge', 'tunnel',
];

export const ToolPalette: React.FC<ToolPaletteProps> = ({
  state,
  onToolChange,
  onRoadTypeChange,
  onGradeChange,
}) => {
  const unlockedTools = new Set<string>(state.level.unlockedTools);
  const unlockedCatalog = new Set<string>(state.level.unlockedCatalogItems);

  const toolToType: Record<ActiveTool, ToolType | null> = {
    select: null,
    road: 'road',
    intersection: 'intersection',
    turn_restriction: 'turn_restriction',
    demolish: 'demolish',
    bridge: 'bridge',
    tunnel: 'tunnel',
  };

  return (
    <div style={styles.container}>
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Tools</div>
        <div style={styles.toolGrid}>
          {ALL_TOOLS.map(tool => {
            const tt = toolToType[tool];
            const isUnlocked = tt === null || unlockedTools.has(tt);
            const isActive = state.activeTool === tool;

            return (
              <button
                key={tool}
                onClick={() => isUnlocked && onToolChange(tool)}
                style={{
                  ...styles.toolButton,
                  ...(isActive ? styles.toolButtonActive : {}),
                  ...(isUnlocked ? {} : styles.toolButtonLocked),
                }}
                title={isUnlocked ? TOOL_LABELS[tool].label : `Unlock at a later level`}
                disabled={!isUnlocked}
              >
                <span style={styles.toolIcon}>{TOOL_LABELS[tool].icon}</span>
                <span style={styles.toolLabel}>{TOOL_LABELS[tool].label}</span>
                {!isUnlocked && <span style={styles.lockIcon}>{'\uD83D\uDD12'}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {(state.activeTool === 'road' || state.activeTool === 'bridge' || state.activeTool === 'tunnel') && (
        <>
          <div style={styles.section}>
            <div style={styles.sectionTitle}>Road Type</div>
            {Object.values(ROAD_CATALOG).map(rt => {
              const isUnlocked = unlockedCatalog.has(rt.id);
              const isSelected = state.selectedRoadTypeId === rt.id;
              return (
                <button
                  key={rt.id}
                  onClick={() => isUnlocked && onRoadTypeChange(rt.id)}
                  style={{
                    ...styles.catalogButton,
                    ...(isSelected ? styles.catalogButtonActive : {}),
                    ...(isUnlocked ? {} : styles.catalogButtonLocked),
                  }}
                  disabled={!isUnlocked}
                >
                  <div>
                    <div>{rt.name}</div>
                    <div style={{
                      fontSize: 9,
                      color: isSelected ? '#ccc' : '#999',
                      marginTop: 1,
                    }}>
                      {ROAD_TYPE_DESCRIPTIONS[rt.id] || `${rt.lanesPerDirection}L`}
                    </div>
                  </div>
                  {!isUnlocked && <span style={styles.lockIcon}>{'\uD83D\uDD12'}</span>}
                </button>
              );
            })}
          </div>

          {unlockedTools.has('bridge') || unlockedTools.has('tunnel') ? (
            <div style={styles.section}>
              <div style={styles.sectionTitle}>Grade</div>
              <div style={styles.gradeButtons}>
                {([[-1, 'Tunnel'], [0, 'Ground'], [1, 'Bridge']] as [Grade, string][]).map(
                  ([g, label]) => {
                    const isToolAvail = g === 0 || (g === 1 && unlockedTools.has('bridge')) || (g === -1 && unlockedTools.has('tunnel'));
                    return (
                      <button
                        key={g}
                        onClick={() => isToolAvail && onGradeChange(g)}
                        style={{
                          ...styles.gradeButton,
                          ...(state.gradeMode === g ? styles.gradeButtonActive : {}),
                          ...(isToolAvail ? {} : styles.toolButtonLocked),
                        }}
                        disabled={!isToolAvail}
                      >
                        {label}
                      </button>
                    );
                  }
                )}
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    width: 200,
    padding: '12px',
    borderRight: '1px solid #e0e0e0',
    background: '#fafafa',
    overflowY: 'auto',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    fontSize: 12,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: 600,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.5px',
    color: '#999',
    marginBottom: 8,
  },
  toolGrid: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 2,
  },
  toolButton: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '6px 8px',
    border: '1px solid transparent',
    borderRadius: 4,
    background: 'transparent',
    cursor: 'pointer',
    fontSize: 12,
    color: '#333',
    textAlign: 'left' as const,
    position: 'relative' as const,
  },
  toolButtonActive: {
    background: '#222',
    color: '#fff',
    borderColor: '#222',
  },
  toolButtonLocked: {
    opacity: 0.35,
    cursor: 'not-allowed',
  },
  toolIcon: {
    width: 16,
    textAlign: 'center' as const,
    fontSize: 14,
  },
  toolLabel: {
    flex: 1,
  },
  lockIcon: {
    fontSize: 10,
    position: 'absolute' as const,
    right: 6,
    top: '50%',
    transform: 'translateY(-50%)',
  },
  catalogButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    padding: '6px 8px',
    border: '1px solid #ddd',
    borderRadius: 4,
    background: '#fff',
    cursor: 'pointer',
    fontSize: 11,
    color: '#333',
    marginBottom: 4,
    position: 'relative' as const,
    textAlign: 'left' as const,
  },
  catalogButtonActive: {
    borderColor: '#222',
    background: '#222',
    color: '#fff',
  },
  catalogButtonLocked: {
    opacity: 0.35,
    cursor: 'not-allowed',
  },
  gradeButtons: {
    display: 'flex',
    gap: 4,
  },
  gradeButton: {
    flex: 1,
    padding: '4px',
    border: '1px solid #ddd',
    borderRadius: 4,
    background: '#fff',
    cursor: 'pointer',
    fontSize: 10,
    color: '#333',
  },
  gradeButtonActive: {
    borderColor: '#222',
    background: '#222',
    color: '#fff',
  },
};
