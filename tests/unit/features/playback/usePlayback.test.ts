import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { usePlayback } from '../../../../features/playback/usePlayback';

describe('usePlayback', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should initialize with step 0 and not playing', () => {
    const { result } = renderHook(() => usePlayback({ totalSteps: 5, initialSpeed: 1 }));
    expect(result.current.currentStep).toBe(0);
    expect(result.current.isPlaying).toBe(false);
  });

  it('should increment step when next() is called', () => {
    const { result } = renderHook(() => usePlayback({ totalSteps: 5, initialSpeed: 1 }));
    act(() => result.current.next());
    expect(result.current.currentStep).toBe(1);
  });

  it('should clamp next() at totalSteps - 1', () => {
    const { result } = renderHook(() => usePlayback({ totalSteps: 3, initialSpeed: 1 }));
    act(() => {
      result.current.next();
      result.current.next();
      result.current.next();
      result.current.next();
    });
    expect(result.current.currentStep).toBe(2);
  });

  it('should decrement step when prev() is called', () => {
    const { result } = renderHook(() => usePlayback({ totalSteps: 5, initialSpeed: 1 }));
    act(() => result.current.next());
    act(() => result.current.prev());
    expect(result.current.currentStep).toBe(0);
  });

  it('should clamp prev() at 0', () => {
    const { result } = renderHook(() => usePlayback({ totalSteps: 5, initialSpeed: 1 }));
    act(() => result.current.prev());
    expect(result.current.currentStep).toBe(0);
  });

  it('should auto-advance during play and stop at end', () => {
    const { result } = renderHook(() => usePlayback({ totalSteps: 3, initialSpeed: 1 }));
    act(() => result.current.togglePlay());
    expect(result.current.isPlaying).toBe(true);

    act(() => vi.advanceTimersByTime(1100));
    expect(result.current.currentStep).toBe(1);

    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.currentStep).toBe(2);

    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.currentStep).toBe(2);
    expect(result.current.isPlaying).toBe(false);
  });

  it('should seek to specified step within bounds', () => {
    const { result } = renderHook(() => usePlayback({ totalSteps: 5, initialSpeed: 1 }));
    act(() => result.current.seek(3));
    expect(result.current.currentStep).toBe(3);
    act(() => result.current.seek(-1));
    expect(result.current.currentStep).toBe(0);
    act(() => result.current.seek(99));
    expect(result.current.currentStep).toBe(4);
  });

  it('should reset to step 0 and stop playing', () => {
    const { result } = renderHook(() => usePlayback({ totalSteps: 5, initialSpeed: 1 }));
    act(() => {
      result.current.next();
      result.current.togglePlay();
    });
    act(() => result.current.reset());
    expect(result.current.currentStep).toBe(0);
    expect(result.current.isPlaying).toBe(false);
  });
});

