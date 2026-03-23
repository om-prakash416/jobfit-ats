import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ResumeSection {
  name: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  summary: string;
  skills: string[];
  experience: { company: string; role: string; duration: string; points: string[] }[];
  education: { institution: string; degree: string; year: string }[];
  projects: { name: string; tech: string; description: string }[];
}

interface ResumeState {
  status: 'idle' | 'generating' | 'ready';
  content: ResumeSection | null;
}

const initialState: ResumeState = {
  status: 'idle',
  content: null,
};

const resumeSlice = createSlice({
  name: 'resume',
  initialState,
  reducers: {
    setGenerating(state) {
      state.status = 'generating';
    },
    setResumeContent(state, action: PayloadAction<ResumeSection>) {
      state.status = 'ready';
      state.content = action.payload;
    },
    resetResume() {
      return initialState;
    },
  },
});

export const { setGenerating, setResumeContent, resetResume } = resumeSlice.actions;
export default resumeSlice.reducer;
