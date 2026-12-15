import { describe, expect, it } from 'vitest';
import { completionPercent, formatDate, isOverdue } from './formatters.js';

describe('display formatters', () => {
  it('formats SQL dates without shifting the calendar day', () => {
    expect(formatDate('2026-03-08', 'en-US')).toMatch(/Mar 8, 2026/);
  });

  it('handles completion with no tasks', () => {
    expect(completionPercent(0, 0)).toBe(0);
    expect(completionPercent(2, 4)).toBe(50);
  });

  it('does not mark completed tasks overdue', () => {
    expect(isOverdue({ status: 'DONE', due_date: '2000-01-01' })).toBe(false);
  });
});
