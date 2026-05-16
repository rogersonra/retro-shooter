import Phaser from 'phaser';

export class HUDScene extends Phaser.Scene {
  private healthPips: Phaser.GameObjects.Rectangle[] = [];
  private scoreText!: Phaser.GameObjects.Text;
  private levelText!: Phaser.GameObjects.Text;
  private waveText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'HUDScene' });
  }

  create(): void {
    const { width } = this.scale;

    // Health display
    this.add.text(16, 16, 'HP', {
      fontFamily: 'monospace',
      fontSize: '14px',
      color: '#e74c3c',
    });

    this.healthPips = [];
    for (let i = 0; i < 3; i++) {
      const pip = this.add.rectangle(44 + i * 22, 23, 16, 14, 0xe74c3c);
      this.healthPips.push(pip);
    }

    // Score
    this.scoreText = this.add.text(width - 16, 16, 'SCORE: 0', {
      fontFamily: 'monospace',
      fontSize: '18px',
      color: '#f1c40f',
    }).setOrigin(1, 0);

    // Level / Wave
    this.levelText = this.add.text(width / 2, 16, 'LEVEL 1', {
      fontFamily: 'monospace',
      fontSize: '18px',
      color: '#00d2d3',
    }).setOrigin(0.5, 0);

    this.waveText = this.add.text(width / 2, 38, 'WAVE 1', {
      fontFamily: 'monospace',
      fontSize: '14px',
      color: '#95a5a6',
    }).setOrigin(0.5, 0);

    // Listen for updates from GameScene
    const gameEvents = this.scene.get('GameScene').events;
    gameEvents.on('hud-score', (score: number) => {
      this.scoreText.setText(`SCORE: ${score}`);
    });
    gameEvents.on('hud-health', (hp: number) => {
      this.healthPips.forEach((p, i) => p.setVisible(i < hp));
    });
    gameEvents.on('hud-level', (level: number) => {
      this.levelText.setText(`LEVEL ${level}`);
    });
    gameEvents.on('hud-wave', (wave: number, total: number) => {
      this.waveText.setText(`WAVE ${wave} / ${total}`);
    });
  }
}
