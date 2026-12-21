import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

app.set('trust proxy', 1);
app.use(express.json({ limit: '2mb' }));

// ---------- Shared Gemini Client (Server-Side Only) ----------
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw Object.assign(new Error('Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.'), {
      status: 503,
    });
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function extractErrorStatusAndMessage(err: unknown): { status: number; message: string } {
  const e = err as { status?: number; code?: number; message?: string };
  const status = typeof e?.status === 'number' ? e.status : typeof e?.code === 'number' ? e.code : 500;
  const raw = typeof e?.message === 'string' ? e.message : 'Unexpected server error.';
  if (status === 403 || /PERMISSION_DENIED|API_KEY_INVALID/i.test(raw)) {
    return {
      status: 403,
      message: 'Please check your GEMINI_API_KEY in the Settings > Secrets panel.',
    };
  }
  if (status === 429 || /RESOURCE_EXHAUSTED/i.test(raw)) {
    return {
      status: 429,
      message: 'AI rate limit reached. Please wait a moment or check your billing plan in Settings > Secrets.',
    };
  }
  return { status: status >= 400 && status < 600 ? status : 500, message: raw };
}

function parseJsonResponse<T>(text: string | undefined, fallback: T): T {
  if (!text) return fallback;
  const trimmed = text.trim().replace(/^```json\s*/i, '').replace(/```$/, '').trim();
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    return fallback;
  }
}

// ---------- Admin Auth & Salted Scrypt Credentials ----------
interface StoredCredential {
  email: string;
  salt: string;
  hash: string;
}

const CREDENTIALS_FILE = path.resolve(process.cwd(), '.admin-credentials.json');
const sessions = new Map<string, { email: string; expiresAt: number }>();
const SESSION_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

function readStoredCredential(): StoredCredential | null {
  try {
    if (!fs.existsSync(CREDENTIALS_FILE)) return null;
    const raw = fs.readFileSync(CREDENTIALS_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredCredential>;
    if (parsed.email && parsed.salt && parsed.hash) {
      return { email: parsed.email, salt: parsed.salt, hash: parsed.hash };
    }
    return null;
  } catch {
    return null;
  }
}

function writeStoredCredential(cred: StoredCredential): void {
  fs.writeFileSync(CREDENTIALS_FILE, JSON.stringify(cred, null, 2), { mode: 0o600 });
}

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash: derived };
}

function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getEnvAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

function createSession(email: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { email, expiresAt: Date.now() + SESSION_TTL_MS });
  return token;
}

function getBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = getBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Admin sign-in required.' });
    return;
  }
  const session = sessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    if (token) sessions.delete(token);
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  (req as Request & { adminEmail?: string }).adminEmail = session.email;
  next();
}

// Periodically prune expired tokens
setInterval(() => {
  const now = Date.now();
  for (const [token, data] of sessions.entries()) {
    if (data.expiresAt < now) sessions.delete(token);
  }
}, 1000 * 60 * 15).unref();

// ---------- Admin Auth Routes ----------
app.get('/api/admin/status', (_req: Request, res: Response) => {
  const envManaged = getEnvAdminPassword().length > 0;
  const stored = readStoredCredential();
  res.json({
    envManaged,
    needsSetup: !envManaged && !stored,
    email: stored?.email || null,
  });
});

app.post('/api/admin/setup', (req: Request, res: Response) => {
  const envManaged = getEnvAdminPassword().length > 0;
  const stored = readStoredCredential();
  if (envManaged || stored) {
    res.status(409).json({ error: 'Admin passcode is already configured. Please sign in.' });
    return;
  }
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!email || !email.includes('@')) {
    res.status(400).json({ error: 'Please enter a valid admin email address.' });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ error: 'Please choose a passcode of at least 6 characters.' });
    return;
  }
  const { salt, hash } = hashPassword(password);
  writeStoredCredential({ email, salt, hash });
  const token = createSession(email);
  res.status(201).json({ token, email });
});

app.post('/api/admin/login', (req: Request, res: Response) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!password) {
    res.status(400).json({ error: 'Please enter your admin passcode.' });
    return;
  }

  const envPassword = getEnvAdminPassword();
  if (envPassword.length > 0) {
    if (!timingSafeEqualStr(password, envPassword)) {
      res.status(401).json({ error: 'Incorrect email or passcode.' });
      return;
    }
    const token = createSession(email || 'admin');
    res.json({ token, email: email || 'admin' });
    return;
  }

  const stored = readStoredCredential();
  if (!stored) {
    res.status(409).json({ error: 'No admin passcode configured yet. Please complete first-time setup.' });
    return;
  }

  const candidate = hashPassword(password, stored.salt).hash;
  const emailMatches = !email || timingSafeEqualStr(email, stored.email.toLowerCase());
  const passwordMatches = timingSafeEqualStr(candidate, stored.hash);
  if (!emailMatches || !passwordMatches) {
    res.status(401).json({ error: 'Incorrect email or passcode.' });
    return;
  }

  const token = createSession(stored.email);
  res.json({ token, email: stored.email });
});

