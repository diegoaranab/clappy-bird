import { AUTO, CANVAS, Game, Scale } from 'phaser';
import { BootScene } from './scenes/BootScene';
import { GameScene } from './scenes/GameScene';

const config: Phaser.Types.Core.GameConfig = {
    type: AUTO,
    width: 960,
    height: 540,
    parent: 'game-container',
    backgroundColor: '#87ceeb',
    scene: [BootScene, GameScene],
    scale: {
        mode: Scale.FIT,
        autoCenter: Scale.CENTER_BOTH
    }
};

const getRendererType = () => {
    if (typeof window === 'undefined') {
        return AUTO;
    }

    const renderer = new URLSearchParams(window.location.search).get('renderer');

    return renderer === 'canvas' ? CANVAS : AUTO;
};

const StartGame = (parent: string) => {
    return new Game({ ...config, type: getRendererType(), parent });
};

export default StartGame;
