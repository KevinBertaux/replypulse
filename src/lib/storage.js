const KEYS = {
  stats: 'replypulse_stats',
  history: 'replypulse_history',
  config: 'replypulse_config'
};

const defaultStats = {
  visits: 0,
  generations: 0,
  copies: 0,
  upgradeClicks: 0,
  generationErrors: 0
};

const defaultConfig = {
  provider: 'gemini',
  freeTrialGenerations: 5
};

export function readStats() {
  const raw = localStorage.getItem(KEYS.stats);
  return raw ? { ...defaultStats, ...JSON.parse(raw) } : { ...defaultStats };
}

export function incrementStat(key) {
  const stats = readStats();
  stats[key] = (stats[key] || 0) + 1;
  localStorage.setItem(KEYS.stats, JSON.stringify(stats));
  return stats;
}

export function readConfig() {
  const raw = localStorage.getItem(KEYS.config);
  return raw ? { ...defaultConfig, ...JSON.parse(raw) } : { ...defaultConfig };
}

export function writeConfig(partialConfig) {
  const nextConfig = {
    ...readConfig(),
    ...partialConfig
  };
  localStorage.setItem(KEYS.config, JSON.stringify(nextConfig));
  return nextConfig;
}

export function readHistory() {
  const raw = localStorage.getItem(KEYS.history);
  return raw ? JSON.parse(raw) : [];
}

export function pushHistory(entry) {
  const history = readHistory();
  history.unshift({
    ...entry,
    createdAt: new Date().toISOString()
  });
  localStorage.setItem(KEYS.history, JSON.stringify(history.slice(0, 8)));
  return history.slice(0, 8);
}