app.post('/api/admin/logout', (req: Request, res: Response) => {
  const token = getBearerToken(req);
  if (token) sessions.delete(token);
  res.json({ ok: true });
});

app.post('/api/admin/change-password', requireAdmin, (req: Request, res: Response) => {
  if (getEnvAdminPassword().length > 0) {
    res.status(400).json({
      error: 'Admin passcode is managed via Settings > Secrets (ADMIN_PASSWORD). Update it there.',
    });
    return;
  }
  const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
  const stored = readStoredCredential();
  if (!stored) {
    res.status(404).json({ error: 'Admin account not initialized.' });
    return;
  }
  const checkHash = hashPassword(currentPassword, stored.salt).hash;
  if (!timingSafeEqualStr(checkHash, stored.hash)) {
    res.status(401).json({ error: 'Current passcode is incorrect.' });
    return;
  }
  if (newPassword.length < 6) {
    res.status(400).json({ error: 'New passcode must be at least 6 characters.' });
    return;
  }
  const next = hashPassword(newPassword);
  writeStoredCredential({ email: stored.email, salt: next.salt, hash: next.hash });
  res.json({ ok: true });
});

app.get('/api/admin/verify', requireAdmin, (req: Request, res: Response) => {
  res.json({ ok: true, email: (req as Request & { adminEmail?: string }).adminEmail || '' });
});

// ---------- Public AI Property Concierge ----------
interface ConciergePropertyInput {
  id: string;
  title: string;
  bhk: string;
  location: string;
  rent: number;
  carpet: string;
  furnishing: string;
  highlights?: string[];
}

app.post('/api/ai/concierge', async (req: Request, res: Response) => {
  try {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim().slice(0, 600) : '';
    const rawList = Array.isArray(req.body?.properties) ? req.body.properties : [];
    if (!query) {
      res.status(400).json({ error: 'Please tell me what kind of home you are looking for.' });
      return;
    }

    const catalog: ConciergePropertyInput[] = rawList.slice(0, 40).map((p: Record<string, unknown>) => ({
      id: String(p?.id ?? '').slice(0, 24),
      title: String(p?.title ?? '').slice(0, 120),
      bhk: String(p?.bhk ?? '').slice(0, 40),
      location: String(p?.location ?? '').slice(0, 120),
      rent: Number(p?.rent) || 0,
      carpet: String(p?.carpet ?? '').slice(0, 40),
      furnishing: String(p?.furnishing ?? '').slice(0, 40),
      highlights: Array.isArray(p?.highlights)
        ? p.highlights.slice(0, 5).map((h) => String(h).slice(0, 60))
        : [],
    }));

    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      system_instruction:
        'You are the refined, warm AI Property Concierge for Bhavin Real Estate, a quiet-luxury South Mumbai rental brokerage led by MahaRERA registered advisor Bhavin Thakkar. Help visitors find matching residences strictly from the provided inventory JSON. Respond concisely in calm, editorial English (or gentle Hinglish if the user writes in Hinglish). Recommend up to 3 best-matching property IDs from the provided list only—never invent IDs or prices. Also produce a short ready-to-send WhatsApp message summarizing the request.',
      input: JSON.stringify({
        userRequest: query,
        inventory: catalog,
      }),
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            reply: {
              type: 'string',
              description: 'Helpful, refined 2-4 sentence recommendation for the visitor.',
            },
            recommendedIds: {
              type: 'array',
              items: { type: 'string' },
              description: 'Up to 3 matching property id strings strictly from the provided inventory.',
            },
            whatsappSummary: {
              type: 'string',
              description: 'One concise WhatsApp message the visitor can tap to send to Bhavin.',
            },
          },
          required: ['reply', 'recommendedIds', 'whatsappSummary'],
        },
      },
    });

    const parsed = parseJsonResponse<{
      reply: string;
      recommendedIds: string[];
      whatsappSummary: string;
    }>(interaction.output_text, {
      reply: 'Here are the closest options from our South Mumbai collection.',
      recommendedIds: [],
      whatsappSummary: `Hi Bhavin, I'm looking for: ${query}`,
    });

    const validIds = new Set(catalog.map((c) => c.id));
    res.json({
      reply: String(parsed.reply || ''),
      recommendedIds: (parsed.recommendedIds || []).filter((id) => validIds.has(String(id))).slice(0, 3),
      whatsappSummary: String(parsed.whatsappSummary || `Hi Bhavin, I'm looking for: ${query}`),
    });
  } catch (err) {
    const { status, message } = extractErrorStatusAndMessage(err);
    res.status(status).json({ error: message });
  }
});

