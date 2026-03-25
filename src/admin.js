import './styles.css';
import { track } from './lib/telemetry.js';
import { readStats, writeConfig } from './lib/storage.js';

const PROVIDER_PRESETS = {
  'gpt-5-mini': {
    inputPricePerMillion: 0.25,
    outputPricePerMillion: 2.0
  },
  'gemini-2.5-flash-lite': {
    inputPricePerMillion: 0.1,
    outputPricePerMillion: 0.4
  }
};

const ROADMAP_ITEMS = [
  { label: 'Landing + promesse claire', status: 'done' },
  { label: 'App de generation 3 reponses', status: 'done' },
  { label: 'Telemetrie locale simple', status: 'done' },
  { label: 'Paiement beta via lien Stripe', status: 'in_progress' },
  { label: 'Switch provider et A/B test', status: 'pending' },
  { label: 'Verrou Go/No-Go V1', status: 'pending' }
];

const SCOPE_ITEMS = [
  { name: 'Core app V1', status: 'done', detail: 'landing, app, endpoint serveur, historique, stats locales' },
  { name: 'Admin / cost simulator', status: 'done', detail: 'pilotage local des stats et budget test' },
  { name: 'Billing beta', status: 'in_progress', detail: 'lier Stripe, afficher le vrai plan et tracer le clic upgrade' },
  { name: 'Provider switch', status: 'pending', detail: 'gemini/openai avec config et mesure par provider' },
  { name: 'A/B test', status: 'pending', detail: 'assignation user-level, copy rate et stop rule' }
];

const providerSelect = document.getElementById('provider-select');
const budgetInput = document.getElementById('budget-input');
const inputTokensInput = document.getElementById('input-tokens-input');
const outputTokensInput = document.getElementById('output-tokens-input');
const freeTrialInput = document.getElementById('free-trial-input');
const inputPriceInput = document.getElementById('input-price-input');
const outputPriceInput = document.getElementById('output-price-input');
const simulatorOutput = document.getElementById('simulator-output');
const adminStats = document.getElementById('admin-stats');
const decisionStatus = document.getElementById('decision-status');
const roadmapSummary = document.getElementById('roadmap-summary');
const scopesSummary = document.getElementById('scopes-summary');

providerSelect.addEventListener('change', syncProviderPreset);
[budgetInput, inputTokensInput, outputTokensInput, freeTrialInput, inputPriceInput, outputPriceInput]
  .forEach((element) => element.addEventListener('input', renderSimulator));
freeTrialInput.addEventListener('change', () => {
  writeConfig({ freeTrialGenerations: Number(freeTrialInput.value || 5) });
});

syncProviderPreset();
renderStats();
renderRoadmap();
renderScopes();
renderSimulator();
track('admin_view');

function syncProviderPreset() {
  const preset = PROVIDER_PRESETS[providerSelect.value];
  inputPriceInput.value = String(preset.inputPricePerMillion);
  outputPriceInput.value = String(preset.outputPricePerMillion);
  writeConfig({ provider: providerSelect.value });
  renderSimulator();
}

function renderStats() {
  const stats = readStats();
  const copyRate = percentage(stats.copies, stats.generations);
  const upgradeRate = percentage(stats.upgradeClicks, stats.generations);

  const rows = [
    ['Visites app', stats.visits],
    ['Generations', stats.generations],
    ['Copies', stats.copies],
    ['Copy rate', `${copyRate}%`],
    ['Clicks upgrade', stats.upgradeClicks],
    ['Upgrade rate', `${upgradeRate}%`],
    ['Erreurs generation', stats.generationErrors]
  ];

  adminStats.innerHTML = rows.map(([label, value]) => `
    <div class="stat">
      <span>${label}</span>
      <strong>${value}</strong>
    </div>
  `).join('');

  if (stats.generations < 30) {
    decisionStatus.className = 'note muted';
    decisionStatus.textContent = 'No-Go decision impossible pour l instant: il faut au moins 30 generations pour lire autre chose que du bruit.';
  } else if (copyRate >= 35 && upgradeRate >= 5) {
    decisionStatus.className = 'note status-good';
    decisionStatus.textContent = 'Signal encourageant: les gens copient et certains regardent le pricing. Continue et instrumente le paiement.';
  } else if (copyRate >= 20) {
    decisionStatus.className = 'note status-warn';
    decisionStatus.textContent = 'Signal moyen: usage visible mais monetisation encore fragile. Travailler la qualite des sorties et le pricing.';
  } else {
    decisionStatus.className = 'note status-bad';
    decisionStatus.textContent = 'No-Go probable si ce niveau persiste: les reponses ne donnent pas assez envie d etre copiees.';
  }
}

function renderRoadmap() {
  roadmapSummary.innerHTML = ROADMAP_ITEMS.map((item) => `
    <article class="history-item">
      <p><strong>${item.label}</strong></p>
      <p class="muted">Statut: ${translateStatus(item.status)}</p>
    </article>
  `).join('');
}

function renderScopes() {
  scopesSummary.innerHTML = SCOPE_ITEMS.map((item) => `
    <article class="history-item">
      <p><strong>${item.name}</strong></p>
      <p class="muted">Statut: ${translateStatus(item.status)}</p>
      <p>${item.detail}</p>
    </article>
  `).join('');
}

function renderSimulator() {
  const budget = Number(budgetInput.value || 0);
  const inputTokens = Number(inputTokensInput.value || 0);
  const outputTokens = Number(outputTokensInput.value || 0);
  const freeTrialGenerations = Number(freeTrialInput.value || 1);
  const inputPrice = Number(inputPriceInput.value || 0);
  const outputPrice = Number(outputPriceInput.value || 0);

  const costPerGeneration =
    ((inputTokens / 1_000_000) * inputPrice) +
    ((outputTokens / 1_000_000) * outputPrice);
  const costPerUser = costPerGeneration * freeTrialGenerations;
  const usersCovered = costPerUser > 0 ? Math.floor(budget / costPerUser) : 0;

  simulatorOutput.innerHTML = [
    ['Cout par generation', `$${costPerGeneration.toFixed(5)}`],
    ['Cout par user gratuit', `$${costPerUser.toFixed(5)}`],
    ['Users couverts par le budget', usersCovered],
    ['Lecture prudente', usersCovered > 0 ? Math.floor(usersCovered * 0.8) : 0]
  ].map(([label, value]) => `
    <div class="stat">
      <span>${label}</span>
      <strong>${value}</strong>
    </div>
  `).join('');
}

function percentage(numerator, denominator) {
  if (!denominator) {
    return 0;
  }

  return Math.round((numerator / denominator) * 100);
}

function translateStatus(status) {
  if (status === 'done') {
    return 'fait';
  }

  if (status === 'in_progress') {
    return 'en cours';
  }

  return 'a faire';
}
