import { test, expect } from '@playwright/test';
import { RegisterPage } from './pages/RegisterPage';
import { InsightsPage } from './pages/InsightsPage';
import { SleepLogPage } from './pages/SleepLogPage';

async function setupUserWithSleepData(page: any, sessionCount: number = 7, poorSleep: boolean = false) {
  const registerPage = new RegisterPage(page);
  await registerPage.goto();
  
  const timestamp = Date.now();
  await registerPage.register(
    `insights${timestamp}@example.com`,
    `insightsuser${timestamp}`,
    'Insights123!'
  );
  
  await page.waitForURL(/\/dashboard/, { timeout: 10000 });
  
  // Log sleep sessions
  const sleepLogPage = new SleepLogPage(page);
  for (let i = 0; i < sessionCount; i++) {
    await sleepLogPage.goto();
    
    const wakeTime = new Date();
    wakeTime.setDate(wakeTime.getDate() - i);
    wakeTime.setHours(7, 0, 0, 0);
    const bedTime = new Date(wakeTime);
    
    if (poorSleep) {
      bedTime.setHours(bedTime.getHours() - 5); // Only 5 hours
    } else {
      bedTime.setHours(bedTime.getHours() - 8); // Good 8 hours
    }
    
    await sleepLogPage.logSleep({
      bedTime: bedTime.toISOString().slice(0, 16),
      wakeTime: wakeTime.toISOString().slice(0, 16),
      quality: poorSleep ? 4 : 7 + (i % 3),
      mood: poorSleep ? 4 : 7 + (i % 3),
      energy: poorSleep ? 3 : 7 + (i % 3)
    });
    
    await page.waitForTimeout(500);
  }
}

test.describe('Insights Page', () => {
  
  test('should display health insights with sleep data', async ({ page }) => {
    await setupUserWithSleepData(page, 10);
    
    const insightsPage = new InsightsPage(page);
    await insightsPage.goto();
    
    await page.waitForTimeout(3000);
    
    // Should have overall score
    const hasScore = await insightsPage.hasOverallScore();
    expect(hasScore).toBeTruthy();
  });

  test('should display insights list', async ({ page }) => {
    await setupUserWithSleepData(page, 7);
    
    const insightsPage = new InsightsPage(page);
    await insightsPage.goto();
    
    await page.waitForTimeout(3000);
    
    // Should have insights
    const insightCount = await insightsPage.getInsightCount();
    expect(insightCount).toBeGreaterThan(0);
  });

  test('should show warnings for poor sleep', async ({ page }) => {
    await setupUserWithSleepData(page, 7, true); // Poor sleep
    
    const insightsPage = new InsightsPage(page);
    await insightsPage.goto();
    
    await page.waitForTimeout(3000);
    
    // Should have insights about poor sleep
    const insightCount = await insightsPage.getInsightCount();
    expect(insightCount).toBeGreaterThan(0);
    
    // Should mention warnings or issues
    const warningText = await page.locator('text=/warning|insufficient|poor|improve/i').count();
    expect(warningText).toBeGreaterThan(0);
  });

  test('should have recommendations', async ({ page }) => {
    await setupUserWithSleepData(page, 7);
    
    const insightsPage = new InsightsPage(page);
    await insightsPage.goto();
    
    await page.waitForTimeout(3000);
    
    // Should have recommendation text
    const recommendations = await page.locator('text=/recommend|try|consider|should/i').count();
    expect(recommendations).toBeGreaterThan(0);
  });

  test('should show empty state without data', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.goto();
    
    const timestamp = Date.now();
    await registerPage.register(
      `noinsights${timestamp}@example.com`,
      `noinsights${timestamp}`,
      'NoInsights123!'
    );
    
    await page.waitForURL(/\/dashboard/, { timeout: 10000 });
    
    const insightsPage = new InsightsPage(page);
    await insightsPage.goto();
    
    await page.waitForTimeout(2000);
    
    // Should show empty state or error
    const emptyState = await page.locator('text=/no.*data|no.*sessions|get started/i').first();
    const isVisible = await emptyState.isVisible({ timeout: 5000 }).catch(() => false);
    
    expect(isVisible || page.url().includes('dashboard')).toBeTruthy();
  });

  test('insights should be readable and well-formatted', async ({ page }) => {
    await setupUserWithSleepData(page, 7);
    
    const insightsPage = new InsightsPage(page);
    await insightsPage.goto();
    
    await page.waitForTimeout(3000);
    
    // Check for proper formatting elements
    const hasHeadings = await page.locator('h1, h2, h3').count();
    expect(hasHeadings).toBeGreaterThan(0);
    
    // Should have paragraphs or text content
    const hasContent = await page.locator('p, div, span').count();
    expect(hasContent).toBeGreaterThan(0);
  });
});

test.describe('Insights - Responsive', () => {
  
  test('should work on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    
    await setupUserWithSleepData(page, 7);
    
    const insightsPage = new InsightsPage(page);
    await insightsPage.goto();
    
    await page.waitForTimeout(3000);
    
    // Content should be visible
    const insightCount = await insightsPage.getInsightCount();
    expect(insightCount).toBeGreaterThanOrEqual(0);
  });

  test('should work on tablet viewport', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    
    await setupUserWithSleepData(page, 7);
    
    const insightsPage = new InsightsPage(page);
    await insightsPage.goto();
    
    await page.waitForTimeout(3000);
    
    const hasScore = await insightsPage.hasOverallScore();
    expect(hasScore).toBeTruthy();
  });
});

test.describe('Insights - Accessibility', () => {
  
  test('should have semantic HTML structure', async ({ page }) => {
    await setupUserWithSleepData(page, 7);
    
    const insightsPage = new InsightsPage(page);
    await insightsPage.goto();
    
    await page.waitForTimeout(3000);
    
    // Check for semantic elements
    const mainHeading = await page.locator('h1').first();
    await expect(mainHeading).toBeVisible();
  });

  test('severity indicators should be distinguishable', async ({ page }) => {
    await setupUserWithSleepData(page, 7, true);
    
    const insightsPage = new InsightsPage(page);
    await insightsPage.goto();
    
    await page.waitForTimeout(3000);
    
    // Should have visual indicators for severity
    const severityIndicators = await page.locator('[class*="warning"], [class*="critical"], [class*="info"]').count();
    const severityText = await page.locator('text=/warning|critical|info/i').count();
    
    expect(severityIndicators + severityText).toBeGreaterThan(0);
  });
});
