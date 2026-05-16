import Phaser from 'phaser';
import { generateAssets } from '../AssetGen';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  preload(): void {
    generateAssets(this);
  }

  create(): void {
    const { width, height } = this.scale;
    const cx = width / 2;
    const cy = height / 2;

    // Background
    this.add.tileSprite(0, 0, width, height, 'bg_tile').setOrigin(0);

    // Title
    const title = this.add.text(cx, cy - 120, 'RETRO SHOOTER', {
      fontFamily: 'monospace',
      fontSize: '52px',
      color: '#00d2d3',
      stroke: '#003d3e',
      strokeThickness: 6,
      shadow: { offsetX: 3, offsetY: 3, color: '#001a2e', blur: 0, fill: true },
    }).setOrigin(0.5);

    this.tweens.add({
      targets: title,
      y: cy - 110,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Hi-score
    const hiScore = parseInt(localStorage.getItem('hiScore') ?? '0', 10);
    this.add.text(cx, cy - 40, `HI-SCORE: ${hiScore}`, {
      fontFamily: 'monospace',
      fontSize: '22px',
      color: '#f1c40f',
    }).setOrigin(0.5);

    // Start prompt
    const startText = this.add.text(cx, cy + 40, 'CLICK OR PRESS ENTER TO START', {
      fontFamily: 'monospace',
      fontSize: '20px',
      color: '#ffffff',
    }).setOrigin(0.5);

    this.tweens.add({
      targets: startText,
      alpha: 0,
      duration: 600,
      yoyo: true,
      repeat: -1,
    });

    // Controls hint
    this.add.text(cx, height - 60, 'WASD / ARROWS: Move   MOUSE: Aim   CLICK: Shoot', {
      fontFamily: 'monospace',
      fontSize: '14px',
      color: '#7f8c8d',
    }).setOrigin(0.5);

    // Start on click or Enter
    const startGame = (): void => {
      this.scene.start('GameScene', { level: 1, score: 0, health: 3 });
    };
    this.input.once('pointerdown', startGame);
    this.input.keyboard!.once('keydown-ENTER', startGame);
  }
}
