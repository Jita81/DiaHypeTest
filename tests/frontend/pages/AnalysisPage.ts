import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for Analysis Page
 */
export class AnalysisPage {
  readonly page: Page;
  readonly durationChart: Locator;
  readonly qualityChart: Locator;
  readonly weekdayChart: Locator;
  readonly periodSelector: Locator;
  readonly statistics: Locator;

  constructor(page: Page) {
    this.page = page;
    this.durationChart = page.locator('[data-testid="duration-chart"], .duration-chart').or(
      page.locator('text=/sleep duration/i').locator('..').locator('..')
    );
    this.qualityChart = page.locator('[data-testid="quality-chart"], .quality-chart').or(
      page.locator('text=/quality.*mood.*energy/i').locator('..').locator('..')
    );
    this.weekdayChart = page.locator('[data-testid="weekday-chart"], .weekday-chart').or(
      page.locator('text=/weekday/i').locator('..').locator('..')
    );
    this.periodSelector = page.locator('select').or(
      page.getByRole('button', { name: /7 days|14 days|30 days|90 days/i })
    );
    this.statistics = page.locator('[data-testid="statistics"], .statistics');
  }

  async goto() {
    await this.page.goto('/analysis');
  }

  async selectPeriod(days: number) {
    // Try select dropdown first
    const select = this.page.locator('select');
    if (await select.isVisible({ timeout: 1000 }).catch(() => false)) {
      await select.selectOption({ value: days.toString() });
    } else {
      // Try button approach
      const button = this.page.getByRole('button', { name: new RegExp(`${days}.*days`, 'i') });
      await button.click();
    }
  }

  async waitForChartsToLoad() {
    // Wait for charts to render (they typically have SVG elements)
    await this.page.locator('svg').first().waitFor({ state: 'visible', timeout: 10000 });
  }

  async getChartCount(): Promise<number> {
    return await this.page.locator('svg').count();
  }

  async hasStatistics(): Promise<boolean> {
    try {
      return await this.statistics.isVisible({ timeout: 2000 });
    } catch {
      // Check if there are any statistics-like elements
      const statsElements = await this.page.locator('text=/average|total|consistency/i').count();
      return statsElements > 0;
    }
  }
}
