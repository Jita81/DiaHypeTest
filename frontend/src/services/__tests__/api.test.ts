/**
 * Tests for API service.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import axios from 'axios';
import { activityApi, ApiError } from '../api';
import type { PhysicalActivityInput } from '../../types/activity';

vi.mock('axios');

describe('activityApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('assessActivity', () => {
    const mockInput: PhysicalActivityInput = {
      vigorous_days: 3,
      vigorous_minutes_per_day: 30,
      moderate_days: 4,
      moderate_minutes_per_day: 40,
      walking_days: 5,
      walking_minutes_per_day: 30,
      sitting_hours_per_day: 7,
      age: 35,
      bmi: 24,
      family_history_diabetes: false,
    };

    it('successfully submits assessment', async () => {
      const mockResponse = {
        data: {
          metrics: {
            total_met_minutes: 1500,
            activity_level: 'high',
          },
          risk_assessment: {
            risk_level: 'low',
            risk_score: 25,
          },
        },
      };

      vi.mocked(axios.post).mockResolvedValue(mockResponse);

      const result = await activityApi.assessActivity(mockInput);

      expect(axios.post).toHaveBeenCalledWith(
        expect.stringContaining('/activity/assess'),
        mockInput,
        expect.objectContaining({
          headers: { 'Content-Type': 'application/json' },
        })
      );

      expect(result).toEqual(mockResponse.data);
    });

    it('throws ApiError on network failure', async () => {
      const mockError = {
        isAxiosError: true,
        response: {
          status: 500,
          data: { detail: 'Server error' },
        },
      };

      vi.mocked(axios.isAxiosError).mockReturnValue(true);
      vi.mocked(axios.post).mockRejectedValue(mockError);

      await expect(activityApi.assessActivity(mockInput)).rejects.toThrow(ApiError);
    });

    it('handles validation errors', async () => {
      const mockError = {
        isAxiosError: true,
        response: {
          status: 422,
          data: { detail: 'Validation failed' },
        },
      };

      vi.mocked(axios.isAxiosError).mockReturnValue(true);
      vi.mocked(axios.post).mockRejectedValue(mockError);

      await expect(activityApi.assessActivity(mockInput)).rejects.toThrow(ApiError);
      
      try {
        await activityApi.assessActivity(mockInput);
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError);
        expect((error as ApiError).statusCode).toBe(422);
      }
    });
  });

  describe('getGuidelines', () => {
    it('fetches guidelines successfully', async () => {
      const mockGuidelines = {
        data: {
          who_guidelines_2020: {},
          met_values: {},
        },
      };

      vi.mocked(axios.get).mockResolvedValue(mockGuidelines);

      const result = await activityApi.getGuidelines();

      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('/activity/guidelines')
      );
      expect(result).toEqual(mockGuidelines.data);
    });

    it('throws ApiError on failure', async () => {
      vi.mocked(axios.isAxiosError).mockReturnValue(true);
      vi.mocked(axios.get).mockRejectedValue(new Error('Network error'));

      await expect(activityApi.getGuidelines()).rejects.toThrow(ApiError);
    });
  });

  describe('getRiskInfo', () => {
    it('fetches risk info successfully', async () => {
      const mockRiskInfo = {
        data: {
          type_2_diabetes_overview: {},
          risk_factors: {},
        },
      };

      vi.mocked(axios.get).mockResolvedValue(mockRiskInfo);

      const result = await activityApi.getRiskInfo();

      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('/activity/risk-info')
      );
      expect(result).toEqual(mockRiskInfo.data);
    });
  });
});

describe('ApiError', () => {
  it('creates error with message and status code', () => {
    const error = new ApiError('Test error', 400, { detail: 'Bad request' });

    expect(error.message).toBe('Test error');
    expect(error.statusCode).toBe(400);
    expect(error.details).toEqual({ detail: 'Bad request' });
    expect(error.name).toBe('ApiError');
  });

  it('creates error without status code', () => {
    const error = new ApiError('Test error');

    expect(error.message).toBe('Test error');
    expect(error.statusCode).toBeUndefined();
  });
});
