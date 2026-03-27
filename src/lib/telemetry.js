function readEvents() {
  try {
    return JSON.parse(localStorage.getItem('replypulse_events') || '[]');
  } catch {
    return [];
  }
}

export function track(eventName, props = {}) {
  if (window.plausible) {
    window.plausible(eventName, { props });
  }

  const payload = {
    eventName,
    props,
    at: new Date().toISOString()
  };

  const events = readEvents();
  events.unshift(payload);
  localStorage.setItem('replypulse_events', JSON.stringify(events.slice(0, 50)));
}
