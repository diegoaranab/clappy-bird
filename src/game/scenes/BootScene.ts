import { Scene } from 'phaser';

export class BootScene extends Scene {
    constructor() {
        super('BootScene');
    }

    create() {
        const { width, height } = this.scale;

        this.cameras.main.setBackgroundColor('#1f355e');

        this.add
            .text(width / 2, height / 2, 'Clappy Bird\nTask 1 scaffold ready', {
                fontFamily: 'Arial, sans-serif',
                fontSize: '32px',
                align: 'center',
                color: '#f5f7ff'
            })
            .setOrigin(0.5);
    }
}
