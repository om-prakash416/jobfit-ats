import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { API_BASE } from './analysisSlice';

export interface TemplateMeta {
  id: string;
  name: string;
  description: string;
  preview_color: string;
  html: string;
}

export interface ResumeStyles {
  fontSize: number;
  lineHeight: number;
  margin: number;
  accentColor: string;
  fontFamily: string;
  casing: 'capitalize' | 'uppercase' | 'lowercase';
}

interface GenerateResumeState {
  status: 'idle' | 'generating' | 'ready' | 'error';
  markdown: string;
  html: string;
  templateUsed: string;
  allTemplates: TemplateMeta[];
  error: string | null;
  styles: ResumeStyles;
}

const initialState: GenerateResumeState = {
  status: 'idle',
  markdown: '',
  html: '',
  templateUsed: '',
  allTemplates: [],
  error: null,
  styles: {
    fontSize: 13,
    lineHeight: 1.5,
    margin: 40,
    accentColor: '#1e3a5f',
    fontFamily: 'Outfit',
    casing: 'capitalize',
  },
};

// Single template generation
export const generateResume = createAsyncThunk(
  'resume/generate',
  async (payload: FormData, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_BASE}/generate-resume`, {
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

// Generate ALL templates at once
export const generateAllResumes = createAsyncThunk(
  'resume/generateAll',
  async (payload: FormData, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_BASE}/generate-resume/all`, {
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

const resumeSlice = createSlice({
  name: 'resume',
  initialState,
  reducers: {
    resetResume() {
      return initialState;
    },
    updateStyles(state, action: PayloadAction<Partial<ResumeStyles>>) {
      state.styles = { ...state.styles, ...action.payload };
    },
    setSelectedTemplate(state, action: PayloadAction<string>) {
      const found = state.allTemplates.find(t => t.id === action.payload);
      if (found) {
        state.html = found.html;
        state.templateUsed = found.id;
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(generateResume.pending, (state) => {
        state.status = 'generating';
        state.error = null;
      })
      .addCase(generateResume.fulfilled, (state, action) => {
        state.status = 'ready';
        state.markdown = action.payload.resume_md;
        state.html = action.payload.resume_html;
        state.templateUsed = action.payload.template_used;
      })
      .addCase(generateResume.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload as string;
      })
      .addCase(generateAllResumes.pending, (state) => {
        state.status = 'generating';
        state.error = null;
        state.allTemplates = [];
      })
      .addCase(generateAllResumes.fulfilled, (state, action) => {
        state.status = 'ready';
        state.markdown = action.payload.resume_md;
        state.allTemplates = action.payload.templates ?? [];
        if (state.allTemplates.length) {
          state.html = state.allTemplates[0].html;
          state.templateUsed = state.allTemplates[0].id;
        }
      })
      .addCase(generateAllResumes.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload as string;
      });
  },
});

export const { resetResume, updateStyles, setSelectedTemplate } = resumeSlice.actions;
export default resumeSlice.reducer;
