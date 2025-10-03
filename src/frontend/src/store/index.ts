import { configureStore, combineReducers } from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import authReducer from './slices/authSlice';
import questionnaireReducer from './slices/questionnaireSlice';
import assessmentReducer from './slices/assessmentSlice';

/**
 * Redux Store Configuration
 * Includes persistence for offline support
 */

const rootReducer = combineReducers({
  auth: authReducer,
  questionnaire: questionnaireReducer,
  assessment: assessmentReducer,
});

const persistConfig = {
  key: 'diet-assessment-root',
  version: 1,
  storage,
  whitelist: ['auth', 'questionnaire'], // Only persist these reducers
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
