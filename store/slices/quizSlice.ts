import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { API_BASE } from './analysisSlice';

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  answer: string;
  explanation: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

interface QuizState {
  status: 'idle' | 'loading' | 'ready' | 'error';
  title: string;
  questions: QuizQuestion[];
  answers: Record<number, string>; // questionId -> chosen answer
  error: string | null;
}

const initialState: QuizState = {
  status: 'idle',
  title: '',
  questions: [],
  answers: {},
  error: null,
};

export const generateQuiz = createAsyncThunk(
  'quiz/generate',
  async (payload: FormData, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_BASE}/generate-quiz`, {
        method: 'POST',
        body: payload,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || `Server error: ${res.status}`);
      }
      return await res.json();
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Unknown error');
    }
  }
);

const quizSlice = createSlice({
  name: 'quiz',
  initialState,
  reducers: {
    answerQuestion(state, action) {
      const { questionId, answer } = action.payload;
      state.answers[questionId] = answer;
    },
    resetQuiz() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(generateQuiz.pending, (state) => {
        state.status = 'loading';
        state.error = null;
        state.answers = {};
      })
      .addCase(generateQuiz.fulfilled, (state, action) => {
        state.status = 'ready';
        state.title = action.payload.quiz_title ?? 'Technical Quiz';
        state.questions = action.payload.questions ?? [];
      })
      .addCase(generateQuiz.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload as string;
      });
  },
});

export const { answerQuestion, resetQuiz } = quizSlice.actions;
export default quizSlice.reducer;
