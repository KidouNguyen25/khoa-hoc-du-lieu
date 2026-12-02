import { test, expect } from '@playwright/test';

test.describe('KHDL Mindmap E2E Regression', () => {
  test('renders Mindmap canvas, navigates chapter, opens detail panel, quiz, and code typing', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('./');

    // Root Mindmap node and SVG edges present
    await expect(page.locator('[data-node-card="root"]')).toBeVisible();
    await expect(page.locator('.mm-edges-svg')).toBeVisible();
    expect(await page.locator('.mm-edges-svg path').count()).toBeGreaterThan(8);
    await expect(page.locator('.mm-edges-svg path').nth(1)).toBeVisible();

    // Open Chapter 8 via sidebar
    await page.getByRole('button', { name: /Ch\.8/i }).click();
    await expect(page.locator('[data-node-card="ch08-t11"]')).toBeVisible();

    // Click critical node with red border to open Detail Panel with KaTeX formula
    await expect(page.locator('.sheet-root')).toBeVisible();
    await expect(page.locator('[data-node-card="ch08-t11"].sheet-critical')).toBeVisible();
    await page.locator('[data-node-card="ch08-t11"] .sheet-detail').click();
    await expect(page.locator('.detail-panel')).toBeVisible();
    await expect(page.locator('.detail-panel .katex').first()).toBeVisible();

    await page.getByRole('button', { name: 'Sơ đồ kéo thả', exact: true }).click();
    // Expand Level-3 sub-branches right on the Mindmap canvas
    const expand = page.getByRole('button', { name: /Mở rộng 8\.11/i });
    if (await expand.isVisible()) await expand.click();
    await expect(page.locator('[data-node-card="ch08-t11-formula"]')).toBeVisible();

    // Open Code Typing modal
    await page.getByRole('button', { name: /Code Typing/i }).click();
    await expect(page.getByRole('dialog', { name: /Code Typing Challenge/i })).toBeVisible();
    await page.getByRole('button', { name: 'Đóng', exact: true }).click();

    // Open Flashcard modal
    await page.getByRole('button', { name: /Flashcard/i }).click();
    await expect(page.getByRole('dialog', { name: /Flashcards & Spaced Repetition/i })).toBeVisible();
    await page.getByRole('button', { name: 'Đóng', exact: true }).click();

    // Open Exam Center modal
    await page.getByRole('button', { name: /Exam Center/i }).click();
    await expect(page.getByRole('dialog', { name: /Trung tâm Ôn thi/i })).toBeVisible();
    await page.getByRole('button', { name: 'Đóng', exact: true }).click();

    // Open Quiz & Mock Exam modal
    await page.getByRole('button', { name: /Quiz & Đề/i }).click();
    await expect(page.getByRole('dialog', { name: /Ngân hàng câu hỏi/i })).toBeVisible();
  });

  test('maintains Mindmap structure on mobile 390x844', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('./');
    await expect(page.locator('.mm-viewport')).toBeVisible();
    await expect(page.locator('[data-node-card="root"]')).toBeVisible();
    await page.getByRole('button', { name: 'Mở thanh chương' }).click();
    await page.getByRole('button', { name: /Ch\.2/i }).click();
    await expect(page.locator('.sheet-root')).toBeVisible();
    await expect(page.locator('.sheet-branch').first()).toBeVisible();
    expect(await page.locator('.sheet-tree').evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  });
});