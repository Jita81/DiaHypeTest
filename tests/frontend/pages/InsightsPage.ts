import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for Insights Page
 */
export class InsightsPage {
  readonly page: Page;
  readonly overallScore: Locator;
  readonly insightsList: Locator;
  readonly periodSelector: Locator;

  constructor(page: Page) {
    this.page = page;
    this.overallScore = page.locator('[data-testid="overall-score"]').or(
      page.locator('text=/overall.*score/i').locator('..')
    );
    this.insightsList = page.locator('[data-testid="insights-list"], .insights');
    this.periodSelector = page.locator('select').or(
      page.getByRole('button', { name: /7 days|14 days|30 days|90 days/i })
    );
  }

  async goto() {
    await this.page.goto('/insights');
  }

  async selectPeriod(days: number) {
    const select = this.page.locator('select');
    if (await select.isVisible({ timeout: 1000 }).catch(() => false)) {
      await select.selectOption({ value: days.toString() });
    } else {
      const button = this.page.getByRole('button', { name: new RegExp(`${days}.*days`, 'i') });
      await button.click();
    }
  }

  async getInsightCount(): Promise<number> {
    try {
      // Try to find insights by common patterns
      const insights = await this.page.locator('[class*="insight"], [data-testid*="insight"]').count();
      if (insights > 0) return insights;
      
      // Fallback: look for severity indicators
      return await this.page.locator('text=/warning|critical|info/i').count();
    } catch {
      return 0;
    }
  }

  async getInsightBySeverity(severity: 'info' | 'warning' | 'critical') {
    return this.page.locator(`[data-severity="${severity}"]`).or(
      this.page.locator(`text=${severity}`).locator('..')
    );
  }

  async hasOverallScore(): Promise<boolean> {
    try {
      const scoreVisible = await this.overallScore.isVisible({ timeout: 2000 });
      if (scoreVisible) return true;
    } catch {}
    
    // Fallback: check for numeric score
    const scorePattern = /\d+\/100|\d+%/;
    const hasScore = await this.page.locator(`text=${scorePattern}`).count();
    return hasScore > 0;
  }
}
