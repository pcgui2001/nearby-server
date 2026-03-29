const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.post('/parse-voice', async (req, res) => {
  const { text, apiKey } = req.body;
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 300,
        messages: [{
          role: 'user',
          content: `Parse this voice reminder into JSON. Return ONLY valid JSON, no other text.

Voice input: "${text}"

Return this exact JSON structure:
{
  "task": "what the user needs to do or get",
  "mode": "specific" or "chain",
  "store": "specific location name if mode is specific, otherwise empty string",
  "chainName": "store chain name if mode is chain e.g. Walmart HEB CVS, otherwise empty string",
  "priority": "low" or "normal" or "urgent",
  "radius": 1
}

Rules:
- If they mention a specific address or named place, mode is "specific"
- If they say "any [store]" or just a store chain name, mode is "chain"
- If they say urgent or important, priority is "urgent"
- If they say low priority or whenever, priority is "low"
- Otherwise priority is "normal"
- Default radius is 1`
        }]
      })
    });
    const data = await response.json();
    const content = data.content[0]?.text;
    const parsed = JSON.parse(content);
    res.json(parsed);
  } catch (e) {
    res.status(500).json({ error: 'Failed to parse voice' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));