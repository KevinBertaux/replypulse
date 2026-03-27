// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { track } from './telemetry.js';

describe('telemetry', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-03-27T10:00:00.000Z'));
  });

  afterEach(() => {
    delete window.plausible;
    vi.useRealTimers();
  });

  it('forwards events to plausible when available', () => {
    window.plausible = vi.fn();

    track('landing_view', { source: 'landing' });

    expect(window.plausible).toHaveBeenCalledWith('landing_view', {
      props: { source: 'landing' }
    });
  });

  it('stores events locally with a timestamp', () => {
    track('generate_click', { tone: 'incisif' });

    expect(JSON.parse(localStorage.getItem('replypulse_events'))).toEqual([
      {
        eventName: 'generate_click',
        props: { tone: 'incisif' },
        at: '2026-03-27T10:00:00.000Z'
      }
    ]);
  });

  it('keeps only the latest 50 locally stored events', () => {
    for (let index = 0; index < 55; index += 1) {
      track(`event_${index}`);
    }

    const events = JSON.parse(localStorage.getItem('replypulse_events'));
    expect(events).toHaveLength(50);
    expect(events[0].eventName).toBe('event_54');
    expect(events.at(-1).eventName).toBe('event_5');
  });

  it('recovers from invalid local storage payloads', () => {
    localStorage.setItem('replypulse_events', '{broken');

    track('upgrade_click');

    const events = JSON.parse(localStorage.getItem('replypulse_events'));
    expect(events).toHaveLength(1);
    expect(events[0].eventName).toBe('upgrade_click');
  });
});
