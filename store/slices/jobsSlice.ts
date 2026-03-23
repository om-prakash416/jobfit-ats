import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  matchScore: number;
  url: string;
  tags: string[];
  posted: string;
}

interface JobsState {
  status: 'idle' | 'loading' | 'done' | 'error';
  items: Job[];
  error: string | null;
}

const initialState: JobsState = {
  status: 'idle',
  items: [],
  error: null,
};

const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    setJobsLoading(state) {
      state.status = 'loading';
    },
    setJobs(state, action: PayloadAction<Job[]>) {
      state.status = 'done';
      state.items = action.payload;
      state.error = null;
    },
    setJobsError(state, action: PayloadAction<string>) {
      state.status = 'error';
      state.error = action.payload;
    },
    resetJobs() {
      return initialState;
    },
  },
});

export const { setJobsLoading, setJobs, setJobsError, resetJobs } = jobsSlice.actions;
export default jobsSlice.reducer;
