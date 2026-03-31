import { GameObjects, Geom, Input, Math as PhaserMath, Scene } from 'phaser';

type PipePair = {
    x: number;
    topPipe: GameObjects.Rectangle;
    bottomPipe: GameObjects.Rectangle;
    scored: boolean;
};

export class GameScene extends Scene {
    private static readonly BEST_SCORE_STORAGE_KEY = 'clappy-bird-best-score';

    private bird!: GameObjects.Container;

    private pipePairs: PipePair[] = [];

    private scoreText!: GameObjects.Text;

    private bestScoreText!: GameObjects.Text;

    private sceneDimmer!: GameObjects.Rectangle;

    private gameOverPanel!: GameObjects.Rectangle;

    private gameOverLabel!: GameObjects.Text;

    private restartLabel!: GameObjects.Text;

    private startPrompt!: GameObjects.Text;

    private birdVelocityY = 0;

    private score = 0;

    private bestScore = 0;

    private hasStarted = false;

    private isGameOver = false;

    private isAwaitingInputRelease = true;

    private gameOverTransitionMs = 0;

    private flapKey: Input.Keyboard.Key | null = null;

    private readonly gravity = 980;

    private readonly flapVelocity = -360;

    private readonly groundHeight = 96;

    private readonly birdWidth = 52;

    private readonly birdHeight = 38;

    private readonly birdStartXFactor = 0.28;

    private readonly topLimit = 40;

    private readonly pipeSpeed = 180;

    private readonly pipeWidth = 84;

    private readonly pipeGapSize = 180;

    private readonly pipeSpacing = 280;

    private readonly pipeSpawnX = 1040;

    private readonly pipeGapSafeTop = 56;

    private readonly pipeGapSafeBottom = 56;

    private readonly pipePairCount = 4;

    private readonly scorePanelX = 24;

    private readonly scorePanelY = 20;

    private readonly scorePanelWidth = 180;

    private readonly scorePanelHeight = 92;

    private readonly overlayWidth = 360;

    private readonly overlayHeight = 140;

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

