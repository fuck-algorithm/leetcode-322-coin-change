import { useSelector } from 'react-redux';
import type { TypedUseSelectorHook } from 'react-redux';
import type { RootState } from '../store';

/**
 * 类型安全的selector hook
 */
const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export default useAppSelector; 