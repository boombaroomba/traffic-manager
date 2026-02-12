import React from 'react';
import { GameState, Intersection, Road, TurnDirection, IntersectionControlType } from '../types';
import { ROAD_CATALOG } from '../data/roadCatalog';

interface InspectorProps {
  state: GameState;
  onRoadTypeChange: (roadId: string, newTypeId: string) => void;
  onIntersectionControlChange: (nodeId: string, type: IntersectionControlType) => void;
  onSignalTimingChange: (nodeId: string, phase1: number, phase2: number) => void;
  onTurnPermissionChange: (nodeId: string, edgeId: string, allowed: TurnDirection[]) => void;
  onDeleteRoad: (roadId: string) => void;
}

export const Inspector: React.FC<InspectorProps> = ({
  state,
  onRoadTypeChange,
  onIntersectionControlChange,
  onSignalTimingChange,
  onTurnPermissionChange,
  onDeleteRoad,
}) => {
  const selectedRoad = state.selectedRoadId
    ? state.roads.find(r => r.id === state.selectedRoadId)
    : null;

  const selectedIntersection = state.selectedIntersectionId
    ? state.intersections.find(i => i.nodeId === state.selectedIntersectionId)
    : null;

  if (!selectedRoad && !selectedIntersection) {
    return (
      <div style={styles.container}>
        <div style={styles.empty}>
          Click a road or intersection to inspect
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {selectedRoad && <RoadInspector
        road={selectedRoad}
        unlockedCatalogItems={state.level.unlockedCatalogItems}
        onTypeChange={typeId => onRoadTypeChange(selectedRoad.id, typeId)}
        onDelete={() => onDeleteRoad(selectedRoad.id)}
      />}
      {selectedIntersection && <IntersectionInspector
        intersection={selectedIntersection}
        state={state}
        onControlChange={type => onIntersectionControlChange(selectedIntersection.nodeId, type)}
        onTimingChange={(p1, p2) => onSignalTimingChange(selectedIntersection.nodeId, p1, p2)}
        onTurnChange={(edgeId, allowed) => onTurnPermissionChange(selectedIntersection.nodeId, edgeId, allowed)}
      />}
    </div>
  );
};

const RoadInspector: React.FC<{
  road: Road;
  unlockedCatalogItems: string[];
  onTypeChange: (typeId: string) => void;
  onDelete: () => void;
}> = ({ road, unlockedCatalogItems, onTypeChange, onDelete }) => {
  const roadType = ROAD_CATALOG[road.roadTypeId] || ROAD_CATALOG['two_lane'];
  const unlockedSet = new Set(unlockedCatalogItems);

  return (
    <div>
      <div style={styles.title}>Road</div>
      <div style={styles.field}>
        <span style={styles.fieldLabel}>Type</span>
        <span>{roadType.name}</span>
      </div>
      <div style={styles.field}>
        <span style={styles.fieldLabel}>Lanes</span>
        <span>{roadType.lanesPerDirection} each dir</span>
      </div>
      <div style={styles.field}>
        <span style={styles.fieldLabel}>Grade</span>
        <span>{road.grade === 0 ? 'Ground' : road.grade === 1 ? 'Bridge' : 'Tunnel'}</span>
      </div>
      <div style={styles.field}>
        <span style={styles.fieldLabel}>Cells</span>
        <span>{road.cells.length}</span>
      </div>
      <div style={{ marginTop: 8 }}>
        <div style={styles.fieldLabel}>Change Type</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3, marginTop: 4 }}>
          {Object.values(ROAD_CATALOG).map(rt => {
            const isUnlocked = unlockedSet.has(rt.id);
            const isActive = road.roadTypeId === rt.id;
            return (
              <button
                key={rt.id}
                onClick={() => isUnlocked && onTypeChange(rt.id)}
                disabled={!isUnlocked}
                style={{
                  ...styles.chip,
                  ...(isActive ? styles.chipActive : {}),
                  ...(isUnlocked ? {} : { opacity: 0.35, cursor: 'not-allowed' }),
                }}
              >
                {rt.name}
              </button>
            );
          })}
        </div>
      </div>
      <button onClick={onDelete} style={styles.deleteButton}>
        Delete Road
      </button>
    </div>
  );
};

