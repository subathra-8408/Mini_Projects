
const express = require('express');
const path = require('path');
const config = require('./config');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const notices = [
  { id: 1, text: 'Lab record submission closes on Friday.' },
  { id: 2, text: 'Project review is in Seminar Hall 2.' }
];

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', environment: config.env });
});

// Send only public settings to the browser, never the API key
app.get('/api/config', (req, res) => {
  res.json({ appName: config.appName, environment: config.env });
});

app.get('/api/notices', (req, res) => res.json(notices));

app.post('/api/notices', (req, res) => {
  if (req.get('x-api-key') !== config.apiKey) {
    return res.status(401).json({ error: 'Invalid API key' });
  }
  const text = String(req.body?.text || '').trim();
  if (!text) {
    return res.status(400).json({ error: 'Text is required' });
  }
  const notice = { id: notices.length + 1, text };
  notices.push(notice);
  res.status(201).json(notice);
});

app.listen(config.port, () => {
  console.log(`${config.appName} running in ${config.env} mode on port ${config.port}`);
});
