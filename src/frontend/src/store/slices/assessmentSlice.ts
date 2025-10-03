import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { AssessmentResult, AssessmentSummary } from '../../../../shared/types';
import * as assessmentApi from '../../services/api';

/**
 * Assessment Slice
 * Manages assessment results and history
 */

interface AssessmentState {
  currentAssessment: AssessmentResult | null;
  assessmentHistory: AssessmentResult[];
  summary: AssessmentSummary | null;
  loading: boolean;
  submitting: boolean;
  error: string | null;
}

const initialState: AssessmentState = {
  currentAssessment: null,
  assessmentHistory: [],
  summary: null,
  loading: false,
  submitting: false,
  error: null,
};

// Async thunks
export const submitAssessment = createAsyncThunk(
  'assessment/submit',
  async (questionnaireId: string, { rejectWithValue }) => {
    try {
      return await assessmentApi.submitAssessment(questionnaireId);
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to submit assessment');
    }
  }
);

export const fetchAssessment = createAsyncThunk(
  'assessment/fetch',
  async (assessmentId: string, { rejectWithValue }) => {
    try {
      return await assessmentApi.getAssessment(assessmentId);
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch assessment');
    }
  }
);

export const fetchAssessmentHistory = createAsyncThunk(
  'assessment/fetchHistory',
  async (_, { rejectWithValue }) => {
    try {
      return await assessmentApi.getAssessmentHistory();
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch assessment history');
    }
  }
);

export const fetchAssessmentSummary = createAsyncThunk(
  'assessment/fetchSummary',
  async (_, { rejectWithValue }) => {
    try {
      return await assessmentApi.getAssessmentSummary();
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch assessment summary');
    }
  }
);

const assessmentSlice = createSlice({
  name: 'assessment',
  initialState,
  reducers: {
    clearCurrentAssessment: (state) => {
      state.currentAssessment = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Submit assessment
    builder
      .addCase(submitAssessment.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(submitAssessment.fulfilled, (state, action) => {
        state.submitting = false;
        state.currentAssessment = action.payload;
      })
      .addCase(submitAssessment.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      });

    // Fetch assessment
    builder
      .addCase(fetchAssessment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAssessment.fulfilled, (state, action) => {
        state.loading = false;
        state.currentAssessment = action.payload;
      })
      .addCase(fetchAssessment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch history
    builder
      .addCase(fetchAssessmentHistory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAssessmentHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.assessmentHistory = action.payload.items;
      })
      .addCase(fetchAssessmentHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch summary
    builder
      .addCase(fetchAssessmentSummary.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAssessmentSummary.fulfilled, (state, action) => {
        state.loading = false;
        state.summary = action.payload;
      })
      .addCase(fetchAssessmentSummary.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearCurrentAssessment, clearError } = assessmentSlice.actions;
export default assessmentSlice.reducer;
