import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../store';

/**
 * 类型安全的dispatch hook
 */
const useAppDispatch = () => useDispatch<AppDispatch>();

export default useAppDispatch; 