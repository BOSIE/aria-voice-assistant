import fetch from 'node-fetch';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { text } = req.body;

  const r = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'tts-1',
      input: text,
      voice: 'nova', // 女性の声・自然
      response_format: 'mp3',
    }),
  });

  if (!r.ok) {
    const err = await r.json();
    return res.status(500).json(err);
  }

  res.setHeader('Content-Type', 'audio/mpeg');
  r.body.pipe(res);
}
