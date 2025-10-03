import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
  Question,
  QuestionnaireState,
  QuestionnaireResponse,
  SaveProgressRequest,
} from '../../../../shared/types';
import * as questionnaireApi from '../../services/api';

/**
 * Questionnaire Slice
 * Manages questionnaire state and responses
 */

interface QuestionnaireSliceState {
  questions: Question[];
  currentQuestionnaire: QuestionnaireState | null;
  currentStep: number;
  responses: Record<string, QuestionnaireResponse>;
  loading: boolean;
  saving: boolean;
  error: string | null;
  totalSteps: number;
}

const initialState: QuestionnaireSliceState = {
  questions: [],
  currentQuestionnaire: null,
  currentStep: 0,
  responses: {},
  loading: false,
  saving: false,
  error: null,
  totalSteps: 8,
};

// Async thunks
export const fetchQuestions = createAsyncThunk(
  'questionnaire/fetchQuestions',
  async (_, { rejectWithValue }) => {
    try {
      return await questionnaireApi.getQuestions();
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch questions');
    }
  }
);

export const startQuestionnaire = createAsyncThunk(
  'questionnaire/start',
  async (_, { rejectWithValue }) => {
    try {
      return await questionnaireApi.startQuestionnaire();
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to start questionnaire');
    }
  }
);

export const saveProgress = createAsyncThunk(
  'questionnaire/saveProgress',
  async (
    { id, data }: { id: string; data: SaveProgressRequest },
    { rejectWithValue }
  ) => {
    try {
      return await questionnaireApi.saveProgress(id, data);
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to save progress');
    }
  }
);

export const completeQuestionnaire = createAsyncThunk(
  'questionnaire/complete',
  async (id: string, { rejectWithValue }) => {
    try {
      return await questionnaireApi.completeQuestionnaire(id);
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to complete questionnaire');
    }
  }
);

const questionnaireSlice = createSlice({
  name: 'questionnaire',
  initialState,
  reducers: {
    setResponse: (
      state,
      action: PayloadAction<{ questionId: string; value: any }>
    ) => {
      const { questionId, value } = action.payload;
      state.responses[questionId] = {
        questionId,
        value,
        answeredAt: new Date(),
      };
    },
    nextStep: (state) => {
      if (state.currentStep < state.totalSteps - 1) {
        state.currentStep += 1;
      }
    },
    previousStep: (state) => {
      if (state.currentStep > 0) {
        state.currentStep -= 1;
      }
    },
    setStep: (state, action: PayloadAction<number>) => {
      if (action.payload >= 0 && action.payload < state.totalSteps) {
        state.currentStep = action.payload;
      }
    },
    resetQuestionnaire: (state) => {
      state.currentQuestionnaire = null;
      state.currentStep = 0;
      state.responses = {};
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch questions
    builder
      .addCase(fetchQuestions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchQuestions.fulfilled, (state, action) => {
        state.loading = false;
        state.questions = action.payload.questions;
        state.totalSteps = action.payload.totalSteps;
      })
      .addCase(fetchQuestions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Start questionnaire
    builder
      .addCase(startQuestionnaire.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(startQuestionnaire.fulfilled, (state, action) => {
        state.loading = false;
        state.currentQuestionnaire = action.payload;
        state.currentStep = action.payload.currentStep;
        
        // Restore responses if continuing
        if (action.payload.responses) {
          state.responses = action.payload.responses;
        }
      })
      .addCase(startQuestionnaire.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Save progress
    builder
      .addCase(saveProgress.pending, (state) => {
        state.saving = true;
      })
      .addCase(saveProgress.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(saveProgress.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload as string;
      });

    // Complete questionnaire
    builder
      .addCase(completeQuestionnaire.pending, (state) => {
        state.loading = true;
      })
      .addCase(completeQuestionnaire.fulfilled, (state, action) => {
        state.loading = false;
        state.currentQuestionnaire = action.payload;
      })
      .addCase(completeQuestionnaire.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setResponse,
  nextStep,
  previousStep,
  setStep,
  resetQuestionnaire,
  clearError,
} = questionnaireSlice.actions;

export default questionnaireSlice.reducer;
