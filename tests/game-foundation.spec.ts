import { expect, test } from '@playwright/test';

type SceneSnapshot = {
    bootActive: boolean;
    gameActive: boolean;
    childNames: string[];
    birdY: number | null;
    birdAngle: number | null;
    firstPipeX: number | null;
    startPromptVisible: boolean;
};

type SceneChild = {
    name?: string;
    x?: number;
    y?: number;
    angle?: number;
    visible?: boolean;
};

test('shows the Task 6 polished placeholder loop scene', async ({ page }, testInfo) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on('pageerror', (error) => {
        pageErrors.push(error.message);
    });

    page.on('console', (message) => {
        if (message.type() === 'error') {
            consoleErrors.push(message.text());
        }
    });

    await page.goto('/?renderer=canvas');
    await expect(page.locator('canvas')).toBeVisible();

    await page.waitForFunction(() => window.__CLAPPY_BIRD_GAME__?.scene.isActive('GameScene') === true);

    const sceneSnapshot = await page.evaluate<SceneSnapshot>(() => {
        const game = window.__CLAPPY_BIRD_GAME__;
        const sceneManager = game?.scene;
        const gameScene = sceneManager?.getScene('GameScene') as
            | { children?: { list?: SceneChild[] } }
            | undefined;
        const childList = gameScene?.children?.list ?? [];
        const bird = childList.find((child) => child.name === 'bird');

        return {
            bootActive: sceneManager?.isActive('BootScene') ?? false,
            gameActive: sceneManager?.isActive('GameScene') ?? false,
            childNames: childList.flatMap((child) => (child.name ? [child.name] : [])),
            birdY: bird?.y ?? null,
            birdAngle: bird?.angle ?? null,
            firstPipeX: childList.find((child) => child.name === 'pipe-top-0')?.x ?? null,
            startPromptVisible: childList.find((child) => child.name === 'start-prompt')?.visible ?? false
        };
    });

    expect(sceneSnapshot.bootActive).toBe(false);
    expect(sceneSnapshot.gameActive).toBe(true);
    expect(sceneSnapshot.childNames).toEqual(
        expect.arrayContaining(['scene-title', 'scene-subtitle', 'bird', 'start-prompt', 'pipe-top-0', 'pipe-bottom-0'])
    );
    expect(sceneSnapshot.birdY).not.toBeNull();
    expect(sceneSnapshot.birdAngle).not.toBeNull();
    expect(sceneSnapshot.firstPipeX).not.toBeNull();
    expect(sceneSnapshot.startPromptVisible).toBe(true);

    await page.waitForTimeout(300);

    const idleSnapshot = await page.evaluate<{ birdY: number | null; firstPipeX: number | null }>(() => {
        const gameScene = window.__CLAPPY_BIRD_GAME__?.scene.getScene('GameScene') as
            | { children?: { list?: SceneChild[] } }
            | undefined;
        const childList = gameScene?.children?.list ?? [];

        return {
            birdY: childList.find((child) => child.name === 'bird')?.y ?? null,
            firstPipeX: childList.find((child) => child.name === 'pipe-top-0')?.x ?? null
        };
    });

    expect(idleSnapshot.birdY).not.toBeNull();
    expect(idleSnapshot.birdY).toBe(sceneSnapshot.birdY);
    expect(idleSnapshot.firstPipeX).not.toBeNull();
    expect(idleSnapshot.firstPipeX).toBe(sceneSnapshot.firstPipeX);

    const idleScreenshotPath = testInfo.outputPath('task-6-idle-start.png');

    await page.locator('canvas').screenshot({
        path: idleScreenshotPath
    });

    const canvas = page.locator('canvas');
    const canvasBox = await canvas.boundingBox();

    expect(canvasBox).not.toBeNull();

    await page.mouse.click(canvasBox!.x + canvasBox!.width / 2, canvasBox!.y + canvasBox!.height / 2);
    await page.waitForTimeout(220);

    const runSnapshot = await page.evaluate<{
        birdY: number | null;
        birdAngle: number | null;
        firstPipeX: number | null;
        startPromptVisible: boolean;
    }>(() => {
        const gameScene = window.__CLAPPY_BIRD_GAME__?.scene.getScene('GameScene') as
            | { children?: { list?: SceneChild[] } }
            | undefined;
        const childList = gameScene?.children?.list ?? [];

        return {
            birdY: childList.find((child) => child.name === 'bird')?.y ?? null,
            birdAngle: childList.find((child) => child.name === 'bird')?.angle ?? null,
            firstPipeX: childList.find((child) => child.name === 'pipe-top-0')?.x ?? null,
            startPromptVisible: childList.find((child) => child.name === 'start-prompt')?.visible ?? false
        };
    });

    expect(runSnapshot.birdY).not.toBeNull();
    expect(runSnapshot.birdY!).toBeLessThan(sceneSnapshot.birdY!);
    expect(runSnapshot.birdAngle).not.toBeNull();
    expect(runSnapshot.birdAngle!).toBeLessThan(0);
    expect(runSnapshot.firstPipeX).not.toBeNull();
    expect(runSnapshot.firstPipeX!).toBeLessThan(sceneSnapshot.firstPipeX!);
    expect(runSnapshot.startPromptVisible).toBe(false);

    const runScreenshotPath = testInfo.outputPath('task-6-started-run.png');

    await page.locator('canvas').screenshot({
        path: runScreenshotPath
    });

    await page.waitForFunction(() => {
        const gameScene = window.__CLAPPY_BIRD_GAME__?.scene.getScene('GameScene') as
            | { children?: { list?: SceneChild[] } }
            | undefined;
        const childList = gameScene?.children?.list ?? [];

        return childList.find((child) => child.name === 'game-over-panel')?.visible === true;
    });

    const gameOverSnapshot = await page.evaluate<{ dimmerVisible: boolean; restartVisible: boolean }>(() => {
        const gameScene = window.__CLAPPY_BIRD_GAME__?.scene.getScene('GameScene') as
            | { children?: { list?: SceneChild[] } }
            | undefined;
        const childList = gameScene?.children?.list ?? [];

        return {
            dimmerVisible: childList.find((child) => child.name === 'scene-dimmer')?.visible ?? false,
            restartVisible: childList.find((child) => child.name === 'restart-label')?.visible ?? false
        };
    });

    expect(gameOverSnapshot.dimmerVisible).toBe(true);
    expect(gameOverSnapshot.restartVisible).toBe(true);

    const gameOverScreenshotPath = testInfo.outputPath('task-6-game-over.png');

    await page.locator('canvas').screenshot({
        path: gameOverScreenshotPath
    });

    await page.mouse.click(canvasBox!.x + canvasBox!.width / 2, canvasBox!.y + canvasBox!.height / 2);

    await page.waitForFunction(() => {
        const gameScene = window.__CLAPPY_BIRD_GAME__?.scene.getScene('GameScene') as
            | { children?: { list?: SceneChild[] } }
            | undefined;
        const childList = gameScene?.children?.list ?? [];

        return childList.find((child) => child.name === 'start-prompt')?.visible === true;
    });

    const restartSnapshot = await page.evaluate<{ birdY: number | null; firstPipeX: number | null }>(() => {
        const gameScene = window.__CLAPPY_BIRD_GAME__?.scene.getScene('GameScene') as
            | { children?: { list?: SceneChild[] } }
            | undefined;
        const childList = gameScene?.children?.list ?? [];

        return {
            birdY: childList.find((child) => child.name === 'bird')?.y ?? null,
            firstPipeX: childList.find((child) => child.name === 'pipe-top-0')?.x ?? null
        };
    });

    expect(restartSnapshot.birdY).toBe(sceneSnapshot.birdY);
    expect(restartSnapshot.firstPipeX).toBe(sceneSnapshot.firstPipeX);

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
});
