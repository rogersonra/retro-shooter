import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Enemy, spawnEnemy } from '../entities/Enemy';
import { BulletGroup } from '../entities/Bullet';
import { buildLevelConfig } from '../types';
import type { LevelConfig, WaveConfig } from '../types';

type ArcadeObj =
  | Phaser.Types.Physics.Arcade.GameObjectWithBody
  | Phaser.Physics.Arcade.Body
  | Phaser.Physics.Arcade.StaticBody
  | Phaser.Tilemaps.Tile;

interface SceneData {
  level: number;
  score: number;
  health: number;
}

export class GameScene extends Phaser.Scene {
  private player!: Player;
  private enemies!: Phaser.Physics.Arcade.Group;
  private enemyBullets!: BulletGroup;
  private particles!: Phaser.GameObjects.Particles.ParticleEmitter;

  private levelConfig!: LevelConfig;
  private currentWaveIndex: number = 0;
  private waveInProgress: boolean = false;
  private transitioning: boolean = false;

  private score: number = 0;
  private level: number = 1;
  private startHealth: number = 3;

  constructor() {
    super({ key: 'GameScene' });
  }

  init(data: SceneData): void {
    this.level = data.level ?? 1;
    this.score = data.score ?? 0;
    this.startHealth = data.health ?? 3;
    this.currentWaveIndex = 0;
    this.waveInProgress = false;
    this.transitioning = false;
  }

  create(): void {
    const { width, height } = this.scale;

    this.add.tileSprite(0, 0, width, height, 'bg_tile').setOrigin(0);

    this.enemyBullets = new BulletGroup(this, 'bullet_enemy');
    this.enemies = this.physics.add.group({ runChildUpdate: false });

    this.player = new Player(this, width / 2, height / 2);
    this.player.hp = this.startHealth;

    this.particles = this.add.particles(0, 0, 'bullet_player', {
      speed: { min: 60, max: 200 },
      scale: { start: 1.2, end: 0 },
      lifespan: 400,
      emitting: false,
    });

    this.physics.add.overlap(
      this.player.bullets,
      this.enemies,
      this.onBulletHitsEnemy,
      undefined,
      this
    );

    this.physics.add.overlap(
      this.enemyBullets,
      this.player,
      this.onEnemyBulletHitsPlayer,
      undefined,
      this
    );

    this.physics.add.overlap(
      this.enemies,
      this.player,
      this.onEnemyTouchesPlayer,
      undefined,
      this
    );

    this.levelConfig = buildLevelConfig(this.level);

    this.scene.launch('HUDScene');
    this.emitHUD();

    this.time.delayedCall(600, () => this.startWave());
  }

  private startWave(): void {
    if (this.transitioning) return;

    const wave: WaveConfig = this.levelConfig.waves[this.currentWaveIndex];
    this.waveInProgress = true;

    this.events.emit('hud-wave', this.currentWaveIndex + 1, this.levelConfig.waves.length);

    wave.types.forEach((type, i) => {
      this.time.delayedCall(i * 220, () => {
        if (!this.scene.isActive('GameScene') || this.transitioning) return;
        spawnEnemy(this, this.enemies, type, this.levelConfig.speedMultiplier, this.enemyBullets);
      });
    });
  }

  private emitHUD(): void {
    this.events.emit('hud-score', this.score);
    this.events.emit('hud-health', this.player.hp);
    this.events.emit('hud-level', this.level);
    this.events.emit('hud-wave', this.currentWaveIndex + 1, this.levelConfig?.waves.length ?? 1);
  }

  private onBulletHitsEnemy(bulletObj: ArcadeObj, enemyObj: ArcadeObj): void {
    const bullet = bulletObj as Phaser.Physics.Arcade.Sprite;
    const enemy = enemyObj as unknown as Enemy;

    bullet.setActive(false).setVisible(false);
    this.particles.emitParticleAt(enemy.x, enemy.y, 10);

    if (enemy.hit(1)) {
      this.score += enemy.scoreValue;
      this.events.emit('hud-score', this.score);
      this.spawnExplosion(enemy.x, enemy.y);
      enemy.destroy();
      this.checkWaveComplete();
    }
  }

  private onEnemyBulletHitsPlayer(_playerObj: ArcadeObj, bulletObj: ArcadeObj): void {
    const bullet = bulletObj as Phaser.Physics.Arcade.Sprite;
    const now = this.time.now;
    if (!this.player.isInvincible(now)) {
      bullet.setActive(false).setVisible(false);
      this.applyDamageToPlayer(now);
    }
  }

  private onEnemyTouchesPlayer(enemyObj: ArcadeObj, _playerObj: ArcadeObj): void {
    const enemy = enemyObj as unknown as Enemy;
    const now = this.time.now;
    if (!this.player.isInvincible(now)) {
      this.applyDamageToPlayer(now);
      enemy.destroy();
      this.checkWaveComplete();
    }
  }

  private applyDamageToPlayer(now: number): void {
    if (this.player.takeDamage(now)) {
      this.cameras.main.shake(200, 0.012);
      this.events.emit('hud-health', this.player.hp);
      if (this.player.hp <= 0) {
        this.endGame();
      }
    }
  }

  private spawnExplosion(x: number, y: number): void {
    const em = this.add.particles(x, y, 'bullet_player', {
      speed: { min: 80, max: 260 },
      scale: { start: 1.6, end: 0 },
      lifespan: 500,
      emitting: false,
    });
    em.emitParticle(18);
    this.time.delayedCall(600, () => em.destroy());
  }

  private checkWaveComplete(): void {
    if (!this.waveInProgress || this.transitioning) return;
    const living = (this.enemies.getChildren() as Enemy[]).filter(e => e.active).length;
    if (living > 0) return;

    this.waveInProgress = false;
    this.currentWaveIndex++;

    if (this.currentWaveIndex >= this.levelConfig.waves.length) {
      this.transitioning = true;
      this.time.delayedCall(800, () => {
        this.scene.stop('HUDScene');
        this.scene.start('LevelTransitionScene', {
          level: this.level + 1,
          score: this.score,
          health: Math.min(this.player.hp + 1, 3),
        });
      });
    } else {
      this.time.delayedCall(1200, () => this.startWave());
    }
  }

  private endGame(): void {
    this.transitioning = true;
    this.player.setActive(false);
    this.time.delayedCall(1200, () => {
      this.scene.stop('HUDScene');
      this.scene.start('GameOverScene', { score: this.score });
    });
  }

  update(time: number, delta: number): void {
    if (this.transitioning) return;

    this.player.update(time, delta);

    (this.enemies.getChildren() as Enemy[]).forEach(e => {
      if (e.active) e.updateAI(time, this.player.x, this.player.y);
    });
  }
}
