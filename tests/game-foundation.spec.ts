import { expect, test } from '@playwright/test';

type SceneSnapshot = {
    bootActive: boolean;
    gameActive: boolean;
    childNames: string[];
};

test('shows the static Task 2 foundation scene', async ({ page }, testInfo) => {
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
            | { children?: { list?: Array<{ name?: string }> } }
            | undefined;

        return {
            bootActive: sceneManager?.isActive('BootScene') ?? false,
            gameActive: sceneManager?.isActive('GameScene') ?? false,
            childNames: gameScene?.children?.list?.flatMap((child) => (child.name ? [child.name] : [])) ?? []
        };
    });

    expect(sceneSnapshot.bootActive).toBe(false);
    expect(sceneSnapshot.gameActive).toBe(true);
    expect(sceneSnapshot.childNames).toEqual(
        expect.arrayContaining([
            'scene-title',
            'scene-subtitle',
            'ground-strip',
            'bird-body',
            'bird-wing'
        ])
    );

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);

    const screenshotPath = testInfo.outputPath('task-2-foundation.png');

    await page.waitForTimeout(250);
    await page.locator('canvas').screenshot({
        path: screenshotPath
    });
});
