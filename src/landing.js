import './styles.css';
import { track } from './lib/telemetry.js';

function syncLandingViewportWidth() {
  const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
  const value = `${Math.max(scrollbarWidth, 0)}px`;
  document.documentElement.style.setProperty('--landing-scrollbar-width', value);
  if (document.body?.classList.contains('page-landing')) {
    document.body.style.setProperty('--landing-scrollbar-width', value);
  }
}

syncLandingViewportWidth();
window.addEventListener('resize', syncLandingViewportWidth);

document.querySelectorAll('[data-track]').forEach((element) => {
  element.addEventListener('click', () => {
    track(element.dataset.track);
  });
});

const pricingLink = document.getElementById('pricing-link');
if (pricingLink) {
  pricingLink.href = import.meta.env.VITE_STRIPE_PAYMENT_LINK || '#';
  pricingLink.addEventListener('click', () => track('upgrade_click', { source: 'landing' }));
}

track('landing_view');
