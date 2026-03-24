import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

export const API_BASE = 'http://localhost:8001';

export interface RoadmapItem {
  topic: string;
  resource: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface AnalysisState {
  status: 'idle' | 'loading' | 'success' | 'error';
  ats_score: number;         // vs JD
  general_score: number;     // resume quality
  match_probability: number | null;
  missingSkills: string[];
  matchedSkills: string[];
  strengths: string[];
  weaknesses: string[];
  roadmap: RoadmapItem[];
  suggestions: string[];
  job_openings_query: string;
  linkedin_skills_to_add: string[];
  error: string | null;
}

const initialState: AnalysisState = {
  status: 'idle',
  ats_score: 0,
  general_score: 0,
  match_probability: null,
  missingSkills: [],
  matchedSkills: [],
  strengths: [],
  weaknesses: [],
  roadmap: [],
  suggestions: [],
  job_openings_query: '',
  linkedin_skills_to_add: [],
  error: null,
};

export const runAnalysis = createAsyncThunk(
  'analysis/run',
  async (payload: FormData, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_BASE}/analyze`, {
        method: 'POST',
        body: payload,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || `Server error: ${res.status}`);
      }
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
        const d = action.payload;
        state.status = 'success';
        state.ats_score = d.ats_score ?? d.score ?? 0;
        state.general_score = d.general_score ?? 0;
        state.match_probability = d.match_probability ?? null;
        state.missingSkills = d.missing_skills ?? [];
        state.matchedSkills = d.matched_skills ?? [];
        state.strengths = d.strengths ?? [];
        state.weaknesses = d.weaknesses ?? [];
        state.roadmap = d.roadmap ?? [];
        state.suggestions = d.suggestions ?? [];
        state.job_openings_query = d.job_openings_query ?? '';
        state.linkedin_skills_to_add = d.linkedin_skills_to_add ?? [];
        state.error = null;
      })
      .addCase(runAnalysis.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload as string;
      });
  },
});

export const { resetAnalysis } = analysisSlice.actions;
export default analysisSlice.reducer;