        this.pipePairs = [];
        this.birdVelocityY = 0;
        this.score = 0;
        this.bestScore = this.loadBestScore();
        this.hasStarted = false;
        this.isGameOver = false;
        this.isAwaitingInputRelease = true;
        this.gameOverTransitionMs = 0;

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
            .text(centerX, 92, 'Task 6 polish pass: idle start and presentation cleanup', {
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

        this.createInitialPipePairs();
        this.createHud();
        this.createGameOverOverlay(centerX, playAreaHeight / 2, width, height);

        this.startPrompt = this.add
            .text(centerX, groundTopY - 56, 'Click, tap, or press Space to start', {
                fontFamily: 'Arial, sans-serif',
                fontSize: '18px',
                color: '#ffffff',
                stroke: '#21435f',
                strokeThickness: 5,
                align: 'center'
            })
            .setName('start-prompt')
            .setOrigin(0.5)
            .setDepth(12);

        this.add
            .text(centerX, groundTopY - 28, 'Placeholder-only polish: idle start, tilt, and clearer HUD', {
                fontFamily: 'Arial, sans-serif',
                fontSize: '15px',
                color: '#21435f'
            })
            .setName('scene-note')
            .setOrigin(0.5);

        this.tweens.add({
            targets: this.startPrompt,
            alpha: 0.45,
            duration: 700,
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: -1
        });

        this.flapKey = this.input.keyboard?.addKey(Input.Keyboard.KeyCodes.SPACE) ?? null;
        this.input.on('pointerdown', this.handleActionInput, this);
        this.events.once('shutdown', this.handleShutdown, this);
    }

    update(_time: number, delta: number) {
        const deltaSeconds = delta / 1000;
        const { height } = this.scale;
        const groundTopY = height - this.groundHeight;
        const bottomLimit = groundTopY - this.birdHeight / 2;

        if (this.isAwaitingInputRelease) {
            const isPointerDown = this.input.activePointer?.isDown ?? false;
            const isSpaceDown = this.flapKey?.isDown ?? false;

            if (!isPointerDown && !isSpaceDown) {
                this.isAwaitingInputRelease = false;
            }
        }

        if (!this.isAwaitingInputRelease && this.flapKey && Input.Keyboard.JustDown(this.flapKey)) {
            this.handleActionInput();
        }

        if (!this.hasStarted) {
            this.updateBirdRotation(deltaSeconds, -6);
            return;
        }

        if (this.isGameOver) {
            if (this.gameOverTransitionMs > 0) {
                this.gameOverTransitionMs = Math.max(0, this.gameOverTransitionMs - delta);
                this.birdVelocityY += this.gravity * 1.05 * deltaSeconds;
                this.bird.y = Math.min(bottomLimit, this.bird.y + this.birdVelocityY * deltaSeconds);
                this.updateBirdRotation(deltaSeconds, 32);
                this.updatePipePairs(deltaSeconds * 0.2);
            }

            return;
        }

        this.birdVelocityY += this.gravity * deltaSeconds;
        this.bird.y += this.birdVelocityY * deltaSeconds;

        if (this.bird.y < this.topLimit) {
            this.bird.y = this.topLimit;
            this.birdVelocityY = 0;
        } else if (this.bird.y >= bottomLimit) {
            this.bird.y = bottomLimit;
            this.endRun();
            return;
        }

        this.updateBirdRotation(deltaSeconds);
        this.updatePipePairs(deltaSeconds);
        if (this.hasPipeCollision()) {
            this.endRun();
            return;
        }

        this.updateScore();
    }

    private handleActionInput() {
        if (this.isAwaitingInputRelease) {
            return;
        }

        if (this.isGameOver) {
            this.scene.restart();
            return;
        }

        if (!this.hasStarted) {
            this.startRun();
        }

        this.flap();
    }

    private startRun() {
        this.hasStarted = true;
        this.tweens.killTweensOf(this.startPrompt);
        this.tweens.add({
            targets: this.startPrompt,
            alpha: 0,
            duration: 120,
            ease: 'Quad.easeOut',
            onComplete: () => {
                this.startPrompt.setVisible(false);
            }
        });
    }

    private flap() {
        this.birdVelocityY = this.flapVelocity;
    }

    private createInitialPipePairs() {
        for (let index = 0; index < this.pipePairCount; index += 1) {
            const pairX = this.pipeSpawnX + index * this.pipeSpacing;
            this.pipePairs.push(this.createPipePair(index, pairX));
        }
    }

    private createPipePair(index: number, x: number) {
        const pipeColor = 0x4caf50;
        const pipeShadeColor = 0x2e7d32;
        const topPipe = this.add
            .rectangle(x, 0, this.pipeWidth, 10, pipeColor)
            .setName(`pipe-top-${index}`)
            .setStrokeStyle(4, pipeShadeColor);
        const bottomPipe = this.add
            .rectangle(x, 0, this.pipeWidth, 10, pipeColor)
            .setName(`pipe-bottom-${index}`)
            .setStrokeStyle(4, pipeShadeColor);

        const pair: PipePair = {
            x,
            topPipe,
            bottomPipe,
            scored: false
        };

        this.resetPipePair(pair, x);

        return pair;
    }

    private updatePipePairs(deltaSeconds: number) {
        if (this.pipePairs.length === 0) {
            return;
        }

        const movement = this.pipeSpeed * deltaSeconds;
        let rightmostPipeX = Math.max(...this.pipePairs.map((pair) => pair.x));

        for (const pair of this.pipePairs) {
            pair.x -= movement;
            pair.topPipe.x = pair.x;
            pair.bottomPipe.x = pair.x;

            if (pair.x + this.pipeWidth / 2 < 0) {
                rightmostPipeX += this.pipeSpacing;
                this.resetPipePair(pair, rightmostPipeX);
            }
        }
    }

    private resetPipePair(pair: PipePair, x: number) {
        const { height } = this.scale;
        const groundTopY = height - this.groundHeight;
        const gapCenterY = this.getRandomGapCenterY(groundTopY);
        const gapTopY = gapCenterY - this.pipeGapSize / 2;
        const gapBottomY = gapCenterY + this.pipeGapSize / 2;
        const topPipeHeight = gapTopY;
        const bottomPipeHeight = groundTopY - gapBottomY;

        pair.x = x;
        pair.scored = false;

        pair.topPipe.setPosition(x, topPipeHeight / 2).setSize(this.pipeWidth, topPipeHeight);
        pair.bottomPipe
            .setPosition(x, gapBottomY + bottomPipeHeight / 2)
            .setSize(this.pipeWidth, bottomPipeHeight);
    }

    private getRandomGapCenterY(groundTopY: number) {
        const minimumGapCenterY = this.pipeGapSafeTop + this.pipeGapSize / 2;
        const maximumGapCenterY = groundTopY - this.pipeGapSafeBottom - this.pipeGapSize / 2;

        return PhaserMath.Between(minimumGapCenterY, maximumGapCenterY);
    }

    private createHud() {
        this.add
            .rectangle(
                this.scorePanelX,
                this.scorePanelY,
                this.scorePanelWidth,
                this.scorePanelHeight,
                0x14324a,
                0.26
            )
            .setName('hud-panel')
            .setOrigin(0, 0)
            .setStrokeStyle(2, 0xffffff, 0.2)
            .setDepth(9);

        this.add
            .text(this.scorePanelX + 16, this.scorePanelY + 12, 'SCORE', {
                fontFamily: 'Arial, sans-serif',
                fontSize: '14px',
                color: '#d5efff'
            })
            .setName('score-label')
            .setOrigin(0, 0)
            .setDepth(10);

        this.scoreText = this.add
            .text(this.scorePanelX + 16, this.scorePanelY + 26, '', {
                fontFamily: 'Arial, sans-serif',
                fontSize: '42px',
                color: '#ffffff',
                stroke: '#21435f',
                strokeThickness: 6
            })
            .setName('score-text')
            .setOrigin(0, 0)
            .setDepth(10);

        this.bestScoreText = this.add
            .text(this.scorePanelX + 16, this.scorePanelY + 66, '', {
                fontFamily: 'Arial, sans-serif',
                fontSize: '18px',
                color: '#f5fbff',
                stroke: '#21435f',
                strokeThickness: 4
            })
            .setName('best-score-text')
            .setOrigin(0, 0)
            .setDepth(10);

        this.refreshScoreText();
        this.refreshBestScoreText();
    }

    private createGameOverOverlay(centerX: number, centerY: number, width: number, height: number) {
        this.sceneDimmer = this.add
            .rectangle(centerX, height / 2, width, height, 0x06141f, 0)
            .setName('scene-dimmer')
            .setDepth(18)
            .setVisible(false);

        this.gameOverPanel = this.add
            .rectangle(centerX, centerY, this.overlayWidth, this.overlayHeight, 0x14324a, 0.82)
            .setName('game-over-panel')
            .setStrokeStyle(3, 0xffffff, 0.28)
            .setDepth(20)
            .setAlpha(0)
            .setScale(0.96)
            .setVisible(false);

        this.gameOverLabel = this.add
            .text(centerX, centerY - 20, 'Game Over', {
                fontFamily: 'Arial, sans-serif',
                fontSize: '40px',
                color: '#ffffff'
            })
            .setName('game-over-label')
            .setOrigin(0.5)
            .setDepth(21)
            .setAlpha(0)
            .setVisible(false);

        this.restartLabel = this.add
            .text(centerX, centerY + 26, 'Press Space or click to restart', {
                fontFamily: 'Arial, sans-serif',
                fontSize: '18px',
                color: '#d5efff'
            })
            .setName('restart-label')
            .setOrigin(0.5)
            .setDepth(21)
            .setAlpha(0)
            .setVisible(false);
    }

    private hasPipeCollision() {
        const birdBounds = new Geom.Rectangle(
            this.bird.x - this.birdWidth / 2,
            this.bird.y - this.birdHeight / 2,
            this.birdWidth,
            this.birdHeight
        );

        return this.pipePairs.some((pair) =>
            Geom.Intersects.RectangleToRectangle(birdBounds, pair.topPipe.getBounds())
            || Geom.Intersects.RectangleToRectangle(birdBounds, pair.bottomPipe.getBounds())
        );
    }

    private updateScore() {
        const birdLeftX = this.bird.x - this.birdWidth / 2;

        for (const pair of this.pipePairs) {
            const pipeRightX = pair.x + this.pipeWidth / 2;

            if (!pair.scored && pipeRightX < birdLeftX) {
                pair.scored = true;
                this.score += 1;
                this.refreshScoreText();
            }
        }
    }

    private endRun() {
        if (this.isGameOver) {
            return;
        }

        this.isGameOver = true;
        this.gameOverTransitionMs = 180;
        this.birdVelocityY = Math.max(this.birdVelocityY, 140);

        if (this.score > this.bestScore) {
            this.bestScore = this.score;
            this.saveBestScore(this.bestScore);
            this.refreshBestScoreText();
        }

        this.cameras.main.shake(120, 0.0025);
        this.sceneDimmer.setVisible(true);
        this.gameOverPanel.setVisible(true);
        this.gameOverLabel.setVisible(true);
        this.restartLabel.setVisible(true);

        this.tweens.add({
            targets: this.sceneDimmer,
            alpha: 0.36,
            duration: 160,
            ease: 'Quad.easeOut'
        });
        this.tweens.add({
            targets: this.gameOverPanel,
            alpha: 1,
            scaleX: 1,
            scaleY: 1,
            duration: 180,
            ease: 'Back.easeOut'
        });
        this.tweens.add({
            targets: [this.gameOverLabel, this.restartLabel],
            alpha: 1,
            duration: 180,
            ease: 'Quad.easeOut'
        });
    }

    private refreshScoreText() {
        this.scoreText.setText(String(this.score));
    }

    private refreshBestScoreText() {
        this.bestScoreText.setText(`Best ${this.bestScore}`);
    }

    private updateBirdRotation(deltaSeconds: number, targetAngle = PhaserMath.Clamp(this.birdVelocityY * 0.08, -18, 32)) {
        this.bird.angle = PhaserMath.Linear(this.bird.angle, targetAngle, Math.min(1, deltaSeconds * 10));
    }

    private loadBestScore() {
        if (typeof window === 'undefined') {
            return 0;
        }

        try {
            const storedBestScore = window.localStorage.getItem(GameScene.BEST_SCORE_STORAGE_KEY);
            const parsedBestScore = Number.parseInt(storedBestScore ?? '0', 10);

            return Number.isFinite(parsedBestScore) ? Math.max(0, parsedBestScore) : 0;
        } catch {
            return 0;
        }
    }

    private saveBestScore(bestScore: number) {
        if (typeof window === 'undefined') {
            return;
        }

        try {
            window.localStorage.setItem(GameScene.BEST_SCORE_STORAGE_KEY, String(bestScore));
        } catch {
            // Ignore storage failures and keep the run playable.
        }
    }

    private handleShutdown() {
        this.input.off('pointerdown', this.handleActionInput, this);
        this.tweens.killTweensOf(this.startPrompt);
        this.tweens.killTweensOf(this.sceneDimmer);
        this.tweens.killTweensOf(this.gameOverPanel);
        this.tweens.killTweensOf(this.gameOverLabel);
        this.tweens.killTweensOf(this.restartLabel);
        this.flapKey = null;
    }
}