// ---------- Protected Admin AI Studio Endpoints ----------
app.post('/api/ai/listing-copy', requireAdmin, async (req: Request, res: Response) => {
  try {
    const title = String(req.body?.title || '').trim().slice(0, 120);
    const location = String(req.body?.location || '').trim().slice(0, 120);
    const bhk = String(req.body?.bhk || '').trim().slice(0, 40);
    const carpet = String(req.body?.carpet || '').trim().slice(0, 60);
    const rent = Number(req.body?.rent) || 0;
    const notes = String(req.body?.notes || '').trim().slice(0, 400);

    if (!title || !location) {
      res.status(400).json({ error: 'Enter at least a building name and locality first.' });
      return;
    }

    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      system_instruction:
        'You are a luxury real estate copywriter for South Mumbai brokerage Bhavin Real Estate (quiet luxury, Architectural Digest tone). Generate crisp, non-spammy highlights, a short tenant positioning note, a refined WhatsApp broadcast pitch, and a 30-second property walkthrough video script with visual shots.',
      input: JSON.stringify({ title, location, bhk, carpet, rentLakhsPerMonth: rent, notes }),
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            highlights: {
              type: 'array',
              items: { type: 'string' },
              description: '5 to 6 concise luxury highlights.',
            },
            tenantNotes: {
              type: 'string',
              description: 'One short positioning subtitle (max 8 words).',
            },
            whatsappPitch: {
              type: 'string',
              description: 'Clean, elegant WhatsApp broadcast message ready to forward to clients.',
            },
            videoScript: {
              type: 'string',
              description: 'Short 30-second reel/walkthrough voiceover + shot list.',
            },
          },
          required: ['highlights', 'tenantNotes', 'whatsappPitch', 'videoScript'],
        },
      },
    });

    const parsed = parseJsonResponse(interaction.output_text, {
      highlights: [] as string[],
      tenantNotes: '',
      whatsappPitch: '',
      videoScript: '',
    });
    res.json(parsed);
  } catch (err) {
    const { status, message } = extractErrorStatusAndMessage(err);
    res.status(status).json({ error: message });
  }
});

app.post('/api/ai/blog-writer', requireAdmin, async (req: Request, res: Response) => {
  try {
    const topic = String(req.body?.topic || '').trim().slice(0, 300);
    if (!topic) {
      res.status(400).json({ error: 'Please enter a blog topic first.' });
      return;
    }

    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      system_instruction:
        'You are the editorial writer for Bhavin Real Estate Advisory Journal in South Mumbai. Write calm, authoritative luxury real estate articles grounded in Mumbai neighborhoods (Worli, Mahalaxmi, Prabhadevi, Byculla, Lower Parel). Return content using only simple safe HTML tags: <p>, <h3>, <ul>, <li>, <strong>. No <html>, <script>, inline styles, or images.',
      input: `Write an editorial journal article about: ${topic}`,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            excerpt: { type: 'string', description: 'Crisp 1-2 sentence excerpt.' },
            category: { type: 'string' },
            readTime: { type: 'string', description: 'e.g. 4 min read' },
            content: { type: 'string', description: 'Clean semantic HTML body using p, h3, ul, li, strong.' },
          },
          required: ['title', 'excerpt', 'category', 'readTime', 'content'],
        },
      },
    });

    const parsed = parseJsonResponse(interaction.output_text, {
      title: topic,
      excerpt: '',
      category: 'Market Insights',
      readTime: '4 min read',
      content: '',
    });
    res.json(parsed);
  } catch (err) {
    const { status, message } = extractErrorStatusAndMessage(err);
    res.status(status).json({ error: message });
  }
});

app.post('/api/ai/lead-reply', requireAdmin, async (req: Request, res: Response) => {
  try {
    const lead = req.body?.lead || {};
    const properties = Array.isArray(req.body?.properties) ? req.body.properties.slice(0, 20) : [];

    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      system_instruction:
        'You are drafting a warm, crisp, non-pushy WhatsApp reply on behalf of Bhavin Thakkar (Bhavin Real Estate, South Mumbai). Reference up to 2 best matching properties from the provided inventory by title, BHK, and rent. Keep it short, human, and ready to send on WhatsApp (no markdown code fences).',
      input: JSON.stringify({
        lead: {
          name: String(lead.name || '').slice(0, 80),
          location: String(lead.location || '').slice(0, 100),
          config: String(lead.config || '').slice(0, 60),
          budget: String(lead.budget || '').slice(0, 60),
          message: String(lead.message || '').slice(0, 400),
        },
        inventory: properties.map((p: Record<string, unknown>) => ({
          id: String(p?.id || ''),
          title: String(p?.title || ''),
          bhk: String(p?.bhk || ''),
          location: String(p?.location || ''),
          rent: Number(p?.rent) || 0,
        })),
      }),
      generation_config: { thinking_level: 'low' },
    });

    res.json({ reply: (interaction.output_text || '').trim() });
  } catch (err) {
    const { status, message } = extractErrorStatusAndMessage(err);
    res.status(status).json({ error: message });
  }
});

// ---------- Vite Dev Middleware / Production Static Serve ----------
async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bhavin Real Estate server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
