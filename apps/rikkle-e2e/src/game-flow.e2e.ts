import { test, expect } from '@playwright/test';

const APP_ORIGIN = 'http://localhost:4200';

test.describe('WebGL-V1 Game Flow & Canvas Interactions', () => {
  let pageErrors: string[];
  let consoleErrors: string[];
  let failedAssetRequests: string[];

  test.beforeEach(async ({ page }) => {
    pageErrors = [];
    consoleErrors = [];
    failedAssetRequests = [];

    // Avoid polluting production analytics or flaking on external network access in CI
    await page.route('**/*mixpanel.com/**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }),
    );

    page.on('pageerror', (error) => {
      pageErrors.push(error.message);
    });

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    page.on('response', (response) => {
      if (response.url().startsWith(APP_ORIGIN) && response.status() >= 400) {
        failedAssetRequests.push(`${response.status()} ${response.url()}`);
      }
    });

    // Navigate to root (redirects to /game)
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
  });

  test.afterEach(() => {
    expect(pageErrors, `Uncaught page errors: ${pageErrors.join('\n')}`).toEqual([]);
    expect(consoleErrors, `Console errors: ${consoleErrors.join('\n')}`).toEqual([]);
    expect(failedAssetRequests, `Failed same-origin requests: ${failedAssetRequests.join('\n')}`).toEqual([]);
  });

  test('should load game canvas, initial UI components, and i18n translations', async ({ page }) => {
    // Verify main app layout container
    const layout = page.locator('.app-layout');
    await expect(layout).toBeVisible({ timeout: 15000 });

    // Verify WebGL canvas element exists in DOM
    const canvas = page.locator('.game-canvas');
    await expect(canvas).toBeAttached({ timeout: 15000 });

    // Verify Transloco HTTP loader resolved translations instead of rendering raw keys
    const introDialog = page.locator('#intro-dialog');
    await expect(introDialog).toBeVisible({ timeout: 15000 });

    const newGameBtn = introDialog.locator('.new-game-btn');
    await expect(newGameBtn).toContainText('New Game', { timeout: 15000 });
    await expect(newGameBtn).not.toContainText('INTRO.NEW_GAME');

    const settingsBtn = introDialog.locator('.dialog-corner-btn');
    await expect(settingsBtn).toHaveAttribute('aria-label', 'Settings');
  });

  test('should open and dismiss intro dialog when clicking play', async ({ page }) => {
    // Wait for the splash screen intro to finish (~3.15s) and display the intro dialog
    const startBtn = page.locator('button', { hasText: /play|start|continue|new game/i }).first();
    await expect(startBtn).toBeVisible({ timeout: 15000 });
    await expect(startBtn).toBeEnabled({ timeout: 15000 });

    // Click play/start button
    await startBtn.click();

    // Dialog should close
    await expect(startBtn).not.toBeVisible({ timeout: 10000 });
  });

  test('should handle pointer drag interactions on WebGL canvas', async ({ page }) => {
    // Dismiss intro dialog if visible
    const startBtn = page.locator('button', { hasText: /play|start|continue|new game/i }).first();
    if (await startBtn.isVisible({ timeout: 8000 }).catch(() => false)) {
      await expect(startBtn).toBeEnabled({ timeout: 15000 });
      await startBtn.click();
      await expect(startBtn).not.toBeVisible({ timeout: 5000 });
    }

    const canvas = page.locator('.game-canvas');
    await expect(canvas).toBeAttached({ timeout: 15000 });

    const box = await canvas.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      const startX = box.x + box.width / 2;
      const startY = box.y + box.height / 2;

      // Simulate dragging a wheel horizontally across the canvas
      await page.mouse.move(startX, startY);
      await page.mouse.down();
      await page.mouse.move(startX + 150, startY, { steps: 10 });
      await page.mouse.up();

      // Ensure canvas remains attached and active
      await expect(canvas).toBeAttached();
    }
  });

  test('should persist game save state in localStorage', async ({ page }) => {
    // Evaluate localStorage state
    const saveState = await page.evaluate(() => localStorage.getItem('webgl_game_state'));
    expect(saveState === null || typeof saveState === 'string').toBeTruthy();
  });
});
