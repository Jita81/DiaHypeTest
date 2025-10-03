import { test, expect } from '@playwright/test';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { SleepLogPage } from './pages/SleepLogPage';

async function setupAuthenticatedUser(page: any) {
  const registerPage = new RegisterPage(page);
  await registerPage.goto();
  
  const timestamp = Date.now();
  const email = `dashboard${timestamp}@example.com`;
  const password = 'Dashboard123!';
  
  await registerPage.register(email, `dashuser${timestamp}`, password);
  await page.waitForURL(/\/dashboard/, { timeout: 10000 });
  
  return { email, password };
}

async function logSleepSession(page: any) {
  const sleepLogPage = new SleepLogPage(page);
  await sleepLogPage.goto();
  
  const wakeTime = new Date();
  wakeTime.setHours(7, 0, 0, 0);
  const bedTime = new Date(wakeTime);
  bedTime.setHours(bedTime.getHours() - 8);
  
  await sleepLogPage.logSleep({
    bedTime: bedTime.toISOString().slice(0, 16),
    wakeTime: wakeTime.toISOString().slice(0, 16),
    quality: 8,
    mood: 7,
    energy: 8
  });
  
  await page.waitForTimeout(2000);
}

test.describe('Dashboard', () => {
  
  test('should display dashboard for new user', async ({ page }) => {
    await setupAuthenticatedUser(page);
    
    const dashboardPage = new DashboardPage(page);
    
    // Should be on dashboard
    await expect(page).toHaveURL(/\/dashboard/);
    
    // Should have main elements
    await expect(dashboardPage.logSleepButton).toBeVisible();
    await expect(dashboardPage.viewAnalysisLink).toBeVisible();
    await expect(dashboardPage.getInsightsLink).toBeVisible();
  });

  test('should show empty state for new user', async ({ page }) => {
    await setupAuthenticatedUser(page);
    
    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();
    
    // Look for empty state message
    const emptyStateText = await page.locator('text=/no.*sleep.*sessions|get started|log.*first/i').first();
    await expect(emptyStateText).toBeVisible({ timeout: 5000 });
  });

  test('should display statistics after logging sleep', async ({ page }) => {
    await setupAuthenticatedUser(page);
    
    // Log multiple sessions
    for (let i = 0; i < 7; i++) {
      await logSleepSession(page);
    }
    
    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();
    
    // Wait for stats to load
    await page.waitForTimeout(3000);
    
    // Should have statistics visible
    const statsVisible = await page.locator('text=/average|total|consistency/i').count();
    expect(statsVisible).toBeGreaterThan(0);
  });

  test('should navigate to sleep log', async ({ page }) => {
    await setupAuthenticatedUser(page);
    
    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();
    
    await dashboardPage.clickLogSleep();
    
    await expect(page).toHaveURL(/\/sleep-log/);
  });

  test('should navigate to analysis', async ({ page }) => {
    await setupAuthenticatedUser(page);
    
    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();
    
    await dashboardPage.goToAnalysis();
    
    await expect(page).toHaveURL(/\/analysis/);
  });

  test('should navigate to insights', async ({ page }) => {
    await setupAuthenticatedUser(page);
    
    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();
    
    await dashboardPage.goToInsights();
    
    await expect(page).toHaveURL(/\/insights/);
  });

  test('should display recent sleep sessions', async ({ page }) => {
    await setupAuthenticatedUser(page);
    
    // Log sessions
    await logSleepSession(page);
    await logSleepSession(page);
    
    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();
    
    await page.waitForTimeout(2000);
    
    // Should show recent sessions section
    await expect(dashboardPage.recentSessions).toBeVisible();
  });
});

test.describe('Dashboard - Responsive', () => {
  
  test('should work on tablet viewport', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    
    await setupAuthenticatedUser(page);
    
    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();
    
    // Main elements should be visible
    await expect(dashboardPage.logSleepButton).toBeVisible();
  });

  test('should work on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    
    await setupAuthenticatedUser(page);
    
    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();
    
    // Main elements should be visible
    await expect(dashboardPage.logSleepButton).toBeVisible();
    await expect(dashboardPage.viewAnalysisLink).toBeVisible();
  });
});

test.describe('Dashboard - Accessibility', () => {
  
  test('should have proper heading structure', async ({ page }) => {
    await setupAuthenticatedUser(page);
    
    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();
    
    // Check for main heading
    const h1 = await page.locator('h1').first();
    await expect(h1).toBeVisible();
  });

  test('navigation links should be keyboard accessible', async ({ page }) => {
    await setupAuthenticatedUser(page);
    
    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();
    
    // Tab through links
    await page.keyboard.press('Tab');
    await page.waitForTimeout(200);
    
    const focusedElement = await page.evaluate(() => document.activeElement?.tagName);
    expect(focusedElement).toBeTruthy();
  });
});
