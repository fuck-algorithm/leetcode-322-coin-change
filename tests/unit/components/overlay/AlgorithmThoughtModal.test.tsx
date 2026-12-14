import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AlgorithmThoughtModal } from '../../../../components/overlay/AlgorithmThoughtModal';

const solutions = [
  { id: 'brute', name: '枚举', nameEn: 'Enumeration', thought: '枚举全部候选，时间O(n²)。', thoughtEn: 'Enumerate every candidate: O(n²) time.' },
  { id: 'hash', name: '哈希', nameEn: 'Hash map', thought: '保存先前下标，时间O(n)。', thoughtEn: 'Store earlier indices: O(n) time.' }
];

describe('algorithm approach overview', () => {
  it('lists every implemented approach and marks the current one without switching playback', () => {
    const close = vi.fn();
    render(<AlgorithmThoughtModal open solutions={solutions} activeSolutionId="hash" locale="zh-CN" onClose={close} />);
    expect(screen.getByRole('dialog', { name: '算法思路' })).toBeVisible();
    expect(screen.getByText(solutions[0].thought)).toBeVisible();
    expect(screen.getByText(solutions[1].thought)).toBeVisible();
    expect(screen.getByTestId('approach-hash')).toHaveTextContent('当前演示');
    expect(screen.getByTestId('approach-brute')).not.toHaveTextContent('当前演示');
    fireEvent.click(screen.getByText(solutions[0].thought));
    expect(close).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId('thought-modal-close'));
    expect(close).toHaveBeenCalledTimes(1);
  });

  it('localizes the overview and keeps it closed when requested', () => {
    const { rerender } = render(<AlgorithmThoughtModal open solutions={solutions} activeSolutionId="hash" locale="en" onClose={() => undefined} />);
    expect(screen.getByRole('dialog', { name: 'Algorithm approaches' })).toBeVisible();
    expect(screen.getByText(solutions[0].thoughtEn)).toBeVisible();
    expect(screen.getByTestId('approach-hash')).toHaveTextContent('Current animation');
    rerender(<AlgorithmThoughtModal open={false} solutions={solutions} activeSolutionId="hash" locale="en" onClose={() => undefined} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