const IntersectionInspector: React.FC<{
  intersection: Intersection;
  state: GameState;
  onControlChange: (type: IntersectionControlType) => void;
  onTimingChange: (p1: number, p2: number) => void;
  onTurnChange: (edgeId: string, allowed: TurnDirection[]) => void;
}> = ({ intersection, state, onControlChange, onTimingChange, onTurnChange }) => {
  const controlTypes: IntersectionControlType[] = ['none', 'stop', 'signal'];
  const hasSignalTool = state.level.unlockedTools.includes('intersection');
  const hasTurnTool = state.level.unlockedTools.includes('turn_restriction');

  return (
    <div>
      <div style={styles.title}>Intersection</div>

      {hasSignalTool && (
        <div style={styles.field}>
          <span style={styles.fieldLabel}>Control</span>
          <div style={styles.chipGroup}>
            {controlTypes.map(ct => (
              <button
                key={ct}
                onClick={() => onControlChange(ct)}
                style={{
                  ...styles.chip,
                  ...(intersection.controlType === ct ? styles.chipActive : {}),
                }}
              >
                {ct === 'none' ? 'None' : ct === 'stop' ? 'Stop' : 'Signal'}
              </button>
            ))}
          </div>
        </div>
      )}

      {intersection.controlType === 'signal' && (
        <div style={{ marginTop: 8 }}>
          <div style={styles.fieldLabel}>
            N/S Phase: {intersection.signalTiming.phase1Duration}s
          </div>
          <input
            type="range"
            min="3"
            max="30"
            step="1"
            value={intersection.signalTiming.phase1Duration}
            onChange={e =>
              onTimingChange(
                parseInt(e.target.value),
                intersection.signalTiming.phase2Duration
              )
            }
            style={styles.slider}
          />
          <div style={styles.fieldLabel}>
            E/W Phase: {intersection.signalTiming.phase2Duration}s
          </div>
          <input
            type="range"
            min="3"
            max="30"
            step="1"
            value={intersection.signalTiming.phase2Duration}
            onChange={e =>
              onTimingChange(
                intersection.signalTiming.phase1Duration,
                parseInt(e.target.value)
              )
            }
            style={styles.slider}
          />
        </div>
      )}

      {hasTurnTool && intersection.turnPermissions.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <div style={styles.fieldLabel}>Turn Restrictions</div>
          {intersection.turnPermissions.slice(0, 4).map((tp, idx) => (
            <div key={tp.fromEdgeId} style={styles.turnRow}>
              <span style={styles.turnLabel}>Approach {idx + 1}</span>
              <div style={styles.chipGroup}>
                {(['left', 'straight', 'right'] as TurnDirection[]).map(dir => {
                  const isAllowed = tp.allowed.includes(dir);
                  return (
                    <button
                      key={dir}
                      onClick={() => {
                        const newAllowed = isAllowed
                          ? tp.allowed.filter(d => d !== dir)
                          : [...tp.allowed, dir];
                        onTurnChange(tp.fromEdgeId, newAllowed);
                      }}
                      style={{
                        ...styles.turnChip,
                        ...(isAllowed ? styles.turnChipActive : {}),
                      }}
                    >
                      {dir === 'left' ? '\u2190' : dir === 'straight' ? '\u2191' : '\u2192'}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    width: 220,
    padding: '12px',
    borderLeft: '1px solid #e0e0e0',
    background: '#fafafa',
    overflowY: 'auto',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    fontSize: 12,
  },
  empty: {
    color: '#999',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 20,
  },
  title: {
    fontSize: 13,
    fontWeight: 600,
    marginBottom: 12,
    color: '#222',
  },
  field: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    fontSize: 11,
  },
  fieldLabel: {
    fontSize: 10,
    fontWeight: 600,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.5px',
    color: '#999',
    marginBottom: 4,
  },
  slider: {
    width: '100%',
    accentColor: '#333',
  },
  deleteButton: {
    marginTop: 12,
    width: '100%',
    padding: '6px',
    border: '1px solid #cc3333',
    borderRadius: 4,
    background: '#fff',
    color: '#cc3333',
    cursor: 'pointer',
    fontSize: 11,
  },
  chipGroup: {
    display: 'flex',
    gap: 2,
  },
  chip: {
    padding: '3px 8px',
    border: '1px solid #ddd',
    borderRadius: 3,
    background: '#fff',
    cursor: 'pointer',
    fontSize: 10,
    color: '#666',
  },
  chipActive: {
    borderColor: '#222',
    background: '#222',
    color: '#fff',
  },
  turnRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
    padding: '4px 0',
    borderBottom: '1px solid #eee',
  },
  turnLabel: {
    fontSize: 10,
    color: '#666',
  },
  turnChip: {
    width: 24,
    height: 24,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid #ddd',
    borderRadius: 3,
    background: '#fff',
    cursor: 'pointer',
    fontSize: 12,
    color: '#999',
    padding: 0,
  },
  turnChipActive: {
    borderColor: '#222',
    background: '#222',
    color: '#fff',
  },
};
