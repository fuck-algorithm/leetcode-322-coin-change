import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usePlayback } from '../../../../features/playback/usePlayback';

describe('optional prediction checkpoints', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const pauseAtSteps = [false, true, false, true, false];

  it('stops on arrival before revealing the next event, and explicit play continues once', () => {
    const { result, rerender } = renderHook(() => usePlayback({ totalSteps: 5, initialSpeed: 1, pauseAtSteps: [...pauseAtSteps] }));
    act(() => result.current.togglePlay());
    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.currentStep).toBe(1);
    expect(result.current.isPlaying).toBe(false);
    rerender(); // App rerenders and locale switches must not acknowledge a checkpoint.
    act(() => vi.advanceTimersByTime(10000));
    expect(result.current.currentStep).toBe(1);
    act(() => result.current.togglePlay());
    rerender(); // Nor may an equal new mask immediately stop explicit continuation.
    expect(result.current.isPlaying).toBe(true);
    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.currentStep).toBe(2);
    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.currentStep).toBe(3);
    expect(result.current.isPlaying).toBe(false);
  });

  it('pauses when enabled at the current frame and never resumes implicitly when disabled', () => {
    const { result, rerender } = renderHook(({ enabled }) => usePlayback({ totalSteps: 5, initialSpeed: 1,
      pauseAtSteps: pauseAtSteps.map(value => enabled && value) }), { initialProps: { enabled: false } });
    act(() => result.current.seek(1));
    act(() => result.current.togglePlay());
    act(() => vi.advanceTimersByTime(500));
    rerender({ enabled: true });
    expect(result.current.isPlaying).toBe(false);
    rerender({ enabled: false });
    act(() => vi.advanceTimersByTime(10000));
    expect(result.current.currentStep).toBe(1);
    expect(result.current.isPlaying).toBe(false);
  });

  it('allows manual reveal, revisiting and reset without skipping or changing the trace', () => {
    const { result } = renderHook(() => usePlayback({ totalSteps: 5, initialSpeed: 1, pauseAtSteps }));
    act(() => result.current.seek(1));
    act(() => result.current.next());
    expect(result.current.currentStep).toBe(2);
    expect(result.current.isPlaying).toBe(false);
    act(() => result.current.prev());
    act(() => vi.advanceTimersByTime(10000));
    expect(result.current.currentStep).toBe(1);
    act(() => result.current.reset());
    act(() => result.current.togglePlay());
    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.currentStep).toBe(1);
    expect(result.current.isPlaying).toBe(false);
  });

  it('keeps continuous playback unchanged when checkpoints are not enabled', () => {
    const { result } = renderHook(() => usePlayback({ totalSteps: 5, initialSpeed: 1 }));
    act(() => result.current.togglePlay());
    for (let i = 0; i < 4; i++) act(() => vi.advanceTimersByTime(1000));
    expect(result.current.currentStep).toBe(4);
    expect(result.current.isPlaying).toBe(false);
  });
});
