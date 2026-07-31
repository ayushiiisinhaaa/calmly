import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'secret_chat';
const apiKey = process.env.GEMINI_API_KEY;

app.use(cors());
app.use(express.json());

const users = [];
const bookings = [];
const chatSessions = new Map();

const thoughtfulMessages = [
  'You are not alone in this, and one small step today is enough.',
  'Progress can be quiet, steady, and real.',
  'A gentle moment of care can change the course of a difficult day.'
];

const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

function getSession(sessionKey) {
  if (!chatSessions.has(sessionKey)) {
    chatSessions.set(sessionKey, []);
  }
  return chatSessions.get(sessionKey);
}

function createToken(user) {
  return jwt.sign({ userId: user.id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;

  if (!token) {
    return res.status(401).json({ error: 'Token required' });
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    next();
  };
}

async function getBotResponse(userInput, sessionHistory) {
  const history = sessionHistory.slice(-6).map((entry) => `${entry.role}: ${entry.text}`).join('\n');
  const prompt = `You are WellBot, an empathetic and warm mental health support assistant for a university wellness center. Keep responses encouraging, concise, and non-judgmental. If the user shares self-harm thoughts or immediate danger, encourage them to contact emergency services or a crisis line.\nConversation history:\n${history}\nUser: ${userInput}\nAssistant:`;

  if (!genAI) {
    const lower = userInput.toLowerCase();

    if (lower.includes('self-harm') || lower.includes('suicide') || lower.includes('end my life')) {
      return 'I am glad you told me this. If you might act on these thoughts right now, contact emergency services or a crisis line immediately. If you are in the US, call or text 988 now.';
    }

    if (lower.includes('panic') || lower.includes('anxious') || lower.includes('overwhelmed')) {
      return 'That sounds really heavy. Try taking one slow breath with me right now, then tell me what feels most urgent today.';
    }

    return 'Thank you for sharing that. I am here with you, and we can take this one step at a time. What feels most important to talk about right now?';
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error('Gemini error:', error);
    return 'Thank you for telling me. I am here for you, and we can go slowly. Tell me what feels most heavy right now.';
  }
}

async function sendBookingEmail(booking, user) {
  const host = process.env.EMAIL_HOST;
  if (!host) {
    return;
  }

  const transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.EMAIL_PORT || 587),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'wellbot@calmly.app',
    to: user.email,
    subject: 'Therapy booking confirmed',
    text: `Hello ${user.name}, your therapy session for ${booking.date} at ${booking.timeSlot} with ${booking.therapistName} is confirmed.`
  });
}

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/signup', (req, res) => {
  const { username, email, password, role } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const existing = users.find((entry) => entry.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(409).json({ error: 'Email already exists' });
  }

  const newUser = {
    id: `${Date.now()}`,
    name: username || email.split('@')[0],
    email,
    password,
    role: role || 'user',
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  const token = createToken(newUser);

  res.json({ token, user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role } });
});

app.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = users.find((entry) => entry.email.toLowerCase() === email.toLowerCase() && entry.password === password);
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = createToken(user);
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

app.post('/chat', async (req, res) => {
  const { userInput, sessionId } = req.body;
  const sessionKey = sessionId || 'guest';

  if (!userInput || typeof userInput !== 'string') {
    return res.status(400).json({ error: 'Please provide a user message' });
  }

  const history = getSession(sessionKey);
  history.push({ role: 'user', text: userInput });

  const response = await getBotResponse(userInput, history);
  history.push({ role: 'assistant', text: response });

  res.json({ response });
});

app.get('/goodthoughts', (_req, res) => {
  const thought = thoughtfulMessages[Math.floor(Math.random() * thoughtfulMessages.length)];
  res.json({ joketext: thought });
});

app.post('/booking', authenticateToken, async (req, res) => {
  const { date, timeSlot, therapistName, notes } = req.body;
  if (!date || !timeSlot || !therapistName) {
    return res.status(400).json({ error: 'Date, time slot and therapist name are required' });
  }

  const booking = {
    id: `${Date.now()}`,
    userId: req.user.userId,
    date,
    timeSlot,
    therapistName,
    notes: notes || '',
    createdAt: new Date().toISOString(),
    status: 'confirmed'
  };

  bookings.push(booking);

  const user = users.find((entry) => entry.id === req.user.userId);
  if (user) {
    await sendBookingEmail(booking, user).catch((error) => console.error('Email error:', error));
  }

  res.status(201).json({ success: true, booking });
});

app.get('/user-bookings', authenticateToken, (req, res) => {
  const userBookings = bookings.filter((booking) => booking.userId === req.user.userId);
  res.json({ bookings: userBookings });
});

app.get('/therapist/bookings', authenticateToken, requireRole('therapist', 'admin'), (_req, res) => {
  res.json({ bookings });
});

app.get('/admin/users', authenticateToken, requireRole('admin'), (_req, res) => {
  res.json({ users });
});

app.post('/summarize-chat', authenticateToken, requireRole('therapist', 'admin'), async (req, res) => {
  const messages = req.body.messages || [];
  if (!messages.length) {
    return res.status(400).json({ error: 'No messages provided' });
  }

  const summary = messages
    .slice(-6)
    .map((message) => `${message.role}: ${message.text}`)
    .join('\n');

  const bullets = summary
    .split('\n')
    .filter(Boolean)
    .slice(0, 5)
    .map((line) => `- ${line}`);

  res.json({ summary: bullets.length ? bullets.join('\n') : '- Conversation captured for review.' });
});

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
