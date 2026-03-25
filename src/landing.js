import './styles.css';
import { track } from './lib/analytics.js';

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
