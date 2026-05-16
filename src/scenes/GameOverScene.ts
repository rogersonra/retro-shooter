import Phaser from 'phaser';

interface GameOverData {
  score: number;
}

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  create(data: GameOverData): void {
    const { width, height } = this.scale;
    const cx = width / 2;
    const cy = height / 2;

    // Update hi-score
    const prev = parseInt(localStorage.getItem('hiScore') ?? '0', 10);
    const hiScore = Math.max(prev, data.score);
    localStorage.setItem('hiScore', String(hiScore));

    this.add.tileSprite(0, 0, width, height, 'bg_tile').setOrigin(0);
    this.add.rectangle(cx, cy, width, height, 0x000000, 0.6);

    this.add.text(cx, cy - 100, 'GAME OVER', {
      fontFamily: 'monospace',
      fontSize: '56px',
      color: '#e74c3c',
      stroke: '#5b0000',
      strokeThickness: 6,
    }).setOrigin(0.5);

    this.add.text(cx, cy - 10, `SCORE: ${data.score}`, {
      fontFamily: 'monospace',
      fontSize: '28px',
      color: '#f1c40f',
    }).setOrigin(0.5);

    this.add.text(cx, cy + 40, `HI-SCORE: ${hiScore}`, {
      fontFamily: 'monospace',
      fontSize: '22px',
      color: '#ffffff',
    }).setOrigin(0.5);

    const restartBtn = this.add.text(cx, cy + 110, '[ PLAY AGAIN ]', {
      fontFamily: 'monospace',
      fontSize: '24px',
      color: '#00d2d3',
      backgroundColor: '#00000066',
      padding: { x: 16, y: 10 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    restartBtn.on('pointerover', () => restartBtn.setColor('#ffffff'));
    restartBtn.on('pointerout', () => restartBtn.setColor('#00d2d3'));
    restartBtn.on('pointerdown', () => {
      this.scene.start('MenuScene');
    });

    this.tweens.add({
      targets: restartBtn,
      alpha: 0.6,
      duration: 700,
      yoyo: true,
      repeat: -1,
    });
  }
}
