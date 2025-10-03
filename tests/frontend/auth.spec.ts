import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';

test.describe('Authentication Flow', () => {
  
  test('should register a new user successfully', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    const dashboardPage = new DashboardPage(page);
    
    await registerPage.goto();
    
    const timestamp = Date.now();
    await registerPage.register(
      `test${timestamp}@example.com`,
      `testuser${timestamp}`,
      'TestPassword123!'
    );
    
    // Should redirect to dashboard after registration
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
    await expect(dashboardPage.logSleepButton).toBeVisible({ timeout: 5000 });
  });

  test('should show error for duplicate email registration', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    
    // Register first user
    await registerPage.goto();
    const timestamp = Date.now();
    const email = `duplicate${timestamp}@example.com`;
    
    await registerPage.register(email, `user${timestamp}`, 'Password123!');
    
    // Wait for registration to complete
    await page.waitForURL(/\/(dashboard|login)/, { timeout: 10000 });
    
    // Try to register again with same email
    await registerPage.goto();
    await registerPage.register(email, `anotheruser${timestamp}`, 'Password123!');
    
    // Should show error message
    await expect(registerPage.errorMessage).toBeVisible({ timeout: 5000 });
  });

  test('should login with valid credentials', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    
    // First register a user
    await registerPage.goto();
    const timestamp = Date.now();
    const email = `login${timestamp}@example.com`;
    const password = 'LoginPass123!';
    
    await registerPage.register(email, `loginuser${timestamp}`, password);
    await page.waitForURL(/\/dashboard/, { timeout: 10000 });
    
    // Logout (navigate to login)
    await loginPage.goto();
    
    // Login with same credentials
    await loginPage.login(email, password);
    
    // Should be on dashboard
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
    await expect(dashboardPage.logSleepButton).toBeVisible();
  });

  test('should show error for invalid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    
    await loginPage.goto();
    await loginPage.login('invalid@example.com', 'WrongPassword123!');
    
    // Should show error
    await expect(loginPage.errorMessage).toBeVisible({ timeout: 5000 });
  });

  test('should navigate between login and register', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const registerPage = new RegisterPage(page);
    
    await loginPage.goto();
    await expect(page).toHaveURL(/\/login/);
    
    await loginPage.goToRegister();
    await expect(page).toHaveURL(/\/register/);
    
    await registerPage.goToLogin();
    await expect(page).toHaveURL(/\/login/);
  });

  test('should validate password requirements', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    
    await registerPage.goto();
    
    const timestamp = Date.now();
    // Try with short password
    await registerPage.register(
      `test${timestamp}@example.com`,
      `user${timestamp}`,
      'short'
    );
    
    // Should show validation error or stay on register page
    await page.waitForTimeout(1000);
    const currentUrl = page.url();
    expect(currentUrl).toContain('/register');
  });
});

test.describe('Authentication - Accessibility', () => {
  
  test('login page should be keyboard navigable', async ({ page }) => {
    const loginPage = new LoginPage(page);
    
    await loginPage.goto();
    
    // Tab through form elements
    await page.keyboard.press('Tab');
    await expect(loginPage.emailInput).toBeFocused();
    
    await page.keyboard.press('Tab');
    await expect(loginPage.passwordInput).toBeFocused();
    
    await page.keyboard.press('Tab');
    await expect(loginPage.loginButton).toBeFocused();
  });

  test('register page should have proper ARIA labels', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    
    await registerPage.goto();
    
    // Check for accessible labels
    await expect(registerPage.emailInput).toBeVisible();
    await expect(registerPage.usernameInput).toBeVisible();
    await expect(registerPage.passwordInput).toBeVisible();
    
    // Verify inputs have labels or aria-labels
    const emailLabel = await registerPage.emailInput.getAttribute('aria-label');
    const hasEmailLabel = emailLabel || await page.locator('label[for]').count() > 0;
    expect(hasEmailLabel).toBeTruthy();
  });
});
