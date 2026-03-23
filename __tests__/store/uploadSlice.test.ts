import uploadReducer, {
  setResume,
  clearResume,
  setJdText,
  setLinkedinUrl,
  setGithubUrl,
  resetUpload,
} from '@/store/slices/uploadSlice';

describe('uploadSlice', () => {
  const initialState = {
    resumeFileName: null,
    resumeFileSize: null,
    resumeFileBase64: null,
    jdText: '',
    linkedinUrl: '',
    githubUrl: '',
    isUploading: false,
  };

  it('should return the initial state', () => {
    expect(uploadReducer(undefined, { type: '' })).toEqual(initialState);
  });

  it('should handle setResume', () => {
    const payload = { name: 'resume.pdf', size: 102400, base64: 'abc123' };
    const state = uploadReducer(initialState, setResume(payload));
    expect(state.resumeFileName).toBe('resume.pdf');
    expect(state.resumeFileSize).toBe(102400);
    expect(state.resumeFileBase64).toBe('abc123');
  });

  it('should handle clearResume', () => {
    const loaded = uploadReducer(initialState, setResume({ name: 'test.pdf', size: 100, base64: 'xyz' }));
    const cleared = uploadReducer(loaded, clearResume());
    expect(cleared.resumeFileName).toBeNull();
    expect(cleared.resumeFileSize).toBeNull();
  });

  it('should handle setJdText', () => {
    const state = uploadReducer(initialState, setJdText('We are looking for a React developer...'));
    expect(state.jdText).toBe('We are looking for a React developer...');
  });

  it('should handle setLinkedinUrl', () => {
    const state = uploadReducer(initialState, setLinkedinUrl('https://linkedin.com/in/test'));
    expect(state.linkedinUrl).toBe('https://linkedin.com/in/test');
  });

  it('should handle setGithubUrl', () => {
    const state = uploadReducer(initialState, setGithubUrl('https://github.com/testuser'));
    expect(state.githubUrl).toBe('https://github.com/testuser');
  });

  it('should reset to initial state on resetUpload', () => {
    const modified = uploadReducer(initialState, setJdText('some jd'));
    const reset = uploadReducer(modified, resetUpload());
    expect(reset).toEqual(initialState);
  });
});
