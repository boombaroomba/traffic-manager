import React from 'react';
import { GameMetrics, LevelConfig } from '../types';

interface HUDProps {
  metrics: GameMetrics;
  level: LevelConfig;
  isRunning: boolean;
  levelComplete: boolean;
  simulationSpeed: number;
  onToggleRun: () => void;
  onSpeedChange: (speed: number) => void;
}

export const HUD: React.FC<HUDProps> = ({
  metrics,
  level,
  isRunning,
  levelComplete,
  simulationSpeed,
  onToggleRun,
  onSpeedChange,
}) => {
  const targetText = level.targets.map(t => {
    if (t.type === 'deliver_count') {
      return `Deliver ${t.value} cars${t.timeLimit ? ` in ${t.timeLimit}s` : ''}`;
    }
    return `Avg delay < ${t.value}s${t.timeLimit ? ` for ${t.timeLimit}s` : ''}`;
  }).join(' | ');

  const progress = level.targets[0]?.type === 'deliver_count'
    ? Math.min(1, metrics.throughput / level.targets[0].value)
    : level.targets[0]?.timeLimit
      ? Math.min(1, metrics.elapsedTime / level.targets[0].timeLimit)
      : 0;

  return (
    <div style={styles.container}>
      <div style={styles.left}>
        <button onClick={onToggleRun} style={styles.playButton}>
          {isRunning ? '⏸' : '▶'}
        </button>
        <div style={styles.speedGroup}>
          {[1, 2, 4].map(s => (
            <button
              key={s}
              onClick={() => onSpeedChange(s)}
              style={{
                ...styles.speedButton,
                ...(simulationSpeed === s ? styles.speedButtonActive : {}),
              }}
            >
              {s}x
            </button>
          ))}
        </div>
        <div style={styles.time}>
          {Math.floor(metrics.elapsedTime)}s
        </div>
      </div>

      <div style={styles.center}>
        <div style={styles.metricsRow}>
          <div style={styles.metric}>
            <div style={styles.metricValue}>{metrics.throughput}</div>
            <div style={styles.metricLabel}>Delivered</div>
          </div>
          <div style={styles.metric}>
            <div style={styles.metricValue}>{metrics.averageDelay.toFixed(1)}s</div>
            <div style={styles.metricLabel}>Avg Delay</div>
          </div>
          <div style={styles.metric}>
            <div style={styles.metricValue}>{metrics.maxQueueLength}</div>
            <div style={styles.metricLabel}>Max Queue</div>
          </div>
          <div style={styles.metric}>
            <div style={styles.metricValue}>{metrics.totalCarsSpawned}</div>
            <div style={styles.metricLabel}>Spawned</div>
          </div>
        </div>
      </div>

      <div style={styles.right}>
        <div style={styles.target}>{targetText}</div>
        <div style={styles.progressBar}>
          <div
            style={{
              ...styles.progressFill,
              width: `${progress * 100}%`,
              background: levelComplete ? '#22aa44' : '#333',
            }}
          />
        </div>
        {levelComplete && (
          <div style={styles.complete}>Level Complete!</div>
        )}
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 56,
    padding: '0 16px',
    borderBottom: '1px solid #e0e0e0',
    background: '#fafafa',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    fontSize: 12,
  },
  left: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  playButton: {
    width: 32,
    height: 32,
    border: '1px solid #ddd',
    borderRadius: 4,
    background: '#fff',
    cursor: 'pointer',
    fontSize: 14,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  speedGroup: {
    display: 'flex',
    gap: 2,
  },
  speedButton: {
    padding: '4px 8px',
    border: '1px solid #ddd',
    borderRadius: 3,
    background: '#fff',
    cursor: 'pointer',
    fontSize: 10,
    color: '#666',
  },
  speedButtonActive: {
    borderColor: '#222',
    background: '#222',
    color: '#fff',
  },
  time: {
    fontSize: 13,
    fontWeight: 600,
    color: '#333',
    fontVariantNumeric: 'tabular-nums',
    marginLeft: 4,
  },
  center: {
    flex: 1,
    display: 'flex',
    justifyContent: 'center',
  },
  metricsRow: {
    display: 'flex',
    gap: 24,
  },
  metric: {
    textAlign: 'center' as const,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: 600,
    color: '#222',
    fontVariantNumeric: 'tabular-nums',
  },
  metricLabel: {
    fontSize: 9,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.5px',
    color: '#999',
  },
  right: {
    textAlign: 'right' as const,
    minWidth: 200,
  },
  target: {
    fontSize: 10,
    color: '#666',
    marginBottom: 4,
  },
  progressBar: {
    width: 200,
    height: 4,
    background: '#e0e0e0',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
    transition: 'width 0.3s ease',
  },
  complete: {
    fontSize: 11,
    fontWeight: 600,
    color: '#22aa44',
    marginTop: 2,
  },
};
