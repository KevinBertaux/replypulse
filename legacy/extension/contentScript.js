const style = document.createElement('style');
style.textContent = `
  @keyframes pulse-spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  .pulse-loading {
    display: inline-block;
    animation: pulse-spin 1s linear infinite;
  }
`;
document.head.appendChild(style);

function injectPulseButton(commentBox) {
  if (
    commentBox.closest('.flex-grow-1')?.querySelector('.pulse-btn') ||
    commentBox.parentElement.querySelector('.pulse-btn')
  ) {
    return;
  }

  const btn = document.createElement('button');
  btn.innerHTML = '<span class="pulse-icon">⚡</span> Forge';
  btn.className = 'pulse-btn';
  btn.style = `
    background: #0a66c2; color: white; border: none; border-radius: 12px;
    padding: 6px 16px; margin: 5px; cursor: pointer; font-weight: 600;
    font-size: 12px; z-index: 9999; transition: all 0.2s;
  `;

  btn.addEventListener('click', async (e) => {
    e.preventDefault();
    e.stopPropagation();

    const icon = btn.querySelector('.pulse-icon');
    const originalIcon = icon.innerText;

    icon.innerText = '⌛';
    icon.classList.add('pulse-loading');
    btn.style.opacity = '0.7';
    btn.disabled = true;

    const postText = extractPostContent(commentBox);

    chrome.runtime.sendMessage({ type: 'GENERATE_REPLY', postText }, (response) => {
      icon.innerText = originalIcon;
      icon.classList.remove('pulse-loading');
      btn.style.opacity = '1';
      btn.disabled = false;

      if (response && response.replies) {
        const paragraph = commentBox.querySelector('p') || commentBox;
        paragraph.innerText = response.replies[0];
        commentBox.dispatchEvent(new Event('input', { bubbles: true }));
      } else {
        alert('Erreur : ' + (response.error || "Réponse vide de l'IA"));
      }
    });
  });

  commentBox.insertAdjacentElement('beforebegin', btn);
}

function extractPostContent(element) {
  const postContainer = element.closest('.feed-shared-update-v2, [data-urn]');
  return postContainer ? postContainer.innerText.substring(0, 800) : 'No context found';
}

const SELECTORS = [
  '.ql-editor[role="textbox"]',
  '.comments-comment-box__editor',
  'div[contenteditable="true"][role="textbox"]'
];

const observer = new MutationObserver(() => {
  SELECTORS.forEach((selector) => {
    document.querySelectorAll(selector).forEach((box) => injectPulseButton(box));
  });
});

observer.observe(document.body, { childList: true, subtree: true });
