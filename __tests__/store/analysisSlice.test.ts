import analysisReducer, {
  setMockResults,
  resetAnalysis,
  AnalysisState,
} from '@/store/slices/analysisSlice';

describe('analysisSlice', () => {
  const initialState: AnalysisState = {
    status: 'idle',
    score: 0,
    missingSkills: [],
    matchedSkills: [],
    roadmap: [],
    suggestions: [],
    error: null,
  };

  const mockResults = {
    score: 82,
    missingSkills: ['Docker', 'Kubernetes'],
    matchedSkills: ['React', 'TypeScript'],
    roadmap: [
      { topic: 'Docker Basics', resource: 'https://docs.docker.com', difficulty: 'Beginner' as const },
    ],
    suggestions: ['Add project metrics.', 'Include LinkedIn URL.'],
  };

  it('should return the initial state', () => {
    expect(analysisReducer(undefined, { type: '' })).toEqual(initialState);
  });

  it('should handle setMockResults', () => {
    const state = analysisReducer(initialState, setMockResults(mockResults));
    expect(state.status).toBe('success');
    expect(state.score).toBe(82);
    expect(state.missingSkills).toContain('Docker');
    expect(state.matchedSkills).toContain('React');
    expect(state.suggestions).toHaveLength(2);
    expect(state.error).toBeNull();
  });

  it('should handle resetAnalysis', () => {
    const loaded = analysisReducer(initialState, setMockResults(mockResults));
    const reset = analysisReducer(loaded, resetAnalysis());
    expect(reset).toEqual(initialState);
  });

  it('should set status to error on runAnalysis.rejected', () => {
    const errorAction = {
      type: 'analysis/run/rejected',
      payload: 'Network error',
    };
    const state = analysisReducer(initialState, errorAction as never);
    expect(state.status).toBe('error');
    expect(state.error).toBe('Network error');
  });
});
