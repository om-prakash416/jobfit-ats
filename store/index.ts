import { configureStore } from '@reduxjs/toolkit';
import uploadReducer from './slices/uploadSlice';
import analysisReducer from './slices/analysisSlice';
import resumeReducer from './slices/resumeSlice';
import jobsReducer from './slices/jobsSlice';
import quizReducer from './slices/quizSlice';

export const store = configureStore({
  reducer: {
    upload: uploadReducer,
    analysis: analysisReducer,
    resume: resumeReducer,
    jobs: jobsReducer,
    quiz: quizReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
