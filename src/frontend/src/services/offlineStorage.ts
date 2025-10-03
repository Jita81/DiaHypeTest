import localforage from 'localforage';
import { QuestionnaireResponse, SaveProgressRequest } from '../../../shared/types';

/**
 * Offline Storage Service
 * Manages offline data storage and synchronization
 */

// Initialize localforage instances
const questionnaireStore = localforage.createInstance({
  name: 'diet-assessment',
  storeName: 'questionnaires',
});

const syncQueue = localforage.createInstance({
  name: 'diet-assessment',
  storeName: 'sync_queue',
});

interface PendingSync {
  id: string;
  type: 'save_progress' | 'complete_questionnaire' | 'submit_assessment';
  data: any;
  timestamp: Date;
  retries: number;
}

/**
 * Save questionnaire responses offline
 */
export async function saveResponsesOffline(
  questionnaireId: string,
  responses: Record<string, QuestionnaireResponse>
): Promise<void> {
  try {
    await questionnaireStore.setItem(questionnaireId, {
      responses,
      lastSaved: new Date(),
    });
    console.log('Responses saved offline:', questionnaireId);
  } catch (error) {
    console.error('Failed to save responses offline:', error);
    throw error;
  }
}

/**
 * Get questionnaire responses from offline storage
 */
export async function getResponsesOffline(
  questionnaireId: string
): Promise<Record<string, QuestionnaireResponse> | null> {
  try {
    const data: any = await questionnaireStore.getItem(questionnaireId);
    return data?.responses || null;
  } catch (error) {
    console.error('Failed to get responses offline:', error);
    return null;
  }
}

/**
 * Add item to sync queue
 */
export async function addToSyncQueue(item: Omit<PendingSync, 'timestamp' | 'retries'>): Promise<void> {
  try {
    const pendingSync: PendingSync = {
      ...item,
      timestamp: new Date(),
      retries: 0,
    };
    
    await syncQueue.setItem(item.id, pendingSync);
    console.log('Added to sync queue:', item.id);
  } catch (error) {
    console.error('Failed to add to sync queue:', error);
    throw error;
  }
}

/**
 * Get all items in sync queue
 */
export async function getSyncQueue(): Promise<PendingSync[]> {
  try {
    const items: PendingSync[] = [];
    await syncQueue.iterate((value: any) => {
      items.push(value);
    });
    return items.sort((a, b) => 
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
  } catch (error) {
    console.error('Failed to get sync queue:', error);
    return [];
  }
}

/**
 * Remove item from sync queue
 */
export async function removeFromSyncQueue(id: string): Promise<void> {
  try {
    await syncQueue.removeItem(id);
    console.log('Removed from sync queue:', id);
  } catch (error) {
    console.error('Failed to remove from sync queue:', error);
  }
}

/**
 * Update retry count for sync item
 */
export async function updateSyncRetry(id: string): Promise<void> {
  try {
    const item: any = await syncQueue.getItem(id);
    if (item) {
      item.retries += 1;
      await syncQueue.setItem(id, item);
    }
  } catch (error) {
    console.error('Failed to update sync retry:', error);
  }
}

/**
 * Clear all offline data
 */
export async function clearOfflineData(): Promise<void> {
  try {
    await Promise.all([
      questionnaireStore.clear(),
      syncQueue.clear(),
    ]);
    console.log('Offline data cleared');
  } catch (error) {
    console.error('Failed to clear offline data:', error);
  }
}

/**
 * Get storage usage info
 */
export async function getStorageInfo(): Promise<{
  questionnaireCount: number;
  syncQueueCount: number;
}> {
  try {
    const [questionnaireCount, syncQueueCount] = await Promise.all([
      questionnaireStore.length(),
      syncQueue.length(),
    ]);

    return {
      questionnaireCount,
      syncQueueCount,
    };
  } catch (error) {
    console.error('Failed to get storage info:', error);
    return {
      questionnaireCount: 0,
      syncQueueCount: 0,
    };
  }
}

/**
 * Sync pending changes when online
 */
export async function syncPendingChanges(
  onSync: (item: PendingSync) => Promise<boolean>
): Promise<{ synced: number; failed: number }> {
  const items = await getSyncQueue();
  let synced = 0;
  let failed = 0;

  for (const item of items) {
    try {
      const success = await onSync(item);
      
      if (success) {
        await removeFromSyncQueue(item.id);
        synced++;
      } else {
        // Max 3 retries
        if (item.retries >= 3) {
          await removeFromSyncQueue(item.id);
          failed++;
          console.error('Max retries reached for:', item.id);
        } else {
          await updateSyncRetry(item.id);
          failed++;
        }
      }
    } catch (error) {
      console.error('Sync failed for item:', item.id, error);
      await updateSyncRetry(item.id);
      failed++;
    }
  }

  console.log(`Sync completed: ${synced} synced, ${failed} failed`);
  return { synced, failed };
}

/**
 * Auto-save functionality
 */
export class AutoSave {
  private timeoutId: NodeJS.Timeout | null = null;
  private readonly delay: number;
  private readonly onSave: () => Promise<void>;

  constructor(onSave: () => Promise<void>, delay: number = 2000) {
    this.onSave = onSave;
    this.delay = delay;
  }

  /**
   * Trigger auto-save after delay
   */
  trigger(): void {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }

    this.timeoutId = setTimeout(async () => {
      try {
        await this.onSave();
        console.log('Auto-save completed');
      } catch (error) {
        console.error('Auto-save failed:', error);
      }
    }, this.delay);
  }

  /**
   * Cancel pending auto-save
   */
  cancel(): void {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }

  /**
   * Force immediate save
   */
  async saveNow(): Promise<void> {
    this.cancel();
    await this.onSave();
  }
}

export default {
  saveResponsesOffline,
  getResponsesOffline,
  addToSyncQueue,
  getSyncQueue,
  removeFromSyncQueue,
  updateSyncRetry,
  clearOfflineData,
  getStorageInfo,
  syncPendingChanges,
  AutoSave,
};
