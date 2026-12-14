import { describe, expect, it } from 'vitest';
import { playbackDwellMs } from '../../../../features/playback/timing';

describe('authored reading time', () => {
  it('preserves the simple-step baseline and scales authored time with speed', () => {
    expect(playbackDwellMs()).toBe(1000);
    expect(playbackDwellMs(2600)).toBe(2600);
    expect(playbackDwellMs(2600, 2)).toBe(1300);
    expect(playbackDwellMs(2600, 0.5)).toBe(5200);
  });

  it.each([0, -1, 200, Number.NaN, Number.POSITIVE_INFINITY])('never lets invalid or short dwell %s erase reading time', dwell => {
    expect(playbackDwellMs(dwell)).toBe(1000);
  });

  it('guards invalid speed and respects the motion lower bound at extreme speeds', () => {
    expect(playbackDwellMs(2600, Number.NaN)).toBe(2600);
    expect(playbackDwellMs(2600, Number.POSITIVE_INFINITY)).toBe(2600);
    expect(playbackDwellMs(2600, 0)).toBe(10400);
    expect(playbackDwellMs(2600, 10000)).toBe(60);
  });
});
