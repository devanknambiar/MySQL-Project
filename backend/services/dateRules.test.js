import test from 'node:test';
import assert from 'node:assert/strict';
import { isDateWithinProject, isValidProjectRange } from './dateRules.js';

test('project date range accepts same-day and rejects reversed dates', () => {
  assert.equal(isValidProjectRange('2026-01-01', '2026-01-01'), true);
  assert.equal(isValidProjectRange('2026-01-02', '2026-01-01'), false);
});

test('task due date must fall within inclusive project boundaries', () => {
  const project = { start_date: '2026-01-01', deadline: '2026-01-31' };
  assert.equal(isDateWithinProject('2026-01-01', project), true);
  assert.equal(isDateWithinProject('2026-01-31', project), true);
  assert.equal(isDateWithinProject('2025-12-31', project), false);
  assert.equal(isDateWithinProject('2026-02-01', project), false);
});
