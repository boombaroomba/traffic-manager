import React from 'react';
import { LevelConfig } from '../types';
import { LEVELS } from '../data/levels';

interface LevelControlsProps {
  currentLevel: LevelConfig;
  levelComplete: boolean;
  onLevelChange: (levelId: number) => void;
  onRestart: () => void;
}

export const LevelControls: React.FC<LevelControlsProps> = ({
  currentLevel,
  levelComplete,
  onLevelChange,
  onRestart,
}) => {
  const currentIndex = LEVELS.findIndex(l => l.id === currentLevel.id);
  const hasNext = currentIndex < LEVELS.length - 1;

  return (
    <div style={styles.container}>
      <select
        value={currentLevel.id}
        onChange={e => onLevelChange(parseInt(e.target.value))}
        style={styles.select}
      >
        {LEVELS.map(level => (
          <option key={level.id} value={level.id}>
            L{level.id}: {level.name}
          </option>
        ))}
      </select>
      <button onClick={onRestart} style={styles.button}>
        Restart
      </button>
      <button
        onClick={() => hasNext && onLevelChange(LEVELS[currentIndex + 1].id)}
        disabled={!levelComplete || !hasNext}
        style={{
          ...styles.button,
          ...(levelComplete && hasNext ? styles.buttonHighlight : {}),
          ...(!levelComplete || !hasNext ? styles.buttonDisabled : {}),
        }}
      >
        Next Level
      </button>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '8px 12px',
    borderBottom: '1px solid #e0e0e0',
    background: '#fafafa',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  select: {
    padding: '4px 8px',
    border: '1px solid #ddd',
    borderRadius: 4,
    background: '#fff',
    fontSize: 12,
    color: '#333',
    cursor: 'pointer',
  },
  button: {
    padding: '4px 12px',
    border: '1px solid #ddd',
    borderRadius: 4,
    background: '#fff',
    cursor: 'pointer',
    fontSize: 11,
    color: '#333',
  },
  buttonHighlight: {
    borderColor: '#22aa44',
    color: '#22aa44',
    fontWeight: 600,
  },
  buttonDisabled: {
    opacity: 0.4,
    cursor: 'not-allowed',
  },
};
