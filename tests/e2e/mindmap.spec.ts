import { test, expect } from '@playwright/test';

test.describe('KHDL Mindmap E2E Regression', () => {
  test('renders Mindmap canvas, navigates chapter, opens detail panel, quiz, and code typing', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    // Root Mindmap node and SVG edges present
    await expect(page.locator('[data-node-card="root"]')).toBeVisible();
    await expect(page.locator('.mm-edges-svg path').first()).toBeVisible();

    // Open Chapter 8 via sidebar
    await page.getByRole('button', { name: /Ch\.8/i }).click();
    await expect(page.locator('[data-node-card="ch08-t11"]')).toBeVisible();

    // Click critical node with red border to open Detail Panel with KaTeX formula
    await page.locator('[data-node-card="ch08-t11"]').click();
    await expect(page.locator('.detail-panel')).toBeVisible();
    await expect(page.locator('.detail-panel .katex').first()).toBeVisible();

    // Open Code Typing modal
    await page.getByRole('button', { name: /Code Typing/i }).click();
    await expect(page.getByRole('dialog', { name: /Code Typing Challenge/i })).toBeVisible();
    await page.getByRole('button', { name: 'Đóng' }).click();

    // Open Quiz & Mock Exam modal
    await page.getByRole('button', { name: /Quiz & Đề/i }).click();
    await expect(page.getByRole('dialog', { name: /Ngân hàng câu hỏi/i })).toBeVisible();
  });

  test('maintains Mindmap structure on mobile 390x844', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.locator('.mm-viewport')).toBeVisible();
    await expect(page.locator('[data-node-card="root"]')).toBeVisible();
  });
});
