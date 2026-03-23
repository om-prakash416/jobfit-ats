import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

export interface RoadmapItem {
  topic: string;
  resource: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface AnalysisState {
  status: 'idle' | 'loading' | 'success' | 'error';
  score: number;
  missingSkills: string[];
  matchedSkills: string[];
  roadmap: RoadmapItem[];
  suggestions: string[];
  error: string | null;
}

const initialState: AnalysisState = {
  status: 'idle',
  score: 0,
  missingSkills: [],
  matchedSkills: [],
  roadmap: [],
  suggestions: [],
  error: null,
};

// Async thunk for calling the FastAPI backend
export const runAnalysis = createAsyncThunk(
  'analysis/run',
  async (payload: FormData, { rejectWithValue }) => {
    try {
      const res = await fetch('http://localhost:8000/analyze', {
        method: 'POST',
        body: payload,
      });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      return await res.json();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      return rejectWithValue(msg);
    }
  }
);

const analysisSlice = createSlice({
  name: 'analysis',
  initialState,
  reducers: {
    setMockResults(state, action: PayloadAction<Omit<AnalysisState, 'status' | 'error'>>) {
      state.status = 'success';
      state.score = action.payload.score;
      state.missingSkills = action.payload.missingSkills;
      state.matchedSkills = action.payload.matchedSkills;
      state.roadmap = action.payload.roadmap;
      state.suggestions = action.payload.suggestions;
      state.error = null;
    },
    resetAnalysis() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(runAnalysis.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(runAnalysis.fulfilled, (state, action) => {
        state.status = 'success';
        state.score = action.payload.score;
        state.missingSkills = action.payload.missing_skills;
        state.matchedSkills = action.payload.matched_skills;
        state.roadmap = action.payload.roadmap;
        state.suggestions = action.payload.suggestions;
      })
      .addCase(runAnalysis.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload as string;
      });
  },
});

export const { setMockResults, resetAnalysis } = analysisSlice.actions;
export default analysisSlice.reducer;
