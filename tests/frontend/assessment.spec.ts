/**
 * E2E tests for Activity Assessment feature.
 * 
 * Tests the complete user flow from form input to results display.
 */

import { test, expect } from '@playwright/test';
import { DashboardPage } from './pages/DashboardPage';

test.describe('Activity Assessment - User Flow', () => {
  let dashboardPage: DashboardPage;

  test.beforeEach(async ({ page }) => {
    dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();
  });

  test('should display the main heading and form', async () => {
    await expect(dashboardPage.heading).toBeVisible();
    await expect(dashboardPage.submitButton).toBeVisible();
  });

  test('should complete high activity assessment successfully', async ({ page }) => {
    await dashboardPage.fillAssessmentForm({
      vigorousDays: 4,
      vigorousMinutes: 35,
      moderateDays: 3,
      moderateMinutes: 40,
      walkingDays: 5,
      walkingMinutes: 30,
      sittingHours: 5,
      age: 32,
      bmi: 22.8,
      familyHistory: false,
    });

    await dashboardPage.submitAssessment();

    // Wait for results
    await page.waitForTimeout(2000);

    // Verify results are displayed
    const resultsVisible = await dashboardPage.areResultsVisible();
    expect(resultsVisible).toBe(true);
  });

  test('should complete low activity assessment and show recommendations', async ({ page }) => {
    await dashboardPage.completeAssessment({
      vigorousDays: 0,
      vigorousMinutes: 0,
      moderateDays: 1,
      moderateMinutes: 15,
      walkingDays: 2,
      walkingMinutes: 10,
      sittingHours: 12,
      age: 55,
      bmi: 31.5,
      familyHistory: true,
    });

    const resultsVisible = await dashboardPage.areResultsVisible();
    expect(resultsVisible).toBe(true);

    // Should display recommendations for improvement
    const recommendations = await dashboardPage.getRecommendations();
    expect(recommendations.length).toBeGreaterThan(0);
  });

  test('should work without BMI (optional field)', async ({ page }) => {
    await dashboardPage.completeAssessment({
      vigorousDays: 3,
      vigorousMinutes: 30,
      moderateDays: 3,
      moderateMinutes: 30,
      walkingDays: 4,
      walkingMinutes: 25,
      sittingHours: 6.5,
      age: 40,
      familyHistory: false,
    });

    const resultsVisible = await dashboardPage.areResultsVisible();
    expect(resultsVisible).toBe(true);
  });

  test('should validate required fields', async ({ page }) => {
    // Try to submit empty form
    await dashboardPage.submitButton.click();

    // Should show validation errors or prevent submission
    const resultsVisible = await dashboardPage.areResultsVisible();
    expect(resultsVisible).toBe(false);
  });

  test('should handle very high activity levels', async ({ page }) => {
    await dashboardPage.completeAssessment({
      vigorousDays: 6,
      vigorousMinutes: 90,
      moderateDays: 7,
      moderateMinutes: 60,
      walkingDays: 7,
      walkingMinutes: 45,
      sittingHours: 2,
      age: 28,
      bmi: 21.5,
      familyHistory: false,
    });

    const resultsVisible = await dashboardPage.areResultsVisible();
    expect(resultsVisible).toBe(true);
  });

  test('should handle sedentary lifestyle input', async ({ page }) => {
    await dashboardPage.completeAssessment({
      vigorousDays: 0,
      vigorousMinutes: 0,
      moderateDays: 0,
      moderateMinutes: 0,
      walkingDays: 1,
      walkingMinutes: 10,
      sittingHours: 14,
      age: 45,
      bmi: 32,
      familyHistory: true,
    });

    const resultsVisible = await dashboardPage.areResultsVisible();
    expect(resultsVisible).toBe(true);

    // Should have many recommendations
    const recommendations = await dashboardPage.getRecommendations();
    expect(recommendations.length).toBeGreaterThan(3);
  });
});

