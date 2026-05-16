export type EnemyType = 'basic' | 'flanker' | 'tank';

export interface EnemyConfig {
  type: EnemyType;
  hp: number;
  speed: number;
  score: number;
  size: number;
  color: number;
  shootsBack: boolean;
  shootRange: number;
  shootCooldown: number;
}

export interface WaveConfig {
  count: number;
  types: EnemyType[];
}

export interface LevelConfig {
  level: number;
  waves: WaveConfig[];
  speedMultiplier: number;
}

export interface GameState {
  level: number;
  score: number;
  hiScore: number;
  health: number;
}

export const ENEMY_CONFIGS: Record<EnemyType, EnemyConfig> = {
  basic: {
    type: 'basic',
    hp: 1,
    speed: 90,
    score: 10,
    size: 14,
    color: 0xe74c3c,
    shootsBack: false,
    shootRange: 0,
    shootCooldown: 0,
  },
  flanker: {
    type: 'flanker',
    hp: 2,
    speed: 130,
    score: 20,
    size: 10,
    color: 0xe67e22,
    shootsBack: false,
    shootRange: 0,
    shootCooldown: 0,
  },
  tank: {
    type: 'tank',
    hp: 6,
    speed: 55,
    score: 50,
    size: 20,
    color: 0x8e44ad,
    shootsBack: true,
    shootRange: 280,
    shootCooldown: 2000,
  },
};

export function buildLevelConfig(level: number): LevelConfig {
  const speedMultiplier = 1.0 + (level - 1) * 0.15;
  const waves: WaveConfig[] = [];
  const waveCount = Math.min(2 + Math.floor((level - 1) / 2), 5);
  const baseCount = 4 + level;

  for (let w = 0; w < waveCount; w++) {
    const types: EnemyType[] = [];
    const count = baseCount + w;
    for (let i = 0; i < count; i++) {
      if (level >= 3 && i % 5 === 4) {
        types.push('tank');
      } else if (level >= 2 && i % 3 === 2) {
        types.push('flanker');
      } else {
        types.push('basic');
      }
    }
    waves.push({ count, types });
  }

  return { level, waves, speedMultiplier };
}
