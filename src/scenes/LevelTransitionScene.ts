import Phaser from 'phaser';

interface TransitionData {
  level: number;
  score: number;
  health: number;
}

export class LevelTransitionScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LevelTransitionScene' });
  }

  create(data: TransitionData): void {
    const { width, height } = this.scale;
    const cx = width / 2;
    const cy = height / 2;

    this.add.rectangle(cx, cy, width, height, 0x000000, 0.7);

    const levelText = this.add.text(cx, cy - 60, `LEVEL ${data.level - 1} COMPLETE!`, {
      fontFamily: 'monospace',
      fontSize: '40px',
      color: '#00d2d3',
      stroke: '#003d3e',
      strokeThickness: 4,
    }).setOrigin(0.5).setScale(0);

    this.tweens.add({
      targets: levelText,
      scaleX: 1,
      scaleY: 1,
      duration: 400,
      ease: 'Back.easeOut',
    });

    this.add.text(cx, cy + 10, `SCORE: ${data.score}`, {
      fontFamily: 'monospace',
      fontSize: '24px',
      color: '#f1c40f',
    }).setOrigin(0.5);

    const nextText = this.add.text(cx, cy + 60, `GET READY FOR LEVEL ${data.level}...`, {
      fontFamily: 'monospace',
      fontSize: '18px',
      color: '#ffffff',
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({
      targets: nextText,
      alpha: 1,
      delay: 800,
      duration: 400,
    });

    // Auto-advance after 2.5s or on click
    const advance = (): void => {
      this.scene.stop('HUDScene');
      this.scene.start('GameScene', data);
    };

    this.time.delayedCall(2500, advance);
    this.input.once('pointerdown', advance);
  }
}