test.describe('Activity Assessment - Form Validation', () => {
  let dashboardPage: DashboardPage;

  test.beforeEach(async ({ page }) => {
    dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();
  });

  test('should not accept negative values', async ({ page }) => {
    await dashboardPage.vigorousDaysInput.fill('-1');
    await dashboardPage.vigorousMinutesInput.fill('30');
    await dashboardPage.moderateDaysInput.fill('3');
    await dashboardPage.moderateMinutesInput.fill('30');
    await dashboardPage.walkingDaysInput.fill('4');
    await dashboardPage.walkingMinutesInput.fill('20');
    await dashboardPage.sittingHoursInput.fill('6');
    await dashboardPage.ageInput.fill('40');

    await dashboardPage.submitButton.click();

    // Should show error or prevent submission
    await page.waitForTimeout(1000);
    const resultsVisible = await dashboardPage.areResultsVisible();
    // Results should not be shown with invalid input
    if (resultsVisible) {
      const hasError = await dashboardPage.isErrorDisplayed();
      expect(hasError).toBe(true);
    }
  });

  test('should not accept days over 7', async ({ page }) => {
    await dashboardPage.vigorousDaysInput.fill('10');
    await dashboardPage.vigorousMinutesInput.fill('30');
    await dashboardPage.moderateDaysInput.fill('3');
    await dashboardPage.moderateMinutesInput.fill('30');
    await dashboardPage.walkingDaysInput.fill('4');
    await dashboardPage.walkingMinutesInput.fill('20');
    await dashboardPage.sittingHoursInput.fill('6');
    await dashboardPage.ageInput.fill('40');

    await dashboardPage.submitButton.click();
    await page.waitForTimeout(1000);

    // Should show validation error
    const resultsVisible = await dashboardPage.areResultsVisible();
    if (resultsVisible) {
      const hasError = await dashboardPage.isErrorDisplayed();
      expect(hasError).toBe(true);
    }
  });
});

test.describe('Activity Assessment - Accessibility', () => {
  let dashboardPage: DashboardPage;

  test.beforeEach(async ({ page }) => {
    dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();
  });

  test('should have proper ARIA labels on form inputs', async () => {
    const hasAccessibility = await dashboardPage.checkFormAccessibility();
    expect(hasAccessibility).toBe(true);
  });

  test('should be navigable by keyboard', async ({ page }) => {
    // Tab through form fields
    await page.keyboard.press('Tab');
    await expect(dashboardPage.vigorousDaysInput.or(page.locator(':focus'))).toBeFocused;
    
    // Should be able to fill form with keyboard
    await page.keyboard.type('3');
    await page.keyboard.press('Tab');
    await page.keyboard.type('30');
  });

  test('should have visible focus indicators', async ({ page }) => {
    await dashboardPage.vigorousDaysInput.focus();
    
    // Check that focused element has visible outline
    const focusedElement = page.locator(':focus');
    const outlineWidth = await focusedElement.evaluate((el) => {
      return window.getComputedStyle(el).outlineWidth;
    });
    
    expect(outlineWidth).not.toBe('0px');
  });
});

test.describe('Activity Assessment - Responsive Design', () => {
  test('should display correctly on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    
    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();

    await expect(dashboardPage.heading).toBeVisible();
    await expect(dashboardPage.submitButton).toBeVisible();
  });

  test('should display correctly on tablet', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    
    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();

    await expect(dashboardPage.heading).toBeVisible();
    await expect(dashboardPage.submitButton).toBeVisible();
  });

  test('should display correctly on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    
    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();

    await expect(dashboardPage.heading).toBeVisible();
    await expect(dashboardPage.submitButton).toBeVisible();
  });
});

test.describe('Activity Assessment - Error Handling', () => {
  let dashboardPage: DashboardPage;

  test.beforeEach(async ({ page }) => {
    dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();
  });

  test('should handle API errors gracefully', async ({ page, context }) => {
    // Block API requests to simulate error
    await page.route('**/api/v1/activity/assess', route => route.abort());

    await dashboardPage.fillAssessmentForm({
      vigorousDays: 3,
      vigorousMinutes: 30,
      moderateDays: 3,
      moderateMinutes: 30,
      walkingDays: 4,
      walkingMinutes: 20,
      sittingHours: 6,
      age: 40,
    });

    await dashboardPage.submitButton.click();
    await page.waitForTimeout(2000);

    // Should display error message
    const hasError = await dashboardPage.isErrorDisplayed();
    expect(hasError).toBe(true);
  });

  test('should handle slow network', async ({ page }) => {
    // Throttle network
    const client = await page.context().newCDPSession(page);
    await client.send('Network.emulateNetworkConditions', {
      offline: false,
      downloadThroughput: 50 * 1024 / 8,
      uploadThroughput: 20 * 1024 / 8,
      latency: 500,
    });

    await dashboardPage.completeAssessment({
      vigorousDays: 3,
      vigorousMinutes: 30,
      moderateDays: 3,
      moderateMinutes: 30,
      walkingDays: 4,
      walkingMinutes: 20,
      sittingHours: 6,
      age: 40,
    });

    // Should eventually show results
    const resultsVisible = await dashboardPage.areResultsVisible();
    expect(resultsVisible).toBe(true);
  });
});
