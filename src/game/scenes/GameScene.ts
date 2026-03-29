import { Scene } from 'phaser';

export class GameScene extends Scene {
    constructor() {
        super('GameScene');
    }

    create() {
        const { width, height } = this.scale;

        const skyColor = 0x87ceeb;
        const groundColor = 0x8b6b3f;
        const grassColor = 0x6fcf4f;
        const guideColor = 0xffffff;
        const birdColor = 0xffd54f;
        const birdWingColor = 0xf39c12;

        const groundHeight = 96;
        const playAreaHeight = height - groundHeight;
        const centerX = width / 2;
        const birdX = width * 0.28;
        const birdY = playAreaHeight / 2;
        const birdWidth = 52;
        const birdHeight = 38;

        this.cameras.main.setBackgroundColor(skyColor);

        this.add
            .text(centerX, 56, 'Clappy Bird', {
                fontFamily: 'Arial, sans-serif',
                fontSize: '40px',
                color: '#ffffff'
            })
            .setName('scene-title')
            .setOrigin(0.5);

        this.add
            .text(centerX, 92, 'Task 2 foundation: static placeholder playfield', {
                fontFamily: 'Arial, sans-serif',
                fontSize: '18px',
                color: '#eaf7ff'
            })
            .setName('scene-subtitle')
            .setOrigin(0.5);

        this.add.rectangle(centerX, playAreaHeight / 2, width - 96, playAreaHeight - 112)
            .setName('play-area-guide')
            .setStrokeStyle(2, guideColor, 0.12);

        this.add.rectangle(centerX, height - groundHeight / 2, width, groundHeight, groundColor)
            .setName('ground-strip')
            .setOrigin(0.5);

        this.add.rectangle(centerX, height - groundHeight, width, 12, grassColor)
            .setName('ground-grass')
            .setOrigin(0.5, 0);

        this.add.ellipse(birdX, birdY, birdWidth, birdHeight, birdColor)
            .setName('bird-body');
        this.add.ellipse(birdX - 6, birdY + 2, 24, 18, birdWingColor)
            .setName('bird-wing');
        this.add.circle(birdX + 12, birdY - 6, 4, 0xffffff)
            .setName('bird-eye');
        this.add.circle(birdX + 13, birdY - 6, 2, 0x1f1f1f)
            .setName('bird-pupil');

        this.add
            .text(centerX, height - groundHeight - 28, 'Bird and ground are placeholders only', {
                fontFamily: 'Arial, sans-serif',
                fontSize: '16px',
                color: '#21435f'
            })
            .setName('scene-note')
            .setOrigin(0.5);
    }
}
