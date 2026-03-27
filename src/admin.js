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
  { label: 'Recadrage docs et définition 0.1', status: 'in_progress' },
  { label: 'Choisir une cible initiale unique', status: 'pending' },
  { label: 'Aligner landing et app sur une seule promesse', status: 'pending' },
  { label: 'Faire tester le prototype à de vrais prospects', status: 'pending' },
  { label: 'Brancher un vrai pricing bêta', status: 'pending' },
  { label: 'Trancher Go / Hold / No-Go', status: 'pending' }
];

const SCOPE_ITEMS = [
  { name: 'Socle technique', status: 'done', detail: 'Vite, API locale, pages prototype, télémétrie locale et simulateur de coût' },
  { name: 'Cadrage 0.1', status: 'in_progress', detail: 'vision, roadmap, ICP, choix de la cible et de la promesse' },
  { name: 'Prototype montrable', status: 'pending', detail: 'landing et app cohérentes, protocole de test, mesure du taux de copie' },
  { name: 'Bêta payable 0.2', status: 'pending', detail: "pricing, Stripe, message d'upgrade, premiers signaux de paiement" }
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
    ['Générations', stats.generations],
    ['Copies', stats.copies],
    ['Taux de copie', `${copyRate}%`],
    ["Clics d'upgrade", stats.upgradeClicks],
    ["Taux d'upgrade", `${upgradeRate}%`],
    ['Erreurs génération', stats.generationErrors]
  ];

  adminStats.innerHTML = rows.map(([label, value]) => `
    <div class="ui-stat-row">
      <span>${label}</span>
      <strong>${value}</strong>
    </div>
  `).join('');

  if (stats.generations < 30) {
    decisionStatus.className = 'ui-note ui-text-muted';
    decisionStatus.textContent = "Décision No-Go impossible pour l'instant : il faut au moins 30 générations pour lire autre chose que du bruit.";
  } else if (copyRate >= 35 && upgradeRate >= 5) {
    decisionStatus.className = 'ui-note ui-note-good';
    decisionStatus.textContent = "Signal encourageant : les gens copient, certains regardent l'offre, et le projet mérite d'aller en bêta.";
  } else if (copyRate >= 20) {
    decisionStatus.className = 'ui-note ui-note-warn';
    decisionStatus.textContent = 'Signal moyen : usage visible mais monétisation encore fragile. Travailler la qualité des sorties et le pricing.';
  } else {
    decisionStatus.className = 'ui-note ui-note-bad';
    decisionStatus.textContent = "No-Go probable si ce niveau persiste : les réponses ne donnent pas assez envie d'être copiées.";
  }
}

function renderRoadmap() {
  roadmapSummary.innerHTML = ROADMAP_ITEMS.map((item) => `
    <article class="ui-history-item">
      <p><strong>${item.label}</strong></p>
      <p class="ui-text-muted">Statut: ${translateStatus(item.status)}</p>
    </article>
  `).join('');
}

function renderScopes() {
  scopesSummary.innerHTML = SCOPE_ITEMS.map((item) => `
    <article class="ui-history-item">
      <p><strong>${item.name}</strong></p>
      <p class="ui-text-muted">Statut: ${translateStatus(item.status)}</p>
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
    ['Coût par génération', `$${costPerGeneration.toFixed(5)}`],
    ['Coût par utilisateur gratuit', `$${costPerUser.toFixed(5)}`],
    ['Utilisateurs couverts par le budget', usersCovered],
    ['Lecture prudente', usersCovered > 0 ? Math.floor(usersCovered * 0.8) : 0]
  ].map(([label, value]) => `
    <div class="ui-stat-row">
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

  return 'à faire';
}