describe('learner-controlled playback', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => { document.body.innerHTML = ''; vi.useRealTimers(); });

  it.each(['prev', 'next', 'seek'] as const)('pauses on manual %s and cancels the pending tick', (action) => {
    const { result } = renderHook(() => usePlayback({ totalSteps: 8, initialSpeed: 1 }));
    act(() => result.current.seek(3));
    act(() => result.current.togglePlay());
    act(() => vi.advanceTimersByTime(900));
    act(() => action === 'seek' ? result.current.seek(2) : result.current[action]());
    const chosen = result.current.currentStep;
    expect(result.current.isPlaying).toBe(false);
    act(() => vi.advanceTimersByTime(5000));
    expect(result.current.currentStep).toBe(chosen);
  });

  it.each(['input', 'textarea', 'select', 'button', 'editable'] as const)('leaves native keys alone in %s', (tag) => {
    const { result } = renderHook(() => usePlayback({ totalSteps: 8, initialSpeed: 1 }));
    act(() => result.current.seek(3));
    const element = document.createElement(tag === 'editable' ? 'span' : tag);
    if (tag === 'editable') element.setAttribute('contenteditable', 'true');
    document.body.append(element);
    for (const key of ['ArrowLeft', 'ArrowRight', ' ', 'r', 'R']) {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      act(() => element.dispatchEvent(event));
      expect(event.defaultPrevented, key).toBe(false);
      expect(result.current.currentStep, key).toBe(3);
      expect(result.current.isPlaying).toBe(false);
    }
  });

  it('does not capture modified, composing, repeated or already handled keys', () => {
    const { result } = renderHook(() => usePlayback({ totalSteps: 8, initialSpeed: 1 }));
    act(() => result.current.seek(3));
    for (const flags of [{ ctrlKey: true }, { metaKey: true }, { altKey: true }, { shiftKey: true }, { isComposing: true }, { repeat: true }]) {
      act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'R', ...flags })));
      expect(result.current.currentStep).toBe(3);
    }
    const event = new KeyboardEvent('keydown', { key: 'ArrowRight', cancelable: true });
    event.preventDefault();
    act(() => window.dispatchEvent(event));
    expect(result.current.currentStep).toBe(3);
  });

  it('suspends during reading overlays, retaining the step without resuming on close', () => {
    const { result, rerender } = renderHook(({ suspended }) => usePlayback({ totalSteps: 8, initialSpeed: 1, suspended }),
      { initialProps: { suspended: false } });
    act(() => result.current.seek(2));
    act(() => result.current.togglePlay());
    rerender({ suspended: true });
    expect(result.current.isPlaying).toBe(false);
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' })));
    act(() => vi.advanceTimersByTime(4000));
    expect(result.current.currentStep).toBe(2);
    rerender({ suspended: false });
    expect(result.current.isPlaying).toBe(false);
  });

  it('stops as soon as the final frame is reached and explicitly replays from the beginning', () => {
    const { result } = renderHook(() => usePlayback({ totalSteps: 3, initialSpeed: 1 }));
    act(() => result.current.seek(1));
    act(() => result.current.togglePlay());
    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.currentStep).toBe(2);
    expect(result.current.isPlaying).toBe(false);
    act(() => result.current.togglePlay());
    expect(result.current.currentStep).toBe(0);
    expect(result.current.isPlaying).toBe(true);
  });

  it('never exposes negative or out-of-range steps after an empty/short trace', () => {
    const { result, rerender } = renderHook(({ totalSteps }) => usePlayback({ totalSteps, initialSpeed: 1 }),
      { initialProps: { totalSteps: 8 } });
    act(() => result.current.seek(7));
    rerender({ totalSteps: 2 });
    expect(result.current.currentStep).toBeLessThan(2);
    rerender({ totalSteps: 0 });
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' })));
    act(() => result.current.togglePlay());
    expect(result.current.currentStep).toBe(0);
    expect(result.current.isPlaying).toBe(false);
  });
});

describe('per-frame reading schedule', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('uses the displayed frame duration, then restores the next frame duration', () => {
    const { result } = renderHook(() => usePlayback({ totalSteps: 4, initialSpeed: 1, stepDwellMs: [1000, 2600, 1400] }));
    act(() => result.current.togglePlay());
    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.currentStep).toBe(1);
    act(() => vi.advanceTimersByTime(2599));
    expect(result.current.currentStep).toBe(1);
    act(() => vi.advanceTimersByTime(1));
    expect(result.current.currentStep).toBe(2);
    act(() => vi.advanceTimersByTime(1399));
    expect(result.current.currentStep).toBe(2);
    act(() => vi.advanceTimersByTime(1));
    expect(result.current.currentStep).toBe(3);
    expect(result.current.isPlaying).toBe(false);
  });

  it('uses the target duration after seeking and cancels its tick when paused', () => {
    const { result } = renderHook(() => usePlayback({ totalSteps: 5, initialSpeed: 1, stepDwellMs: [1000, 2600] }));
    act(() => result.current.seek(1));
    act(() => result.current.togglePlay());
    act(() => vi.advanceTimersByTime(2000));
    expect(result.current.currentStep).toBe(1);
    act(() => result.current.togglePlay());
    act(() => vi.advanceTimersByTime(5000));
    expect(result.current.currentStep).toBe(1);
    act(() => result.current.togglePlay());
    act(() => vi.advanceTimersByTime(2599));
    expect(result.current.currentStep).toBe(1);
    act(() => vi.advanceTimersByTime(1));
    expect(result.current.currentStep).toBe(2);
  });

  it('restarts a complete scaled reading window on a speed change, even with a fresh schedule array', () => {
    const { result, rerender } = renderHook(() => usePlayback({ totalSteps: 3, initialSpeed: 1, stepDwellMs: [2600] }));
    act(() => result.current.togglePlay());
    act(() => vi.advanceTimersByTime(500));
    act(() => result.current.setSpeed(2));
    act(() => vi.advanceTimersByTime(600));
    rerender(); // Equal duration, new array identity must not restart the timer.
    act(() => vi.advanceTimersByTime(699));
    expect(result.current.currentStep).toBe(0);
    act(() => vi.advanceTimersByTime(1));
    expect(result.current.currentStep).toBe(1);
  });
});
