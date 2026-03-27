import './styles.css';
import { track } from './lib/telemetry.js';
import { escapeHtml, relativeDate } from './lib/ui.js';
import { incrementStat, pushHistory, readConfig, readHistory, readStats } from './lib/storage.js';

const { freeTrialGenerations } = readConfig();

const toneSelect = document.getElementById('tone');
const lengthSelect = document.getElementById('length');
const postInput = document.getElementById('post-input');
const generateButton = document.getElementById('generate-button');
const clearButton = document.getElementById('clear-button');
const statusEl = document.getElementById('status');
const repliesEl = document.getElementById('replies');
const statsEl = document.getElementById('stats');
const historyEl = document.getElementById('history');
const upgradeLink = document.getElementById('upgrade-link');

if (upgradeLink) {
  upgradeLink.href = import.meta.env.VITE_STRIPE_PAYMENT_LINK || '#';
  upgradeLink.addEventListener('click', () => {
    incrementStat('upgradeClicks');
    renderStats();
    track('upgrade_click', { source: 'app' });
  });
}

generateButton.addEventListener('click', handleGenerate);
clearButton.addEventListener('click', handleClear);

incrementStat('visits');
track('app_view');
renderStats();
renderHistory();

async function handleGenerate() {
  const post = postInput.value.trim();
  const tone = toneSelect.value;
  const length = lengthSelect.value;

  if (!post) {
    setStatus('Colle un post avant de générer.');
    return;
  }

  generateButton.disabled = true;
  setStatus('Génération en cours...');
  track('generate_click', { tone, length });

  try {
    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ post, tone, length })
    });

    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error || 'Génération impossible');
    }

    const replies = Array.isArray(payload.replies) ? payload.replies : [];
    if (replies.length !== 3) {
      throw new Error("Le modèle n'a pas renvoyé 3 propositions");
    }

    incrementStat('generations');
    pushHistory({
      post: post.slice(0, 160),
      tone,
      length,
      replies
    });
    renderReplies(replies);
    renderStats();
    renderHistory();
    track('generate_success', { tone, length });

    const stats = readStats();
    if (stats.generations >= freeTrialGenerations) {
      setStatus(`Tu as utilisé tes ${freeTrialGenerations} générations offertes. Tu peux maintenant passer à l'accès complet à 5EUR/mois.`);
    } else {
      setStatus('3 réponses générées.');
    }
  } catch (error) {
    incrementStat('generationErrors');
    renderStats();
    setStatus(error.message || 'Erreur serveur');
    track('generate_error', { message: error.message || 'unknown_error' });
  } finally {
    generateButton.disabled = false;
  }
}

function handleClear() {
  postInput.value = '';
  repliesEl.innerHTML = "<p class=\"ui-empty\">Aucune réponse générée pour l'instant.</p>";
  setStatus('Contenu vidé.');
}

function setStatus(message) {
  statusEl.textContent = message;
}

function renderReplies(replies) {
  repliesEl.innerHTML = replies.map((reply, index) => `
    <article class="ui-reply-card">
      <h3>Réponse ${index + 1}</h3>
      <p>${escapeHtml(reply)}</p>
      <button class="ui-button mt-3 w-full sm:w-auto" data-copy="${index}" type="button">Copier</button>
    </article>
  `).join('');

  repliesEl.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      const idx = Number(button.dataset.copy);
      await navigator.clipboard.writeText(replies[idx]);
      incrementStat('copies');
      renderStats();
      track('copy_click', { index: idx + 1 });
      setStatus(`Réponse ${idx + 1} copiée.`);
    });
  });
}

function renderStats() {
  const stats = readStats();
  const rows = [
    ['Générations', stats.generations],
    ['Réponses copiées', stats.copies],
    ['Taux de copie', `${Math.round((stats.copies / Math.max(stats.generations, 1)) * 100)}%`],
    ['Erreurs', stats.generationErrors]
  ];

  statsEl.innerHTML = rows.map(([label, value]) => `
    <div class="ui-stat-row">
      <span>${label}</span>
      <strong>${value}</strong>
    </div>
  `).join('');
}

function renderHistory() {
  const history = readHistory();

  if (!history.length) {
    historyEl.innerHTML = "<p class=\"ui-empty\">Pas encore d'historique.</p>";
    return;
  }

  historyEl.innerHTML = history.map((entry) => `
    <article class="ui-history-item">
      <p><strong>${escapeHtml(entry.tone)}</strong> · ${escapeHtml(entry.length)} · ${relativeDate(entry.createdAt)}</p>
      <p class="ui-text-muted">${escapeHtml(entry.post)}</p>
    </article>
  `).join('');
}
