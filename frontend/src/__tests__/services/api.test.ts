/**
 * API Service Tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import axios from 'axios';
import { fetchQuestionnaire, submitQuestionnaire } from '../../services/api';

// Mock axios
vi.mock('axios');
const mockedAxios = axios as  typeof axios & {
  create: ReturnType<typeof vi.fn>;
};

describe('API Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('fetchQuestionnaire', () => {
    it('should fetch questionnaire data successfully', async () => {
      const mockData = {
        metadata: {
          title: 'Test Questionnaire',
          description: 'Test description',
          version: '1.0.0',
          estimatedTime: 10,
          totalQuestions: 5
        },
        questions: []
      };

      const mockAxiosInstance = {
        get: vi.fn().mockResolvedValue({ data: mockData }),
        post: vi.fn(),
        interceptors: {
          response: {
            use: vi.fn()
          }
        }
      };

      mockedAxios.create = vi.fn().mockReturnValue(mockAxiosInstance);

      // Need to re-import to get the mocked instance
      const { fetchQuestionnaire: fetchQ } = await import('../../services/api');
      const result = await fetchQ();

      expect(result).toEqual(mockData);
    });

    it('should throw error when fetch fails', async () => {
      const mockAxiosInstance = {
        get: vi.fn().mockRejectedValue(new Error('Network error')),
        post: vi.fn(),
        interceptors: {
          response: {
            use: vi.fn()
          }
        }
      };

      mockedAxios.create = vi.fn().mockReturnValue(mockAxiosInstance);

      const { fetchQuestionnaire: fetchQ } = await import('../../services/api');
      
      await expect(fetchQ()).rejects.toThrow('Failed to load questionnaire');
    });
  });

  describe('submitQuestionnaire', () => {
    it('should submit responses successfully', async () => {
      const mockResponses = [
        { questionId: 'q1', answer: 'yes' }
      ];

      const mockResult = {
        id: 'assessment-123',
        overallScore: 50,
        riskLevel: 'moderate' as const,
        categoryScores: [],
        recommendations: [],
        submittedAt: new Date().toISOString()
      };

      const mockAxiosInstance = {
        get: vi.fn(),
        post: vi.fn().mockResolvedValue({ data: mockResult }),
        interceptors: {
          response: {
            use: vi.fn()
          }
        }
      };

      mockedAxios.create = vi.fn().mockReturnValue(mockAxiosInstance);
      mockedAxios.isAxiosError = vi.fn().mockReturnValue(false);

      const { submitQuestionnaire: submitQ } = await import('../../services/api');
      const result = await submitQ(mockResponses);

      expect(result).toEqual(mockResult);
    });
  });
});
