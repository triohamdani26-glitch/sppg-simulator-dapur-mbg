import Phaser from 'phaser';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { StatusBar } from '@capacitor/status-bar';
import { BootScene } from './scenes/BootScene';
import { MainMenuScene } from './scenes/MainMenuScene';
import { VisualTestScene } from './scenes/VisualTestScene';
import { GameScene } from './scenes/GameScene';
import { saveManager } from './engine/SaveManager';

async function setupMobileNativeLifecycle(game: Phaser.Game) {
  if (Capacitor.isNativePlatform()) {
    try {
      await StatusBar.hide();
    } catch { /* ignore */ }
  }

  const pauseAndAutoSave = () => {
    const gs = game.scene.getScene('GameScene') as GameScene | undefined;
    if (gs && gs.scene.isActive() && gs.sim) {
      // Pause simulation cleanly without any penalty when entering background
      if (gs.sim.state.speed !== 0) {
        gs.sim.setSpeed(0);
      }
      saveManager.saveSlot(gs.sim.state.slotId, gs.sim.state);
    }
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseAndAutoSave();
  });

  if (Capacitor.isNativePlatform()) {
    App.addListener('appStateChange', ({ isActive }) => {
      if (!isActive) pauseAndAutoSave();
    });

    // Android Hardware Back Button support
    App.addListener('backButton', () => {
      const gs = game.scene.getScene('GameScene') as GameScene | undefined;
      if (gs && gs.scene.isActive() && gs.hud) {
        if (gs.hud.handleBackPress()) return;
      }
      const vt = game.scene.getScene('VisualTestScene');
      if (vt && vt.scene.isActive()) {
        vt.scene.start('MainMenuScene');
        return;
      }
      App.minimizeApp();
    });
  }
}

export function startGame() {
  const settings = saveManager.loadSettings();

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.WEBGL,
    parent: 'phaser-container',
    backgroundColor: '#0b1526',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: window.innerWidth || 1280,
      height: window.innerHeight || 720,
    },
    render: {
      antialias: true,
      powerPreference: 'high-performance',
      roundPixels: false,
    },
    fps: {
      target: settings.targetFps,
      smoothStep: true,
    },
    scene: [BootScene, MainMenuScene, VisualTestScene, GameScene],
  };

  const game = new Phaser.Game(config);
  setupMobileNativeLifecycle(game);
  return game;
}

startGame();
