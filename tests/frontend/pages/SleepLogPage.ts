import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for Sleep Log Page
 */
export class SleepLogPage {
  readonly page: Page;
  readonly bedTimeInput: Locator;
  readonly wakeTimeInput: Locator;
  readonly qualityRatingInput: Locator;
  readonly moodRatingInput: Locator;
  readonly energyLevelInput: Locator;
  readonly notesInput: Locator;
  readonly submitButton: Locator;
  readonly sessionsList: Locator;
  readonly successMessage: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.bedTimeInput = page.getByLabel(/bed.*time/i);
    this.wakeTimeInput = page.getByLabel(/wake.*time/i);
    this.qualityRatingInput = page.getByLabel(/quality/i);
    this.moodRatingInput = page.getByLabel(/mood/i);
    this.energyLevelInput = page.getByLabel(/energy/i);
    this.notesInput = page.getByLabel(/notes/i);
    this.submitButton = page.getByRole('button', { name: /log sleep|save|submit/i });
    this.sessionsList = page.locator('[data-testid="sessions-list"], .sleep-sessions');
    this.successMessage = page.locator('.alert-success, [role="status"]');
    this.errorMessage = page.locator('.alert-error, [role="alert"]');
  }

  async goto() {
    await this.page.goto('/sleep-log');
  }

  async logSleep(data: {
    bedTime: string;
    wakeTime: string;
    quality: number;
    mood?: number;
    energy?: number;
    notes?: string;
  }) {
    await this.bedTimeInput.fill(data.bedTime);
    await this.wakeTimeInput.fill(data.wakeTime);
    await this.qualityRatingInput.fill(data.quality.toString());
    
    if (data.mood) {
      await this.moodRatingInput.fill(data.mood.toString());
    }
    
    if (data.energy) {
      await this.energyLevelInput.fill(data.energy.toString());
    }
    
    if (data.notes) {
      await this.notesInput.fill(data.notes);
    }
    
    await this.submitButton.click();
  }

  async getFirstSession() {
    return this.sessionsList.locator('> *').first();
  }

  async editSession(index: number) {
    const session = this.sessionsList.locator('> *').nth(index);
    const editButton = session.getByRole('button', { name: /edit/i });
    await editButton.click();
  }

  async deleteSession(index: number) {
    const session = this.sessionsList.locator('> *').nth(index);
    const deleteButton = session.getByRole('button', { name: /delete/i });
    await deleteButton.click();
    
    // Confirm deletion if there's a confirmation dialog
    const confirmButton = this.page.getByRole('button', { name: /confirm|yes|delete/i });
    if (await confirmButton.isVisible({ timeout: 1000 }).catch(() => false)) {
      await confirmButton.click();
    }
  }

  async getSessionCount(): Promise<number> {
    try {
      return await this.sessionsList.locator('> *').count();
    } catch {
      return 0;
    }
  }
}
