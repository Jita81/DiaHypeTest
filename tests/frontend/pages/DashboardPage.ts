import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for Dashboard Page
 */
export class DashboardPage {
  readonly page: Page;
  readonly logSleepButton: Locator;
  readonly averageDurationCard: Locator;
  readonly averageQualityCard: Locator;
  readonly consistencyScoreCard: Locator;
  readonly totalSessionsCard: Locator;
  readonly recentSessions: Locator;
  readonly viewAnalysisLink: Locator;
  readonly getInsightsLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.logSleepButton = page.getByRole('button', { name: /log sleep/i }).or(
      page.getByRole('link', { name: /log sleep/i })
    );
    this.averageDurationCard = page.locator('text=/avg.*sleep.*duration/i').locator('..');
    this.averageQualityCard = page.locator('text=/avg.*sleep.*quality/i').locator('..');
    this.consistencyScoreCard = page.locator('text=/consistency.*score/i').locator('..');
    this.totalSessionsCard = page.locator('text=/total.*sessions/i').locator('..');
    this.recentSessions = page.locator('text=/recent.*sleep.*sessions/i');
    this.viewAnalysisLink = page.getByRole('link', { name: /view analysis/i });
    this.getInsightsLink = page.getByRole('link', { name: /get insights/i });
  }

  async goto() {
    await this.page.goto('/dashboard');
  }

  async clickLogSleep() {
    await this.logSleepButton.click();
  }

  async goToAnalysis() {
    await this.viewAnalysisLink.click();
  }

  async goToInsights() {
    await this.getInsightsLink.click();
  }

  async getStatValue(cardName: string): Promise<string | null> {
    const card = this.page.locator(`text=/${cardName}/i`).locator('..');
    try {
      return await card.textContent();
    } catch {
      return null;
    }
  }
}
