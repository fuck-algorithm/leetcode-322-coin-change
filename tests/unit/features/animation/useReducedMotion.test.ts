import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { useReducedMotion } from '../../../../features/animation/useReducedMotion';

it('reacts to the media event while paused and removes the subscription on unmount', () => {
  const original = window.matchMedia;
  let matches = false;
  const listeners = new Set<() => void>();
  const media = { get matches() { return matches; },
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener) };
  Object.defineProperty(window, 'matchMedia', { configurable: true, writable: true, value: vi.fn(() => media) });
  try {
    const { result, unmount } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(false);
    expect(listeners.size).toBe(1);
    act(() => { matches = true; listeners.forEach(listener => listener()); });
    expect(result.current).toBe(true);
    act(() => { matches = false; listeners.forEach(listener => listener()); });
    expect(result.current).toBe(false);
    unmount();
    expect(listeners.size).toBe(0);
  } finally { window.matchMedia = original; }
});
