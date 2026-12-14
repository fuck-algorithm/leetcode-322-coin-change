import { useCallback, useEffect, useState } from 'react';
import { getSetting, setSetting } from '../../services/storage/indexedDbStore';
import { playbackDwellMs } from './timing';

type UsePlaybackOptions = {
  totalSteps: number;
  initialSpeed: number;
  /** Authored 1x dwell for each displayed index, including motion. Missing entries use the baseline. */
  stepDwellMs?: readonly (number | undefined)[];
  /** Opt-in prediction stops on entry; explicit play/next may leave a checkpoint. */
  pauseAtSteps?: readonly boolean[];
  /** Reading a modal/drawer suspends playback, but closing it never resumes implicitly. */
  suspended?: boolean;
};

const SPEED_KEY = 'playback-speed';

export function usePlayback({ totalSteps, initialSpeed, suspended = false, stepDwellMs, pauseAtSteps }: UsePlaybackOptions) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeedState] = useState(initialSpeed);
  const last = Math.max(0, totalSteps - 1);
  const currentStep = Math.min(step, last);
  const isPlaying = playing && !suspended && totalSteps > 1;
  // Depend on the effective scalar, never the schedule array identity or UI locale.
  const dwellMs = playbackDwellMs(stepDwellMs?.[currentStep], speed);

  useEffect(() => {
    let active = true;
    void getSetting<number>(SPEED_KEY, initialSpeed).then(saved => {
      if (active && Number.isFinite(saved) && saved > 0) setSpeedState(saved);
    }).catch(() => { /* Storage may be unavailable. */ });
    return () => { active = false; };
  }, [initialSpeed]);

  useEffect(() => {
    setStep(previous => Math.min(previous, last));
    setPlaying(false);
  }, [totalSteps, last]);

  useEffect(() => {
    if (suspended) setPlaying(false);
  }, [suspended]);

  const checkpoint = pauseAtSteps?.[currentStep] === true;
  useEffect(() => {
    if (checkpoint) setPlaying(false);
    // Only entry/enablement stops playback, not a fresh mask or explicit play on this frame.
  }, [currentStep, checkpoint]);

  // One timeout per displayed frame: a manual intervention cancels the pending tick.
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setTimeout(() => {
      const next = Math.min(currentStep + 1, last);
      setStep(next);
      if (next === last) setPlaying(false);
    }, dwellMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, currentStep, last, dwellMs]);

  const seek = useCallback((target: number) => {
    setPlaying(false);
    setStep(Math.min(Math.max(Number.isFinite(target) ? Math.round(target) : 0, 0), last));
  }, [last]);
  const prev = useCallback(() => {
    setPlaying(false);
    setStep(previous => Math.max(0, Math.min(previous, last) - 1));
  }, [last]);
  const next = useCallback(() => {
    setPlaying(false);
    setStep(previous => Math.min(last, previous + 1));
  }, [last]);
  const reset = useCallback(() => seek(0), [seek]);
  const togglePlay = useCallback(() => {
    if (suspended || totalSteps <= 1) return;
    if (!playing && currentStep === last) setStep(0);
    setPlaying(previous => !previous);
  }, [suspended, totalSteps, playing, currentStep, last]);
  const setSpeed = useCallback((value: number) => {
    if (!Number.isFinite(value) || value <= 0) return;
    setSpeedState(value);
    void setSetting<number>(SPEED_KEY, value).catch(() => { /* Keep the session preference. */ });
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (suspended || event.defaultPrevented || event.isComposing || event.repeat ||
        event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      // Never steal native editing, select navigation or button activation keys.
      const target = event.target;
      if (target instanceof Element && target.closest(
        'input, textarea, select, button, a[href], [contenteditable]:not([contenteditable="false"]), [role="slider"], [role="textbox"]'
      )) return;
      const actions: Record<string, () => void> = {
        ArrowLeft: prev, ArrowRight: next, ' ': togglePlay, r: reset, R: reset
      };
      const action = actions[event.key];
      if (action) { event.preventDefault(); action(); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [suspended, prev, next, togglePlay, reset]);

  return { currentStep, isPlaying, speed, prev, next, seek, reset, togglePlay, setSpeed };
}
