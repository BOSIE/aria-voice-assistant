import formidable from 'formidable';
import fs from 'fs';
import fetch from 'node-fetch';
import FormData from 'form-data';

export const config = { api: { bodyParser: false } };

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const form = formidable({ keepExtensions: true });
  const [, files] = await form.parse(req);
  const file = files.file?.[0];
  if (!file) return res.status(400).json({ error: 'No file' });

  const formData = new FormData();
  formData.append('file', fs.createReadStream(file.filepath), {
    filename: 'audio.webm',
    contentType: 'audio/webm',
  });
  formData.append('model', 'whisper-1');
  formData.append('language', 'ja');

  const r = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      ...formData.getHeaders(),
    },
    body: formData,
  });

  const data = await r.json();
  if (!r.ok) return res.status(500).json(data);
  res.json({ text: data.text });
}
