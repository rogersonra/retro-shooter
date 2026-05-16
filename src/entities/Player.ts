import Phaser from 'phaser';
import { BulletGroup } from './Bullet';

const SPEED = 180;
const SHOOT_COOLDOWN = 200;
const INVINCIBILITY_DURATION = 1200;

export class Player extends Phaser.Physics.Arcade.Sprite {
  readonly bullets: BulletGroup;
  private gunImage: Phaser.GameObjects.Image;
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd: Record<string, Phaser.Input.Keyboard.Key>;
  private lastShot: number = 0;
  private invincibleUntil: number = 0;
  hp: number = 3;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'player_body');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setCollideWorldBounds(true);
    body.setSize(26, 26);

    this.gunImage = scene.add.image(x, y, 'player_gun').setOrigin(0, 0.5).setDepth(1);

    this.cursors = scene.input.keyboard!.createCursorKeys();
    this.wasd = {
      up: scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down: scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left: scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };

    this.bullets = new BulletGroup(scene, 'bullet_player');
  }

  update(time: number, _delta: number): void {
    if (!this.active) return;

    const body = this.body as Phaser.Physics.Arcade.Body;
    let vx = 0;
    let vy = 0;

    if (this.cursors.left.isDown || this.wasd['left'].isDown) vx = -SPEED;
    else if (this.cursors.right.isDown || this.wasd['right'].isDown) vx = SPEED;
    if (this.cursors.up.isDown || this.wasd['up'].isDown) vy = -SPEED;
    else if (this.cursors.down.isDown || this.wasd['down'].isDown) vy = SPEED;

    if (vx !== 0 && vy !== 0) { vx *= 0.707; vy *= 0.707; }
    body.setVelocity(vx, vy);

    const pointer = this.scene.input.activePointer;
    const angle = Phaser.Math.Angle.Between(this.x, this.y, pointer.worldX, pointer.worldY);
    this.setRotation(angle + Math.PI / 2);

    this.gunImage.setPosition(this.x, this.y);
    this.gunImage.setRotation(angle);

    if (pointer.isDown && time > this.lastShot + SHOOT_COOLDOWN) {
      const offsetX = Math.cos(angle) * 22;
      const offsetY = Math.sin(angle) * 22;
      this.bullets.fireBullet(
        this.x + offsetX,
        this.y + offsetY,
        Phaser.Math.RadToDeg(angle),
        620
      );
      this.lastShot = time;
    }
  }

  takeDamage(time: number): boolean {
    if (time < this.invincibleUntil) return false;
    this.hp -= 1;
    this.invincibleUntil = time + INVINCIBILITY_DURATION;
    this.setTint(0xff4444);
    this.scene.tweens.add({
      targets: this,
      alpha: { from: 0.4, to: 1 },
      duration: 120,
      yoyo: true,
      repeat: 4,
      onComplete: () => { this.clearTint(); this.setAlpha(1); },
    });
    return true;
  }

  isInvincible(time: number): boolean {
    return time < this.invincibleUntil;
  }

  destroy(fromScene?: boolean): void {
    this.gunImage.destroy();
    super.destroy(fromScene);
  }
}
