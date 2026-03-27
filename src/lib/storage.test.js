// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { incrementStat, pushHistory, readConfig, readHistory, readStats, writeConfig } from './storage.js';

describe('storage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useRealTimers();
  });

  it('returns default stats when storage is empty', () => {
    expect(readStats()).toEqual({
      visits: 0,
      generations: 0,
      copies: 0,
      upgradeClicks: 0,
      generationErrors: 0
    });
  });

  it('increments a stat and persists the new value', () => {
    expect(incrementStat('copies')).toMatchObject({ copies: 1 });
    expect(readStats()).toMatchObject({ copies: 1 });
  });

  it('falls back to defaults when stored stats are invalid JSON', () => {
    localStorage.setItem('replypulse_stats', '{bad json');

    expect(readStats()).toEqual({
      visits: 0,
      generations: 0,
      copies: 0,
      upgradeClicks: 0,
      generationErrors: 0
    });
  });

  it('merges config writes with defaults', () => {
    expect(readConfig()).toEqual({
      provider: 'gemini',
      freeTrialGenerations: 5
    });

    expect(writeConfig({ provider: 'gpt-5-mini' })).toEqual({
      provider: 'gpt-5-mini',
      freeTrialGenerations: 5
    });
    expect(readConfig()).toEqual({
      provider: 'gpt-5-mini',
      freeTrialGenerations: 5
    });
  });

  it('falls back to defaults when stored config is invalid JSON', () => {
    localStorage.setItem('replypulse_config', 'not-json');

    expect(readConfig()).toEqual({
      provider: 'gemini',
      freeTrialGenerations: 5
    });
  });

  it('prepends history entries, stamps createdAt, and keeps only the last 8', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-03-27T10:00:00.000Z'));

    for (let index = 0; index < 9; index += 1) {
      pushHistory({
        post: `Post ${index}`,
        tone: 'professionnel',
        length: 'courte',
        replies: [`R${index}-1`, `R${index}-2`, `R${index}-3`]
      });
      vi.setSystemTime(new Date(`2026-03-27T10:00:0${Math.min(index + 1, 9)}.000Z`));
    }

    const history = readHistory();
    expect(history).toHaveLength(8);
    expect(history[0]).toMatchObject({ post: 'Post 8' });
    expect(history[0].createdAt).toBeDefined();
    expect(history.at(-1)).toMatchObject({ post: 'Post 1' });
  });

  it('returns an empty history when stored history is invalid JSON', () => {
    localStorage.setItem('replypulse_history', '[nope');

    expect(readHistory()).toEqual([]);
  });
});
