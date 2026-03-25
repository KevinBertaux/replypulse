document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('keyInput');
  const btn = document.getElementById('saveBtn');

  chrome.storage.local.get(['gemini_api_key'], (res) => {
    if (res.gemini_api_key) {
      input.value = res.gemini_api_key;
    }
  });

  btn.onclick = () => {
    const apiKey = input.value;
    chrome.storage.local.set({ gemini_api_key: apiKey }, () => {
      alert('Key saved!');
    });
  };
});
