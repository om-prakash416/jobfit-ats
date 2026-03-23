import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UploadState {
  resumeFileName: string | null;
  resumeFileSize: number | null;
  resumeFileBase64: string | null;
  jdText: string;
  linkedinUrl: string;
  githubUrl: string;
  isUploading: boolean;
}

const initialState: UploadState = {
  resumeFileName: null,
  resumeFileSize: null,
  resumeFileBase64: null,
  jdText: '',
  linkedinUrl: '',
  githubUrl: '',
  isUploading: false,
};

const uploadSlice = createSlice({
  name: 'upload',
  initialState,
  reducers: {
    setResume(state, action: PayloadAction<{ name: string; size: number; base64: string }>) {
      state.resumeFileName = action.payload.name;
      state.resumeFileSize = action.payload.size;
      state.resumeFileBase64 = action.payload.base64;
    },
    clearResume(state) {
      state.resumeFileName = null;
      state.resumeFileSize = null;
      state.resumeFileBase64 = null;
    },
    setJdText(state, action: PayloadAction<string>) {
      state.jdText = action.payload;
    },
    setLinkedinUrl(state, action: PayloadAction<string>) {
      state.linkedinUrl = action.payload;
    },
    setGithubUrl(state, action: PayloadAction<string>) {
      state.githubUrl = action.payload;
    },
    setIsUploading(state, action: PayloadAction<boolean>) {
      state.isUploading = action.payload;
    },
    resetUpload() {
      return initialState;
    },
  },
});

export const {
  setResume,
  clearResume,
  setJdText,
  setLinkedinUrl,
  setGithubUrl,
  setIsUploading,
  resetUpload,
} = uploadSlice.actions;

export default uploadSlice.reducer;
