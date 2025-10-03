/**
 * End-to-End Tests - Lifestyle Assessment
 * Tests complete user journeys using Playwright
 */

import { test, expect } from '@playwright/test';

test.describe('Lifestyle Assessment E2E', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the application
    await page.goto('http://localhost:5173'); // Vite default port
  });

  test.describe('Complete Assessment Flow', () => {
    test('should complete full assessment journey successfully', async ({ page }) => {
      // Wait for app to load
      await expect(page.locator('text=Diet')).toBeVisible();

      // Step 1: Fill Diet Form
      await page.fill('input[name="waterIntake"]', '2.5');
      await page.fill('input[name="fruits"]', '3');
      await page.fill('input[name="vegetables"]', '4');
      await page.fill('input[name="proteins"]', '2');
      await page.fill('input[name="grains"]', '3');
      await page.fill('input[name="dairy"]', '2');
      await page.fill('input[name="sugaryDrinks"]', '0');
      await page.fill('input[name="fastFood"]', '0');

      // Click Next
      await page.click('button:has-text("Next")');

      // Step 2: Fill Activity Form
      await expect(page.locator('text=Activity')).toBeVisible();
      await page.fill('input[name="exerciseDuration"]', '30');
      await page.fill('input[name="steps"]', '8000');
      await page.selectOption('select[name="intensity"]', 'moderate');

      // Click Next
      await page.click('button:has-text("Next")');

      // Step 3: Fill Sleep Form
      await expect(page.locator('text=Sleep')).toBeVisible();
      await page.fill('input[name="duration"]', '8');
      await page.selectOption('select[name="quality"]', 'good');

      // Submit Assessment
      await page.click('button:has-text("Submit")');

      // Wait for results
      await expect(page.locator('text=/results|score/i')).toBeVisible({ timeout: 10000 });

      // Verify scores are displayed
      await expect(page.locator('text=/overall|diet|activity|sleep/i')).toBeVisible();
    });

    test('should display loading state during submission', async ({ page }) => {
      // Fill forms quickly
      await page.fill('input[name="waterIntake"]', '2');
      await page.click('button:has-text("Next")');
      
      await page.fill('input[name="exerciseDuration"]', '30');
      await page.click('button:has-text("Next")');
      
      await page.fill('input[name="duration"]', '8');
      await page.selectOption('select[name="quality"]', 'good');
      
      // Submit and check for loading state
      await page.click('button:has-text("Submit")');
      
      // Button should be disabled or show loading
      const submitButton = page.locator('button:has-text("Submit")');
      await expect(submitButton).toBeDisabled();
    });

    test('should navigate back and preserve form data', async ({ page }) => {
      // Fill diet form
      await page.fill('input[name="waterIntake"]', '2.5');
      await page.fill('input[name="fruits"]', '3');
      
      // Go to next step
      await page.click('button:has-text("Next")');
      await expect(page.locator('text=Activity')).toBeVisible();
      
      // Go back
      await page.click('button:has-text("Back"), button:has-text("Previous")');
      await expect(page.locator('text=Diet')).toBeVisible();
      
      // Verify data is preserved
      const waterInput = page.locator('input[name="waterIntake"]');
      await expect(waterInput).toHaveValue('2.5');
      
      const fruitsInput = page.locator('input[name="fruits"]');
      await expect(fruitsInput).toHaveValue('3');
    });
  });

  test.describe('Form Validation', () => {
    test('should validate required fields', async ({ page }) => {
      // Try to proceed without filling required fields
      await page.click('button:has-text("Next")');
      
      // Should show validation error or stay on same page
      await expect(page.locator('text=/required|error|invalid/i')).toBeVisible();
    });

    test('should validate numeric ranges', async ({ page }) => {
      // Enter invalid value (exceeding maximum)
      await page.fill('input[name="waterIntake"]', '999');
      
      // Try to proceed
      await page.click('button:has-text("Next")');
      
      // Should show validation error
      await expect(page.locator('text=/maximum|invalid|error/i')).toBeVisible();
    });

    test('should validate negative numbers', async ({ page }) => {
      // Try to enter negative number
      await page.fill('input[name="waterIntake"]', '-5');
      
      // Input should either reject it or show error
      await page.click('button:has-text("Next")');
      
      const waterInput = page.locator('input[name="waterIntake"]');
      const value = await waterInput.inputValue();
      
      // Should not accept negative
      expect(parseInt(value)).toBeGreaterThanOrEqual(0);
    });
  });

  test.describe('Results Display', () => {
    async function completeAssessment(page) {
      await page.fill('input[name="waterIntake"]', '2.5');
      await page.click('button:has-text("Next")');
      
      await page.fill('input[name="exerciseDuration"]', '30');
      await page.click('button:has-text("Next")');
      
      await page.fill('input[name="duration"]', '8');
      await page.selectOption('select[name="quality"]', 'good');
      await page.click('button:has-text("Submit")');
      
      await expect(page.locator('text=/results|score/i')).toBeVisible({ timeout: 10000 });
    }

    test('should display all score categories', async ({ page }) => {
      await completeAssessment(page);
      
      // Check for all score categories
      await expect(page.locator('text=/overall/i')).toBeVisible();
      await expect(page.locator('text=/diet/i')).toBeVisible();
      await expect(page.locator('text=/activity/i')).toBeVisible();
      await expect(page.locator('text=/sleep/i')).toBeVisible();
    });

    test('should display recommendations', async ({ page }) => {
      await completeAssessment(page);
      
      // Should have recommendations section
      await expect(page.locator('text=/recommendations/i')).toBeVisible();
    });

    test('should allow starting new assessment', async ({ page }) => {
      await completeAssessment(page);
      
      // Click new assessment button
      await page.click('button:has-text("New Assessment"), button:has-text("Start Over")');
      
      // Should return to first step
      await expect(page.locator('text=Diet')).toBeVisible();
      
      // Form should be reset
      const waterInput = page.locator('input[name="waterIntake"]');
      const value = await waterInput.inputValue();
      expect(value === '' || value === '0').toBeTruthy();
    });
  });

  test.describe('Responsive Design', () => {
    test('should work on mobile viewport', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      
      await expect(page.locator('text=Diet')).toBeVisible();
      
      await page.fill('input[name="waterIntake"]', '2');
      await page.click('button:has-text("Next")');
      
      await expect(page.locator('text=Activity')).toBeVisible();
    });

    test('should work on tablet viewport', async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 });
      
      await expect(page.locator('text=Diet')).toBeVisible();
      
      await page.fill('input[name="waterIntake"]', '2');
      await page.click('button:has-text("Next")');
      
      await expect(page.locator('text=Activity')).toBeVisible();
    });

    test('should work on desktop viewport', async ({ page }) => {
      await page.setViewportSize({ width: 1920, height: 1080 });
      
      await expect(page.locator('text=Diet')).toBeVisible();
      
      await page.fill('input[name="waterIntake"]', '2');
      await page.click('button:has-text("Next")');
      
      await expect(page.locator('text=Activity')).toBeVisible();
    });
  });

  test.describe('Accessibility', () => {
    test('should support keyboard navigation', async ({ page }) => {
      // Tab through form fields
      await page.keyboard.press('Tab');
      
      // First input should be focused
      const focusedElement = page.locator(':focus');
      await expect(focusedElement).toBeVisible();
      
      // Type in focused field
      await page.keyboard.type('2');
      
      // Continue tabbing
      await page.keyboard.press('Tab');
      await page.keyboard.type('3');
    });

    test('should have proper ARIA labels', async ({ page }) => {
      // Check for aria labels on inputs
      const inputs = page.locator('input');
      const count = await inputs.count();
      
      for (let i = 0; i < count; i++) {
        const input = inputs.nth(i);
        const ariaLabel = await input.getAttribute('aria-label');
        const id = await input.getAttribute('id');
        
        // Should have either aria-label or associated label
        expect(ariaLabel || id).toBeTruthy();
      }
    });

    test('should announce errors to screen readers', async ({ page }) => {
      // Trigger validation error
      await page.click('button:has-text("Next")');
      
      // Error should have role="alert"
      const alert = page.locator('[role="alert"]');
      await expect(alert).toBeVisible();
    });
  });

  test.describe('Error Handling', () => {
    test('should handle network errors gracefully', async ({ page }) => {
      // Simulate offline mode
      await page.context().setOffline(true);
      
      // Try to complete assessment
      await page.fill('input[name="waterIntake"]', '2');
      await page.click('button:has-text("Next")');
      
      await page.fill('input[name="exerciseDuration"]', '30');
      await page.click('button:has-text("Next")');
      
      await page.fill('input[name="duration"]', '8');
      await page.selectOption('select[name="quality"]', 'good');
      await page.click('button:has-text("Submit")');
      
      // Should show error message
      await expect(page.locator('text=/error|failed|network/i')).toBeVisible({ timeout: 10000 });
      
      // Re-enable network
      await page.context().setOffline(false);
    });

    test('should allow retry after error', async ({ page }) => {
      // Simulate offline
      await page.context().setOffline(true);
      
      // Complete and submit
      await page.fill('input[name="waterIntake"]', '2');
      await page.click('button:has-text("Next")');
      await page.fill('input[name="exerciseDuration"]', '30');
      await page.click('button:has-text("Next")');
      await page.fill('input[name="duration"]', '8');
      await page.selectOption('select[name="quality"]', 'good');
      await page.click('button:has-text("Submit")');
      
      // Wait for error
      await expect(page.locator('text=/error|failed/i')).toBeVisible();
      
      // Re-enable network
      await page.context().setOffline(false);
      
      // Click retry
      await page.click('button:has-text("Retry"), button:has-text("Try Again"), button:has-text("Submit")');
      
      // Should succeed
      await expect(page.locator('text=/results|score/i')).toBeVisible({ timeout: 10000 });
    });
  });

  test.describe('Browser Compatibility', () => {
    test('should work in Chrome', async ({ page, browserName }) => {
      test.skip(browserName !== 'chromium', 'Chrome-specific test');
      
      await expect(page.locator('text=Diet')).toBeVisible();
      await page.fill('input[name="waterIntake"]', '2');
      await page.click('button:has-text("Next")');
      await expect(page.locator('text=Activity')).toBeVisible();
    });

    test('should work in Firefox', async ({ page, browserName }) => {
      test.skip(browserName !== 'firefox', 'Firefox-specific test');
      
      await expect(page.locator('text=Diet')).toBeVisible();
      await page.fill('input[name="waterIntake"]', '2');
      await page.click('button:has-text("Next")');
      await expect(page.locator('text=Activity')).toBeVisible();
    });

    test('should work in Safari', async ({ page, browserName }) => {
      test.skip(browserName !== 'webkit', 'Safari-specific test');
      
      await expect(page.locator('text=Diet')).toBeVisible();
      await page.fill('input[name="waterIntake"]', '2');
      await page.click('button:has-text("Next")');
      await expect(page.locator('text=Activity')).toBeVisible();
    });
  });

  test.describe('Performance', () => {
    test('should load within acceptable time', async ({ page }) => {
      const startTime = Date.now();
      await page.goto('http://localhost:5173');
      await expect(page.locator('text=Diet')).toBeVisible();
      const loadTime = Date.now() - startTime;
      
      // Should load within 3 seconds
      expect(loadTime).toBeLessThan(3000);
    });

    test('should respond to interactions quickly', async ({ page }) => {
      await page.fill('input[name="waterIntake"]', '2');
      
      const startTime = Date.now();
      await page.click('button:has-text("Next")');
      await expect(page.locator('text=Activity')).toBeVisible();
      const responseTime = Date.now() - startTime;
      
      // Should respond within 1 second
      expect(responseTime).toBeLessThan(1000);
    });
  });

  test.describe('Data Persistence', () => {
    test('should maintain form state during navigation', async ({ page }) => {
      // Fill multiple forms
      await page.fill('input[name="waterIntake"]', '2.5');
      await page.fill('input[name="fruits"]', '3');
      await page.click('button:has-text("Next")');
      
      await page.fill('input[name="exerciseDuration"]', '45');
      await page.click('button:has-text("Next")');
      
      // Navigate back twice
      await page.click('button:has-text("Back"), button:has-text("Previous")');
      await expect(page.locator('input[name="exerciseDuration"]')).toHaveValue('45');
      
      await page.click('button:has-text("Back"), button:has-text("Previous")');
      await expect(page.locator('input[name="waterIntake"]')).toHaveValue('2.5');
      await expect(page.locator('input[name="fruits"]')).toHaveValue('3');
    });
  });
});
