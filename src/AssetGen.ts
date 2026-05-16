import Phaser from 'phaser';

export function generateAssets(scene: Phaser.Scene): void {
  const g = scene.add.graphics();

  // Background tile: dark grid
  g.fillStyle(0x1a1a2e);
  g.fillRect(0, 0, 64, 64);
  g.lineStyle(1, 0x252545, 1);
  g.strokeRect(0, 0, 64, 64);
  g.generateTexture('bg_tile', 64, 64);
  g.clear();

  // Player body: teal circle with forward notch
  g.fillStyle(0x00d2d3);
  g.fillCircle(16, 16, 14);
  g.fillStyle(0x0a2030);
  g.fillCircle(16, 16, 6);
  g.fillStyle(0x00d2d3);
  g.fillRect(14, 2, 4, 12);
  g.generateTexture('player_body', 32, 32);
  g.clear();

  // Gun barrel
  g.fillStyle(0x95a5a6);
  g.fillRect(0, 3, 20, 6);
  g.fillStyle(0x7f8c8d);
  g.fillRect(16, 2, 4, 8);
  g.generateTexture('player_gun', 20, 12);
  g.clear();

  // Enemy basic: red square with cross detail
  g.fillStyle(0xe74c3c);
  g.fillRect(2, 2, 24, 24);
  g.fillStyle(0xc0392b);
  g.fillRect(12, 2, 4, 24);
  g.fillRect(2, 12, 24, 4);
  g.generateTexture('enemy_basic', 28, 28);
  g.clear();

  // Enemy flanker: orange diamond
  g.fillStyle(0xe67e22);
  g.fillTriangle(10, 0, 20, 10, 10, 20);
  g.fillTriangle(10, 0, 0, 10, 10, 20);
  g.fillStyle(0xd35400);
  g.fillRect(8, 8, 4, 4);
  g.generateTexture('enemy_flanker', 20, 20);
  g.clear();

  // Enemy tank: purple heavy circle with gun
  g.fillStyle(0x8e44ad);
  g.fillCircle(20, 20, 18);
  g.fillStyle(0x6c3483);
  g.fillCircle(20, 20, 10);
  g.fillStyle(0x95a5a6);
  g.fillRect(18, 2, 6, 18);
  g.generateTexture('enemy_tank', 40, 40);
  g.clear();

  // Player bullet: bright yellow
  g.fillStyle(0xf1c40f);
  g.fillCircle(4, 4, 4);
  g.generateTexture('bullet_player', 8, 8);
  g.clear();

  // Enemy bullet: magenta
  g.fillStyle(0xe91e8c);
  g.fillCircle(3, 3, 3);
  g.generateTexture('bullet_enemy', 6, 6);
  g.clear();

  g.destroy();
}
