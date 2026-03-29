import { GameObjects, Input, Scene } from 'phaser';

export class GameScene extends Scene {
    private bird!: GameObjects.Container;

    private birdVelocityY = 0;

    private flapKey: Input.Keyboard.Key | null = null;

    private readonly gravity = 980;

    private readonly flapVelocity = -360;

    private readonly groundHeight = 96;

    private readonly birdWidth = 52;

    private readonly birdHeight = 38;

    private readonly birdStartXFactor = 0.28;

    private readonly topLimit = 40;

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

        const playAreaHeight = height - this.groundHeight;
        const centerX = width / 2;
        const birdX = width * this.birdStartXFactor;
        const birdY = playAreaHeight / 2;
        const groundTopY = height - this.groundHeight;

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
            .text(centerX, 92, 'Task 3 prototype: gravity and flap controls', {
                fontFamily: 'Arial, sans-serif',
                fontSize: '18px',
                color: '#eaf7ff'
            })
            .setName('scene-subtitle')
            .setOrigin(0.5);

        this.add.rectangle(centerX, playAreaHeight / 2, width - 96, playAreaHeight - 112)
            .setName('play-area-guide')
            .setStrokeStyle(2, guideColor, 0.12);

        this.add.rectangle(centerX, height - this.groundHeight / 2, width, this.groundHeight, groundColor)
            .setName('ground-strip')
            .setOrigin(0.5);

        this.add.rectangle(centerX, height - this.groundHeight, width, 12, grassColor)
            .setName('ground-grass')
            .setOrigin(0.5, 0);

        this.bird = this.add.container(birdX, birdY).setName('bird');
        this.bird.add([
            this.add.ellipse(0, 0, this.birdWidth, this.birdHeight, birdColor).setName('bird-body'),
            this.add.ellipse(-6, 2, 24, 18, birdWingColor).setName('bird-wing'),
            this.add.circle(12, -6, 4, 0xffffff).setName('bird-eye'),
            this.add.circle(13, -6, 2, 0x1f1f1f).setName('bird-pupil')
        ]);

        this.add
            .text(centerX, groundTopY - 56, 'Click, tap, or press Space to flap', {
                fontFamily: 'Arial, sans-serif',
                fontSize: '16px',
                color: '#21435f'
            })
            .setName('scene-instructions')
            .setOrigin(0.5);

        this.add
            .text(centerX, groundTopY - 28, 'Bird and ground are still placeholder visuals', {
                fontFamily: 'Arial, sans-serif',
                fontSize: '16px',
                color: '#21435f'
            })
            .setName('scene-note')
            .setOrigin(0.5);

        this.flapKey = this.input.keyboard?.addKey(Input.Keyboard.KeyCodes.SPACE) ?? null;
        this.input.on('pointerdown', this.flap, this);
    }

    update(_time: number, delta: number) {
        const deltaSeconds = delta / 1000;
        const { height } = this.scale;
        const groundTopY = height - this.groundHeight;
        const bottomLimit = groundTopY - this.birdHeight / 2;

        if (this.flapKey && Input.Keyboard.JustDown(this.flapKey)) {
            this.flap();
        }

        this.birdVelocityY += this.gravity * deltaSeconds;
        this.bird.y += this.birdVelocityY * deltaSeconds;

        if (this.bird.y < this.topLimit) {
            this.bird.y = this.topLimit;
            this.birdVelocityY = 0;
        } else if (this.bird.y > bottomLimit) {
            this.bird.y = bottomLimit;
            this.birdVelocityY = 0;
        }
    }

    private flap() {
        this.birdVelocityY = this.flapVelocity;
    }
}
