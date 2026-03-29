import type { Game } from 'phaser';
import StartGame from './game/main';

declare global {
    interface Window {
        __CLAPPY_BIRD_GAME__?: Game;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const game = StartGame('game-container');

    window.__CLAPPY_BIRD_GAME__ = game;
});
