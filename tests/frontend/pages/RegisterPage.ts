import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for Register Page
 */
export class RegisterPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly registerButton: Locator;
  readonly loginLink: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.getByLabel(/email/i);
    this.usernameInput = page.getByLabel(/username/i);
    this.passwordInput = page.getByLabel(/password/i);
    this.registerButton = page.getByRole('button', { name: /register|sign up/i });
    this.loginLink = page.getByRole('link', { name: /log in|login|sign in/i });
    this.errorMessage = page.locator('.alert-error, [role="alert"]');
  }

  async goto() {
    await this.page.goto('/register');
  }

  async register(email: string, username: string, password: string) {
    await this.emailInput.fill(email);
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.registerButton.click();
  }

  async goToLogin() {
    await this.loginLink.click();
  }

  async getErrorMessage(): Promise<string | null> {
    try {
      return await this.errorMessage.textContent();
    } catch {
      return null;
    }
  }
}
