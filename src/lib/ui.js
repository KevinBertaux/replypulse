export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function relativeDate(isoDate) {
  const target = new Date(isoDate).getTime();
  if (Number.isNaN(target)) {
    return 'date inconnue';
  }

  const diff = Date.now() - target;
  const minutes = Math.max(1, Math.round(diff / 60000));

  if (minutes < 60) {
    return `il y a ${minutes} min`;
  }

  const hours = Math.round(minutes / 60);
  if (hours < 24) {
    return `il y a ${hours} h`;
  }

  const days = Math.round(hours / 24);
  return `il y a ${days} j`;
}
