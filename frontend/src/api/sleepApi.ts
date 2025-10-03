/**
 * API client for sleep assessment endpoints
 * Handles all HTTP requests to the backend API
 */

import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export interface SleepSession {
  id?: number
  bed_time: string
  wake_time: string
  duration_hours?: number
  quality_rating: number
  mood_rating?: number
  energy_level?: number
  notes?: string
  created_at?: string
  updated_at?: string
}

export interface SleepStatistics {
  average_duration: number
  average_quality: number
  average_mood?: number
  average_energy?: number
  total_sessions: number
  consistency_score: number
  sleep_debt_hours: number
}

export interface SleepTrend {
  date: string
  duration: number
  quality: number
  mood?: number
  energy?: number
}

export interface SleepAnalysis {
  period_days: number
  statistics: SleepStatistics
  trends: SleepTrend[]
  patterns: any
}

export interface HealthInsight {
  category: string
  severity: string
  title: string
  description: string
  recommendation: string
}

export interface HealthInsights {
  overall_score: number
  insights: HealthInsight[]
  correlations: Record<string, number>
}

/**
 * Sleep API Client
 */
export const sleepApi = {
  /**
   * Create a new sleep session
   */
  createSession: async (sessionData: SleepSession): Promise<SleepSession> => {
    const response = await axios.post(`${API_BASE_URL}/sleep`, sessionData)
    return response.data
  },

  /**
   * Get all sleep sessions with optional filters
   */
  getSessions: async (params?: {
    skip?: number
    limit?: number
    start_date?: string
    end_date?: string
  }): Promise<SleepSession[]> => {
    const response = await axios.get(`${API_BASE_URL}/sleep`, { params })
    return response.data
  },

  /**
   * Get a specific sleep session by ID
   */
  getSession: async (sessionId: number): Promise<SleepSession> => {
    const response = await axios.get(`${API_BASE_URL}/sleep/${sessionId}`)
    return response.data
  },

  /**
   * Update an existing sleep session
   */
  updateSession: async (sessionId: number, sessionData: SleepSession): Promise<SleepSession> => {
    const response = await axios.put(`${API_BASE_URL}/sleep/${sessionId}`, sessionData)
    return response.data
  },

  /**
   * Delete a sleep session
   */
  deleteSession: async (sessionId: number): Promise<void> => {
    await axios.delete(`${API_BASE_URL}/sleep/${sessionId}`)
  },

  /**
   * Get sleep analysis for a specified period
   */
  getAnalysis: async (days: number = 30): Promise<SleepAnalysis> => {
    const response = await axios.get(`${API_BASE_URL}/analysis`, {
      params: { days }
    })
    return response.data
  },

  /**
   * Get health insights based on sleep patterns
   */
  getInsights: async (days: number = 30): Promise<HealthInsights> => {
    const response = await axios.get(`${API_BASE_URL}/insights`, {
      params: { days }
    })
    return response.data
  }
}
