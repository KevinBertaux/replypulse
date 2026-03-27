import { describe, expect, it, vi } from 'vitest';
import { escapeHtml, relativeDate } from './ui.js';

describe('ui', () => {
  it('escapes HTML-sensitive characters', () => {
    expect(escapeHtml(`<a href="x">'&"</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&quot;&lt;/a&gt;');
  });

  it('formats recent dates in minutes', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-03-27T10:30:00.000Z'));

    expect(relativeDate('2026-03-27T10:25:00.000Z')).toBe('il y a 5 min');
  });

  it('formats dates in hours and days', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-03-27T10:30:00.000Z'));

    expect(relativeDate('2026-03-27T08:30:00.000Z')).toBe('il y a 2 h');
    expect(relativeDate('2026-03-24T10:30:00.000Z')).toBe('il y a 3 j');
  });

  it('returns a fallback when the date is invalid', () => {
    expect(relativeDate('not-a-date')).toBe('date inconnue');
  });
});
