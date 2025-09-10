const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;
const SUBSCRIBERS_FILE = path.join(__dirname, 'subscribers.json');
const VISITORS_FILE = path.join(__dirname, 'visitors.json');
const FEEDBACK_FILE = path.join(__dirname, 'feedback.json');

app.use(cors());
app.use(bodyParser.json());

// Helper to read feedback
function getFeedback() {
  if (!fs.existsSync(FEEDBACK_FILE)) return [];
  const data = fs.readFileSync(FEEDBACK_FILE);
  return JSON.parse(data);
}

// Helper to save feedback
function saveFeedback(feedback) {
  fs.writeFileSync(FEEDBACK_FILE, JSON.stringify(feedback, null, 2));
}

// Helper to read visitors
function getVisitors() {
  if (!fs.existsSync(VISITORS_FILE)) return [];
  const data = fs.readFileSync(VISITORS_FILE);
  return JSON.parse(data);
}

// Helper to save visitors
function saveVisitors(visitors) {
  fs.writeFileSync(VISITORS_FILE, JSON.stringify(visitors, null, 2));
}

// Helper to read subscribers
function getSubscribers() {
  if (!fs.existsSync(SUBSCRIBERS_FILE)) return [];
  const data = fs.readFileSync(SUBSCRIBERS_FILE);
  return JSON.parse(data);
}

// Helper to save subscribers
function saveSubscribers(subscribers) {
  fs.writeFileSync(SUBSCRIBERS_FILE, JSON.stringify(subscribers, null, 2));
}

// API to add a subscriber
app.post('/api/subscribe', (req, res) => {
  const { email } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Invalid email' });
  }
  const subscribers = getSubscribers();
  if (subscribers.includes(email)) {
    return res.status(409).json({ error: 'Already subscribed' });
  }
  subscribers.push(email);
  saveSubscribers(subscribers);
  res.json({ success: true });
});

// API to get all subscribers
app.get('/api/subscribers', (req, res) => {
  const subscribers = getSubscribers();
  res.json(subscribers);
});

// API to log a visit
app.post('/api/visit', (req, res) => {
  const ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
  const timestamp = new Date().toISOString();
  const visitors = getVisitors();
  visitors.push({ ip, timestamp });
  // Keep only last 100 visits
  if (visitors.length > 100) visitors.shift();
  saveVisitors(visitors);
  res.json({ success: true });
});

// API to get recent visitors
app.get('/api/visitors', (req, res) => {
  const visitors = getVisitors();
  res.json(visitors);
});

// API to submit feedback
app.post('/api/feedback', (req, res) => {
  const { name, email, message } = req.body;
  if (!message || !name) {
    return res.status(400).json({ error: 'Name and message required' });
  }
  const feedback = getFeedback();
  feedback.push({ name, email, message, timestamp: new Date().toISOString() });
  // Keep only last 100 feedbacks
  if (feedback.length > 100) feedback.shift();
  saveFeedback(feedback);
  res.json({ success: true });
});

// API to get all feedback
app.get('/api/feedback', (req, res) => {
  const feedback = getFeedback();
  res.json(feedback);
});

app.listen(PORT, () => {
  console.log(`Newsletter backend running on http://localhost:${PORT}`);
});
