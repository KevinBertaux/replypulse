chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'GENERATE_REPLY') {
    (async () => {
      try {
        const result = await generateAiReply(request.postText);
        sendResponse(result);
      } catch (error) {
        console.error('Background Error:', error);
        sendResponse({ error: error.message || 'Internal background error' });
      }
    })();
    return true;
  }
});

async function generateAiReply(text) {
  const data = await chrome.storage.local.get(['gemini_api_key']);
  const apiKey = data.gemini_api_key;

  if (!apiKey) {
    throw new Error('API Key missing in settings.');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  const payload = {
    contents: [{
      parts: [{
        text: `Analyze this LinkedIn post:\n"${text}"\n\nGenerate 3 short, professional replies. Return ONLY a valid JSON object matching this exact schema: {"replies": ["reply1", "reply2", "reply3"]}`
      }]
    }],
    generationConfig: {
      responseMimeType: 'application/json'
    },
    safetySettings: [
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' }
    ]
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errData = await response.json();
    throw new Error(errData.error?.message || 'API request failed');
  }

  const result = await response.json();
  if (!result.candidates || result.candidates.length === 0) {
    throw new Error('Gemini returned an empty response. Post might be completely unreadable.');
  }

  const rawContent = result.candidates[0].content.parts[0].text;
  return JSON.parse(rawContent);
}
