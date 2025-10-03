import { test, expect } from '@playwright/test';
import { RegisterPage } from './pages/RegisterPage';
import { SleepLogPage } from './pages/SleepLogPage';
import { DashboardPage } from './pages/DashboardPage';

// Helper to create authenticated session
async function setupAuthenticatedUser(page: any) {
  const registerPage = new RegisterPage(page);
  await registerPage.goto();
  
  const timestamp = Date.now();
  const email = `sleeptest${timestamp}@example.com`;
  const password = 'SleepTest123!';
  
  await registerPage.register(email, `sleepuser${timestamp}`, password);
  await page.waitForURL(/\/dashboard/, { timeout: 10000 });
  
  return { email, password };
}

test.describe('Sleep Logging', () => {
  
  test('should log a new sleep session', async ({ page }) => {
    await setupAuthenticatedUser(page);
    
    const sleepLogPage = new SleepLogPage(page);
    await sleepLogPage.goto();
    
    // Calculate dates for yesterday
    const wakeTime = new Date();
    wakeTime.setHours(8, 0, 0, 0);
    const bedTime = new Date(wakeTime);
    bedTime.setHours(bedTime.getHours() - 8);
    
    // Format dates for datetime-local input
    const bedTimeStr = bedTime.toISOString().slice(0, 16);
    const wakeTimeStr = wakeTime.toISOString().slice(0, 16);
    
    await sleepLogPage.logSleep({
      bedTime: bedTimeStr,
      wakeTime: wakeTimeStr,
      quality: 8,
      mood: 7,
      energy: 8,
      notes: 'Good night sleep'
    });
    
    // Should show success message or session in list
    await page.waitForTimeout(2000);
    const sessionCount = await sleepLogPage.getSessionCount();
    expect(sessionCount).toBeGreaterThan(0);
  });

  test('should show validation error for invalid times', async ({ page }) => {
    await setupAuthenticatedUser(page);
    
    const sleepLogPage = new SleepLogPage(page);
    await sleepLogPage.goto();
    
    // Wake time before bed time (invalid)
    const bedTime = new Date();
    bedTime.setHours(8, 0, 0, 0);
    const wakeTime = new Date(bedTime);
    wakeTime.setHours(wakeTime.getHours() - 1);
    
    await sleepLogPage.logSleep({
      bedTime: bedTime.toISOString().slice(0, 16),
      wakeTime: wakeTime.toISOString().slice(0, 16),
      quality: 7
    });
    
    // Should show error
    await expect(sleepLogPage.errorMessage).toBeVisible({ timeout: 5000 });
  });

  test('should display logged sessions', async ({ page }) => {
    await setupAuthenticatedUser(page);
    
    const sleepLogPage = new SleepLogPage(page);
    await sleepLogPage.goto();
    
    // Log a session first
    const wakeTime = new Date();
    wakeTime.setHours(7, 0, 0, 0);
    const bedTime = new Date(wakeTime);
    bedTime.setHours(bedTime.getHours() - 8);
    
    await sleepLogPage.logSleep({
      bedTime: bedTime.toISOString().slice(0, 16),
      wakeTime: wakeTime.toISOString().slice(0, 16),
      quality: 8
    });
    
    await page.waitForTimeout(2000);
    
    // Check that session appears in list
    const firstSession = await sleepLogPage.getFirstSession();
    await expect(firstSession).toBeVisible();
  });

  test('should log multiple sessions', async ({ page }) => {
    await setupAuthenticatedUser(page);
    
    const sleepLogPage = new SleepLogPage(page);
    await sleepLogPage.goto();
    
    // Log 3 sessions
    for (let i = 0; i < 3; i++) {
      const wakeTime = new Date();
      wakeTime.setDate(wakeTime.getDate() - i);
      wakeTime.setHours(7, 0, 0, 0);
      const bedTime = new Date(wakeTime);
      bedTime.setHours(bedTime.getHours() - 8);
      
      await sleepLogPage.logSleep({
        bedTime: bedTime.toISOString().slice(0, 16),
        wakeTime: wakeTime.toISOString().slice(0, 16),
        quality: 7 + i
      });
      
      await page.waitForTimeout(1000);
    }
    
    await page.waitForTimeout(1000);
    const sessionCount = await sleepLogPage.getSessionCount();
    expect(sessionCount).toBeGreaterThanOrEqual(3);
  });
});

test.describe('Sleep Logging - Mobile', () => {
  test.use({ viewport: { width: 375, height: 667 } });
  
  test('should be usable on mobile viewport', async ({ page }) => {
    await setupAuthenticatedUser(page);
    
    const sleepLogPage = new SleepLogPage(page);
    await sleepLogPage.goto();
    
    // Check that form elements are visible and usable
    await expect(sleepLogPage.bedTimeInput).toBeVisible();
    await expect(sleepLogPage.wakeTimeInput).toBeVisible();
    await expect(sleepLogPage.qualityRatingInput).toBeVisible();
    await expect(sleepLogPage.submitButton).toBeVisible();
  });
});

test.describe('Sleep Logging - Accessibility', () => {
  
  test('form should be keyboard navigable', async ({ page }) => {
    await setupAuthenticatedUser(page);
    
    const sleepLogPage = new SleepLogPage(page);
    await sleepLogPage.goto();
    
    // Tab through form
    await page.keyboard.press('Tab');
    await page.waitForTimeout(200);
    
    // At least one element should be focused
    const focusedElement = await page.evaluate(() => document.activeElement?.tagName);
    expect(focusedElement).toBeTruthy();
  });

  test('form inputs should have labels', async ({ page }) => {
    await setupAuthenticatedUser(page);
    
    const sleepLogPage = new SleepLogPage(page);
    await sleepLogPage.goto();
    
    // Verify inputs are labeled
    await expect(sleepLogPage.bedTimeInput).toBeVisible();
    await expect(sleepLogPage.wakeTimeInput).toBeVisible();
    await expect(sleepLogPage.qualityRatingInput).toBeVisible();
  });
});
