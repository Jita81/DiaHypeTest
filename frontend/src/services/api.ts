/**
 * API service for communicating with the backend.
 * 
 * Handles all HTTP requests to the DiaHypeTest API with proper error handling
 * and type safety.
 */

import axios, { AxiosError } from 'axios';
import type { PhysicalActivityInput, AssessmentResponse } from '../types/activity';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1';

/**
 * Custom error class for API errors.
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * API client for physical activity assessment.
 */
export const activityApi = {
  /**
   * Submit physical activity assessment.
   * 
   * @param data - Physical activity input data
   * @returns Assessment response with metrics and risk evaluation
   * @throws ApiError if the request fails
   */
  async assessActivity(data: PhysicalActivityInput): Promise<AssessmentResponse> {
    try {
      const response = await axios.post<AssessmentResponse>(
        `${API_BASE_URL}/activity/assess`,
        data,
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<{ detail: string }>;
        throw new ApiError(
          axiosError.response?.data?.detail || 'Failed to assess activity',
          axiosError.response?.status,
          axiosError.response?.data
        );
      }
      throw new ApiError('An unexpected error occurred');
    }
  },

  /**
   * Get WHO physical activity guidelines.
   * 
   * @returns Activity guidelines and recommendations
   */
  async getGuidelines(): Promise<unknown> {
    try {
      const response = await axios.get(`${API_BASE_URL}/activity/guidelines`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new ApiError('Failed to fetch guidelines');
      }
      throw error;
    }
  },

  /**
   * Get diabetes risk information.
   * 
   * @returns Information about diabetes risk factors and prevention
   */
  async getRiskInfo(): Promise<unknown> {
    try {
      const response = await axios.get(`${API_BASE_URL}/activity/risk-info`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new ApiError('Failed to fetch risk information');
      }
      throw error;
    }
  },
};
