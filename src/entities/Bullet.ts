import Phaser from 'phaser';

export class Bullet extends Phaser.Physics.Arcade.Sprite {
  private lifespan: number = 0;

  constructor(scene: Phaser.Scene, x: number, y: number, textureKey: string) {
    super(scene, x, y, textureKey);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setActive(false).setVisible(false);
  }

  fire(x: number, y: number, angle: number, speed: number): void {
    this.setPosition(x, y);
    this.setActive(true).setVisible(true);
    this.lifespan = 1800;
    (this.body as Phaser.Physics.Arcade.Body).reset(x, y);
    this.scene.physics.velocityFromAngle(angle, speed, (this.body as Phaser.Physics.Arcade.Body).velocity);
  }

  preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    if (!this.active) return;
    this.lifespan -= delta;
    const { width, height } = this.scene.scale;
    if (
      this.lifespan <= 0 ||
      this.x < -20 || this.x > width + 20 ||
      this.y < -20 || this.y > height + 20
    ) {
      this.setActive(false).setVisible(false);
    }
  }
}

export class BulletGroup extends Phaser.Physics.Arcade.Group {
  constructor(scene: Phaser.Scene, textureKey: string) {
    super(scene.physics.world, scene, { runChildUpdate: true });
    for (let i = 0; i < 30; i++) {
      const b = new Bullet(scene, 0, 0, textureKey);
      this.add(b, true);
      b.setActive(false).setVisible(false);
    }
  }

  fireBullet(x: number, y: number, angle: number, speed: number): void {
    const bullet = this.getFirstDead(false) as Bullet | null;
    if (bullet) {
      bullet.fire(x, y, angle, speed);
    }
  }
}
