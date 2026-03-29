import { expect, test } from '@playwright/test';

type SceneSnapshot = {
    bootActive: boolean;
    gameActive: boolean;
    childNames: string[];
    birdY: number | null;
};

test('shows the Task 3 movement prototype scene', async ({ page }, testInfo) => {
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
            | { children?: { list?: Array<{ name?: string; y?: number }> } }
            | undefined;
        const childList = gameScene?.children?.list ?? [];
        const bird = childList.find((child) => child.name === 'bird');

        return {
            bootActive: sceneManager?.isActive('BootScene') ?? false,
            gameActive: sceneManager?.isActive('GameScene') ?? false,
            childNames: childList.flatMap((child) => (child.name ? [child.name] : [])),
            birdY: bird?.y ?? null
        };
    });

    expect(sceneSnapshot.bootActive).toBe(false);
    expect(sceneSnapshot.gameActive).toBe(true);
    expect(sceneSnapshot.childNames).toEqual(
        expect.arrayContaining([
            'scene-title',
            'scene-subtitle',
            'scene-instructions',
            'ground-strip',
            'bird'
        ])
    );
    expect(sceneSnapshot.birdY).not.toBeNull();

    await page.waitForTimeout(300);

    const birdAfterGravity = await page.evaluate<number | null>(() => {
        const gameScene = window.__CLAPPY_BIRD_GAME__?.scene.getScene('GameScene') as
            | { children?: { list?: Array<{ name?: string; y?: number }> } }
            | undefined;

        return gameScene?.children?.list?.find((child) => child.name === 'bird')?.y ?? null;
    });

    expect(birdAfterGravity).not.toBeNull();
    expect(birdAfterGravity!).toBeGreaterThan(sceneSnapshot.birdY!);

    const canvas = page.locator('canvas');
    const canvasBox = await canvas.boundingBox();

    expect(canvasBox).not.toBeNull();

    await page.mouse.click(canvasBox!.x + canvasBox!.width / 2, canvasBox!.y + canvasBox!.height / 2);
    await page.waitForTimeout(120);

    const birdAfterFlap = await page.evaluate<number | null>(() => {
        const gameScene = window.__CLAPPY_BIRD_GAME__?.scene.getScene('GameScene') as
            | { children?: { list?: Array<{ name?: string; y?: number }> } }
            | undefined;

        return gameScene?.children?.list?.find((child) => child.name === 'bird')?.y ?? null;
    });

    expect(birdAfterFlap).not.toBeNull();
    expect(birdAfterFlap!).toBeLessThan(birdAfterGravity!);

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);

    const screenshotPath = testInfo.outputPath('task-3-movement-prototype.png');

    await page.waitForTimeout(250);
    await page.locator('canvas').screenshot({
        path: screenshotPath
    });
});
