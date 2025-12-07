const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// simple flat-file store for demo messages
const MESSAGES_FILE = path.join(__dirname, 'messages.json');

function appendMessage(msg) {
  let arr = [];
  try {
    arr = JSON.parse(fs.readFileSync(MESSAGES_FILE, 'utf8') || '[]');
  } catch (e) {
    arr = [];
  }
  arr.push({ ...msg, receivedAt: new Date().toISOString() });
  try {
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(arr, null, 2));
  } catch (e) {
    console.error('Failed to save message', e);
  }
}

app.post('/contact', (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ success: false, error: 'All fields required' });
  }

  // Basic sanitize (trimming)
  const payload = { name: String(name).trim(), email: String(email).trim(), message: String(message).trim() };
  appendMessage(payload);

  console.log('Contact received:', payload);
  res.json({ success: true, message: 'Message received' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
 