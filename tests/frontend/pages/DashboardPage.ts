/**
 * Page Object Model for the main Dashboard/Activity Assessment page.
 * 
 * This class encapsulates all interactions with the dashboard page,
 * providing a clean API for E2E tests.
 */

import { Page, Locator } from '@playwright/test';

export class DashboardPage {
  readonly page: Page;
  
  // Header elements
  readonly heading: Locator;
  readonly guidelinesToggle: Locator;
  
  // Form input elements
  readonly vigorousDaysInput: Locator;
  readonly vigorousMinutesInput: Locator;
  readonly moderateDaysInput: Locator;
  readonly moderateMinutesInput: Locator;
  readonly walkingDaysInput: Locator;
  readonly walkingMinutesInput: Locator;
  readonly sittingHoursInput: Locator;
  readonly ageInput: Locator;
  readonly bmiInput: Locator;
  readonly familyHistoryCheckbox: Locator;
  
  // Form actions
  readonly submitButton: Locator;
  readonly resetButton: Locator;
  
  // Results elements
  readonly resultsSection: Locator;
  readonly riskLevelDisplay: Locator;
  readonly activityLevelDisplay: Locator;
  readonly metMinutesDisplay: Locator;
  readonly recommendationsList: Locator;
  
  // Error/Loading states
  readonly loadingIndicator: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    
    // Header
    this.heading = page.getByRole('heading', { name: /physical activity assessment/i });
    this.guidelinesToggle = page.getByRole('button', { name: /guidelines/i });
    
    // Form inputs
    this.vigorousDaysInput = page.getByLabel(/vigorous.*days/i);
    this.vigorousMinutesInput = page.getByLabel(/vigorous.*minutes/i);
    this.moderateDaysInput = page.getByLabel(/moderate.*days/i);
    this.moderateMinutesInput = page.getByLabel(/moderate.*minutes/i);
    this.walkingDaysInput = page.getByLabel(/walking.*days/i);
    this.walkingMinutesInput = page.getByLabel(/walking.*minutes/i);
    this.sittingHoursInput = page.getByLabel(/sitting.*hours/i);
    this.ageInput = page.getByLabel(/age/i);
    this.bmiInput = page.getByLabel(/bmi/i);
    this.familyHistoryCheckbox = page.getByLabel(/family history/i);
    
    // Form actions
    this.submitButton = page.getByRole('button', { name: /calculate|assess|submit/i });
    this.resetButton = page.getByRole('button', { name: /reset|clear/i });
    
    // Results
    this.resultsSection = page.locator('[data-testid="results"]').or(page.locator('.results'));
    this.riskLevelDisplay = page.locator('[data-testid="risk-level"]');
    this.activityLevelDisplay = page.locator('[data-testid="activity-level"]');
    this.metMinutesDisplay = page.locator('[data-testid="met-minutes"]');
    this.recommendationsList = page.locator('[data-testid="recommendations"]');
    
    // States
    this.loadingIndicator = page.getByText(/loading|calculating/i);
    this.errorMessage = page.locator('[role="alert"]').or(page.locator('.error'));
  }

  /**
   * Navigate to the dashboard page
   */
  async goto() {
    await this.page.goto('/');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Fill out the activity assessment form
   */
  async fillAssessmentForm(data: {
    vigorousDays: number;
    vigorousMinutes: number;
    moderateDays: number;
    moderateMinutes: number;
    walkingDays: number;
    walkingMinutes: number;
    sittingHours: number;
    age: number;
    bmi?: number;
    familyHistory?: boolean;
  }) {
    await this.vigorousDaysInput.fill(data.vigorousDays.toString());
    await this.vigorousMinutesInput.fill(data.vigorousMinutes.toString());
    await this.moderateDaysInput.fill(data.moderateDays.toString());
    await this.moderateMinutesInput.fill(data.moderateMinutes.toString());
    await this.walkingDaysInput.fill(data.walkingDays.toString());
    await this.walkingMinutesInput.fill(data.walkingMinutes.toString());
    await this.sittingHoursInput.fill(data.sittingHours.toString());
    await this.ageInput.fill(data.age.toString());
    
    if (data.bmi !== undefined) {
      await this.bmiInput.fill(data.bmi.toString());
    }
    
    if (data.familyHistory !== undefined && data.familyHistory) {
      await this.familyHistoryCheckbox.check();
    }
  }

  /**
   * Submit the assessment form
   */
  async submitAssessment() {
    await this.submitButton.click();
  }

  /**
   * Fill and submit the form in one action
   */
  async completeAssessment(data: Parameters<typeof this.fillAssessmentForm>[0]) {
    await this.fillAssessmentForm(data);
    await this.submitAssessment();
    // Wait for results to appear
    await this.page.waitForSelector('[data-testid="results"]', { 
      state: 'visible',
      timeout: 10000 
    }).catch(() => {
      // Fallback if data-testid is not present
      return this.page.waitForSelector('.results', { state: 'visible', timeout: 10000 });
    });
  }

  /**
   * Get the displayed risk level
   */
  async getRiskLevel(): Promise<string> {
    const text = await this.riskLevelDisplay.textContent();
    return text?.toLowerCase().trim() || '';
  }

  /**
   * Get the displayed activity level
   */
  async getActivityLevel(): Promise<string> {
    const text = await this.activityLevelDisplay.textContent();
    return text?.toLowerCase().trim() || '';
  }

  /**
   * Check if results are visible
   */
  async areResultsVisible(): Promise<boolean> {
    return await this.resultsSection.isVisible();
  }

  /**
   * Check if error message is displayed
   */
  async isErrorDisplayed(): Promise<boolean> {
    return await this.errorMessage.isVisible();
  }

  /**
   * Get all recommendations
   */
  async getRecommendations(): Promise<string[]> {
    const items = await this.recommendationsList.locator('li, p').all();
    const recommendations: string[] = [];
    
    for (const item of items) {
      const text = await item.textContent();
      if (text) {
        recommendations.push(text.trim());
      }
    }
    
    return recommendations;
  }

  /**
   * Toggle guidelines visibility
   */
  async toggleGuidelines() {
    await this.guidelinesToggle.click();
  }

  /**
   * Reset the form
   */
  async resetForm() {
    await this.resetButton.click();
  }

  /**
   * Check accessibility - verify form has proper labels
   */
  async checkFormAccessibility(): Promise<boolean> {
    // Check that all inputs have associated labels
    const inputs = [
      this.vigorousDaysInput,
      this.vigorousMinutesInput,
      this.moderateDaysInput,
      this.moderateMinutesInput,
      this.walkingDaysInput,
      this.walkingMinutesInput,
      this.sittingHoursInput,
      this.ageInput,
    ];

    for (const input of inputs) {
      const hasLabel = await input.getAttribute('aria-label') !== null ||
                       await input.getAttribute('id') !== null;
      if (!hasLabel) return false;
    }

    return true;
  }
}
