import Phaser from 'phaser';
import { ENEMY_CONFIGS } from '../types';
import type { EnemyType } from '../types';
import { BulletGroup } from './Bullet';

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  readonly enemyType: EnemyType;
  hp: number;
  readonly scoreValue: number;
  private speed: number;
  private flankerOffset: number;
  private nextShot: number = 0;
  private readonly sharedBullets: BulletGroup | null;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    type: EnemyType,
    speedMultiplier: number,
    sharedBullets: BulletGroup | null
  ) {
    const cfg = ENEMY_CONFIGS[type];
    const textureKey =
      type === 'basic' ? 'enemy_basic' :
      type === 'flanker' ? 'enemy_flanker' : 'enemy_tank';

    super(scene, x, y, textureKey);

    this.enemyType = type;
    this.hp = cfg.hp;
    this.scoreValue = cfg.score;
    this.speed = cfg.speed * speedMultiplier;
    this.flankerOffset = (Math.random() > 0.5 ? 1 : -1) * Phaser.Math.Between(60, 120);
    this.sharedBullets = sharedBullets;

    scene.add.existing(this);
    scene.physics.add.existing(this);
    (this.body as Phaser.Physics.Arcade.Body).setCollideWorldBounds(false);
  }

  updateAI(time: number, targetX: number, targetY: number): void {
    if (!this.active) return;

    const body = this.body as Phaser.Physics.Arcade.Body;
    let angle = Phaser.Math.Angle.Between(this.x, this.y, targetX, targetY);

    if (this.enemyType === 'flanker') {
      angle += this.flankerOffset * 0.005;
    }

    if (this.enemyType === 'tank') {
      const dist = Phaser.Math.Distance.Between(this.x, this.y, targetX, targetY);
      if (dist < ENEMY_CONFIGS.tank.shootRange) {
        body.setVelocity(0, 0);
        if (time > this.nextShot && this.sharedBullets) {
          this.sharedBullets.fireBullet(this.x, this.y, Phaser.Math.RadToDeg(angle), 250);
          this.nextShot = time + ENEMY_CONFIGS.tank.shootCooldown;
        }
        this.setRotation(angle + Math.PI / 2);
        return;
      }
    }

    this.scene.physics.velocityFromAngle(Phaser.Math.RadToDeg(angle), this.speed, body.velocity);
    this.setRotation(angle + Math.PI / 2);
  }

  hit(damage: number = 1): boolean {
    this.hp -= damage;
    this.setTint(0xffffff);
    this.scene.time.delayedCall(80, () => { if (this.active) this.clearTint(); });
    return this.hp <= 0;
  }
}

export function spawnEnemy(
  scene: Phaser.Scene,
  group: Phaser.Physics.Arcade.Group,
  type: EnemyType,
  speedMultiplier: number,
  sharedBullets: BulletGroup | null
): Enemy {
  const { width, height } = scene.scale;
  const edge = Phaser.Math.Between(0, 3);
  let x: number, y: number;

  switch (edge) {
    case 0:  x = Phaser.Math.Between(0, width); y = -30; break;
    case 1:  x = Phaser.Math.Between(0, width); y = height + 30; break;
    case 2:  x = -30; y = Phaser.Math.Between(0, height); break;
    default: x = width + 30; y = Phaser.Math.Between(0, height); break;
  }

  const enemy = new Enemy(scene, x, y, type, speedMultiplier, sharedBullets);
  group.add(enemy);
  return enemy;
}
