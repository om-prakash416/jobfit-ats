import { useDispatch as useRawDispatch, useSelector as useRawSelector } from 'react-redux';
import type { RootState, AppDispatch } from './index';

// Typed hooks for throughout the app
export const useDispatch = () => useRawDispatch<AppDispatch>();
export const useSelector = <T>(selector: (state: RootState) => T): T =>
  useRawSelector(selector);
