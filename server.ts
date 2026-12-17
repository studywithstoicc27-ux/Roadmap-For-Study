import express from 'express';
import { ViaSocket, ViaSocketError } from 'viasocket-apps';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STORAGE_ROOT = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(__dirname, 'uploads');
const UPLOADS_DIR = path.join(STORAGE_ROOT, 'materials');
const DOUBT_IMAGES_DIR = path.join(STORAGE_ROOT, 'doubt-images');
const MANIFEST_PATH = path.join(STORAGE_ROOT, 'materials.json');
const DISCUSSIONS_PATH = path.join(STORAGE_ROOT, 'discussions.json');
const QUERIES_PATH = path.join(STORAGE_ROOT, 'queries.json');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.mkdirSync(DOUBT_IMAGES_DIR, { recursive: true });
if (!fs.existsSync(MANIFEST_PATH)) {
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify([], null, 2));
}
if (!fs.existsSync(QUERIES_PATH)) {
  fs.writeFileSync(QUERIES_PATH, JSON.stringify([], null, 2));
}

const DEFAULT_DISCUSSIONS = [
  {
    id: 'disc-1',
    title: 'Friction direction during rolling without slipping on a horizontal plane',
    subject: 'Physics',
    chapter: 'Rotational Mechanics',
    author: 'Aarav (JEE 2027 Aspirant)',
    question: 'When a solid cylinder is pulled by a horizontal force F at its highest point, what is the direction and magnitude of friction for pure rolling?',
    tags: ['RollingMotion', 'Friction', 'Torque'],
    upvotes: 14,
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    replies: [
      {
        id: 'rep-1',
        author: 'ExamFlow AI Master Tutor',
        role: 'ai_tutor',
        content: 'Use the torque vs force equation: F - f = M·a and (F·R + f·R) = I·α. For pure rolling, a = R·α. Substituting I = (1/2)M R² yields: friction f = +F/3 acting in the FORWARD direction! This often surprises students because pulling at the top creates excessive clockwise angular acceleration, so friction acts forward to accelerate the center of mass linearly to maintain rolling.',
        createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
        upvotes: 9,
      },
    ],
  },
  {
    id: 'disc-2',
    title: 'How to reliably handle Leibniz differentiation when both limits are functions of x',
    subject: 'Mathematics',
    chapter: 'Definite Integrals',
    author: 'Priya (Targeting IIT Bombay)',
    question: 'If F(x) = ∫[u(x) to v(x)] f(t) dt, does differentiating with respect to x require differentiating the integrand or just the upper/lower bounds?',
    tags: ['LeibnizRule', 'Calculus', 'Limits'],
    upvotes: 19,
    createdAt: new Date(Date.now() - 3600000 * 9).toISOString(),
    replies: [
      {
        id: 'rep-2',
        author: 'ExamFlow AI Master Tutor',
        role: 'ai_tutor',
        content: 'The complete Leibniz formula is: d/dx F(x) = f(v(x)) · v\'(x) - f(u(x)) · u\'(x) + ∫[u(x) to v(x)] (∂f/∂x) dt. When the integrand f(t) does NOT explicitly contain x (which is the case in 95% of JEE Main questions), the integral term vanishes! Simply plug the upper limit and multiply by its derivative, then subtract the lower limit plugged in times its derivative.',
        createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
        upvotes: 12,
      },
    ],
  },
  {
    id: 'disc-3',
    title: 'Why is [Co(NH3)6]3+ diamagnetic while [CoF6]3- is paramagnetic with 4 unpaired electrons?',
    subject: 'Chemistry',
    chapter: 'Coordination Compounds',
    author: 'Rohan (Class 12 Revision)',
    question: 'Both complexes have cobalt in the +3 oxidation state (d6 configuration). Why do their magnetic properties differ so drastically?',
    tags: ['CFT', 'SpectrochemicalSeries', 'MagneticMoment'],
    upvotes: 16,
    createdAt: new Date(Date.now() - 3600000 * 14).toISOString(),
    replies: [
      {
        id: 'rep-3',
        author: 'ExamFlow AI Master Tutor',
        role: 'ai_tutor',
        content: 'NH3 is a strong field ligand for Co3+, causing large crystal field splitting (Δ₀ > P, pairing energy). Thus all 6 d-electrons pair up in the lower t2g level (t2g⁶ eg⁰), resulting in 0 unpaired electrons (diamagnetic). In contrast, F- is a weak field halogen ligand (Δ₀ < P), so electrons occupy orbitals singly first: t2g⁴ eg², leaving 4 unpaired electrons with spin-only magnetic moment μ = √(4(4+2)) = √24 ≈ 4.90 BM (paramagnetic).',
        createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
        upvotes: 11,
      },
    ],
  },
];

if (!fs.existsSync(DISCUSSIONS_PATH)) {
  fs.writeFileSync(DISCUSSIONS_PATH, JSON.stringify(DEFAULT_DISCUSSIONS, null, 2));
}

interface StoredMaterial {
  id: string;
  title: string;
  subject: string;
  chapter: string;
  description: string;
  fileName: string;
  fileSizeBytes: number;
  uploadedAt: string;
}

function readMaterialsManifest(): StoredMaterial[] {
  try {
    const raw = fs.readFileSync(MANIFEST_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeMaterialsManifest(materials: StoredMaterial[]): void {
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(materials, null, 2));
}

const app = express();
app.set('trust proxy', true);
app.use(express.json({ limit: '30mb' }));

let cachedClient: ViaSocket | null = null;

function getAIClient(): ViaSocket | null {
  if (cachedClient) return cachedClient;
  const orgId = (process.env.INTEGRATIONS_ORG_ID || process.env.VIASOCKET_ORG_ID || '').trim();
  const projectId = (process.env.INTEGRATIONS_PROJECT_ID || process.env.VIASOCKET_PROJECT_ID || '').trim();
  const secret = (process.env.INTEGRATIONS_SECRET || process.env.VIASOCKET_EMBED_SECRET || '').trim();

  if (!orgId || !projectId || !secret) {
    return null;
  }

  cachedClient = new ViaSocket({ orgId, projectId, secret });
  return cachedClient;
}

function sanitizeId(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.trim().replace(/[^A-Za-z0-9_-]/g, '-').slice(0, 80);
  return cleaned.length > 0 ? cleaned : fallback;
}

function makeThreadId(prefix: string, rawThreadId?: unknown): string {
  const safePrefix = sanitizeId(prefix, 'chat');
  if (typeof rawThreadId === 'string' && rawThreadId.trim()) {
    const cleaned = sanitizeId(rawThreadId, '');
    if (cleaned) {
      const withPrefix = cleaned.startsWith(`${safePrefix}-`) ? cleaned : `${safePrefix}-${cleaned}`;
      return withPrefix.slice(0, 100);
    }
  }
  const randomSuffix = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  return `${safePrefix}-${randomSuffix}`.slice(0, 100);
}

function extractAIError(error: unknown): { status: number; message: string } {
  if (error instanceof ViaSocketError) {
    const status = typeof error.status === 'number' && error.status >= 400 ? error.status : 500;
    const body = error.body as Record<string, any> | undefined;
    const detailMsg =
      body?.data?.detail?.error?.message ||
      body?.data?.message ||
      body?.message ||
      error.message ||
      'AI request failed';
    return { status, message: String(detailMsg) };
  }
  const errObj = error as { status?: number; message?: string };
  return {
    status: typeof errObj?.status === 'number' ? errObj.status : 500,
    message: errObj?.message || 'AI request failed',
  };
}

function getPublicHttpsBaseUrl(req: express.Request): string | null {
  const host = (req.get('x-forwarded-host') || req.get('host') || '').split(',')[0].trim();
  if (!host) return null;
  if (/^(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?$/i.test(host)) {
    return null;
  }
  return `https://${host}`;
}

const LIVE_AI_RELAY_BASE = (process.env.EXAMFLOW_AI_RELAY_URL || 'https://examflow-planner.embarko.app').replace(/\/$/, '');

async function relayJsonToLiveAI(
  req: express.Request,
  res: express.Response,
  method: 'GET' | 'POST',
  apiPathWithQuery: string,
  body?: unknown
): Promise<void> {
  if (req.headers['x-examflow-local-proxy'] === '1') {
    res.status(503).json({ error: 'AI service credentials are not configured on this server.' });
    return;
  }

  try {
    const upstream = await fetch(`${LIVE_AI_RELAY_BASE}${apiPathWithQuery}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'x-examflow-local-proxy': '1',
      },
      body: method === 'POST' ? JSON.stringify(body ?? {}) : undefined,
    });

    const text = await upstream.text();
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { error: text || 'Upstream AI service returned an unexpected response.' };
    }
    res.status(upstream.status).json(parsed);
  } catch (err: any) {
    console.error('Error relaying AI request:', err);
    res.status(502).json({ error: 'Unable to reach the AI service right now. Please try again.' });
  }
}

// Serve uploaded doubt problem photos so the AI model can inspect them
app.get('/api/ai/attachments/:fileName', (req, res) => {
  const safeFile = path.basename(req.params.fileName).replace(/[^A-Za-z0-9._-]/g, '');
  const fullPath = path.resolve(DOUBT_IMAGES_DIR, safeFile);
  if (!safeFile || !fullPath.startsWith(DOUBT_IMAGES_DIR + path.sep) || !fs.existsSync(fullPath)) {
    res.status(404).json({ error: 'Attachment not found.' });
    return;
  }
  const ext = path.extname(safeFile).toLowerCase();
  const mime =
    ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
  res.setHeader('Content-Type', mime);
  fs.createReadStream(fullPath).pipe(res);
});

// List saved chat threads for a student
app.get('/api/ai/threads', async (req, res) => {
  try {
    const client = getAIClient();
    if (!client) {
      await relayJsonToLiveAI(req, res, 'GET', req.originalUrl);
      return;
    }

    const studentId = sanitizeId(req.query.studentId, 'student-default');
    const allThreads = await client.user(studentId).ai.threads();
    const chatThreads = allThreads.filter((t) => t.threadId.startsWith('doubtchat-'));

    res.json({ threads: chatThreads });
  } catch (error) {
    console.error('Error listing AI threads:', error);
    const parsed = extractAIError(error);
    res.status(parsed.status).json({ error: parsed.message });
  }
});

// Load saved message history for a specific chat thread
app.get('/api/ai/threads/:threadId/history', async (req, res) => {
  try {
    const client = getAIClient();
    if (!client) {
      await relayJsonToLiveAI(req, res, 'GET', req.originalUrl);
      return;
    }

    const studentId = sanitizeId(req.query.studentId, 'student-default');
    const threadId = makeThreadId('doubtchat', req.params.threadId);
    const pageNum = Math.max(1, Number(req.query.page) || 1);

    const history = await client.user(studentId).ai.history(threadId, { page: pageNum });
    res.json(history);
  } catch (error) {
    console.error('Error fetching AI thread history:', error);
    const parsed = extractAIError(error);
    res.status(parsed.status).json({ error: parsed.message });
  }
});

// Stateful conversational AI Doubt Tutor (fast answers + saved thread history)
app.post('/api/ai/chat', async (req, res) => {
  try {
    const client = getAIClient();
    if (!client) {
      await relayJsonToLiveAI(req, res, 'POST', '/api/ai/chat', req.body);
      return;
    }

    const { studentId: rawStudentId, threadId: rawThreadId, message, subjectContext } = req.body || {};
    const userMessage = typeof message === 'string' ? message.trim() : '';
    if (!userMessage) {
      res.status(400).json({ error: 'Please enter a question to ask the AI tutor.' });
      return;
    }

    const studentId = sanitizeId(rawStudentId, 'student-default');
    const threadId = makeThreadId('doubtchat', rawThreadId);
    const subject = typeof subjectContext === 'string' && subjectContext.trim() ? subjectContext.trim() : 'General Studies';

    const reply = await client.user(studentId).ai.send({
      threadId,
      message: userMessage,
      prompt: `You are ExamFlow's expert academic AI tutor specializing in ${subject}. Give clear, fast, accurate, step-by-step explanations tailored to exam preparation. Keep answers concise and easy to scan, write equations using clean Unicode math symbols (×, ÷, √, π, Δ, ², ³, ½, ≤, ≥, ≈) instead of raw LaTeX \\(...\\) or \\[...\\] delimiters, and encourage follow-up questions.`,
      service: 'openai',
      model: 'gtwy:chat:fast',
      responseType: 'text',
    });

    res.json({
      threadId: reply.threadId,
      messageId: reply.messageId,
      reply: typeof reply.content === 'string' ? reply.content : JSON.stringify(reply.content),
    });
  } catch (error) {
    console.error('Error in AI chat endpoint:', error);
    const parsed = extractAIError(error);
    res.status(parsed.status).json({ error: parsed.message });
  }
});

// Structured Step-by-Step Doubt Solver
app.post('/api/ai/doubt-solver', async (req, res) => {
  try {
    const client = getAIClient();
    if (!client) {
      await relayJsonToLiveAI(req, res, 'POST', '/api/ai/doubt-solver', req.body);
      return;
    }

    const { studentId: rawStudentId, question, subjectContext, imageBase64, imageMimeType } = req.body || {};
    const trimmedQuestion = typeof question === 'string' ? question.trim() : '';

    if (!trimmedQuestion && !imageBase64) {
      res.status(400).json({ error: 'Please enter a question or attach a problem image.' });
      return;
    }

    const studentId = sanitizeId(rawStudentId, 'student-default');
    const threadId = makeThreadId('doubtsolve');
    const subject = typeof subjectContext === 'string' && subjectContext.trim() ? subjectContext.trim() : 'General Studies';

    let attachments: Array<{ url: string; type: 'image' }> | undefined;
    if (imageBase64 && typeof imageBase64 === 'string') {
      const publicBase = getPublicHttpsBaseUrl(req);
      if (!publicBase) {
        res.status(400).json({
          error: 'Photo attachments require the live HTTPS deployment. Please type the question here or test on the live URL.',
        });
        return;
      }
      const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
      const ext =
        imageMimeType === 'image/png' ? 'png' : imageMimeType === 'image/webp' ? 'webp' : 'jpg';
      const fileName = `img-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}.${ext}`;
      fs.writeFileSync(path.join(DOUBT_IMAGES_DIR, fileName), Buffer.from(cleanBase64, 'base64'));
      attachments = [{ url: `${publicBase}/api/ai/attachments/${fileName}`, type: 'image' }];
    }

    const reply = await client.user(studentId).ai.send({
      threadId,
      message: trimmedQuestion || 'Please solve the academic problem shown in the attached image step by step.',
      prompt: `You are an expert ${subject} exam tutor. Solve the student's question accurately with clear logical steps, relevant formulas or core principles (use readable Unicode symbols like ×, ÷, √, π, Δ, ², ³, ½ instead of LaTeX \\(...\\)), and a one-sentence revision takeaway.`,
      service: 'openai',
      model: attachments ? 'gtwy:vision:fast' : 'gtwy:chat:fast',
      attachments,
      responseType: 'json_schema',
      jsonSchema: {
        name: 'doubt_solution',
        strict: true,
        schema: {
          type: 'object',
          additionalProperties: false,
          required: ['title', 'stepByStep', 'keyFormulas', 'revisionSummary'],
          properties: {
            title: { type: 'string', description: 'Short concise title for the problem solution' },
            stepByStep: {
              type: 'array',
              items: { type: 'string' },
              description: 'Ordered step-by-step explanations or derivations',
            },
            keyFormulas: {
              type: 'array',
              items: { type: 'string' },
              description: 'Key formulas, theorems, or concepts applied',
            },
            revisionSummary: {
              type: 'string',
              description: 'One concise takeaway sentence suitable for revision notes',
            },
          },
        },
      },
    });

    const result =
      typeof reply.content === 'string' ? JSON.parse(reply.content) : reply.content;
    res.json(result);
  } catch (error) {
    console.error('Error in AI doubt solver:', error);
    const parsed = extractAIError(error);
    res.status(parsed.status).json({ error: parsed.message });
  }
});

// AI Custom Study Roadmap Generator
app.post('/api/ai/generate-roadmap', async (req, res) => {
  try {
    const client = getAIClient();
    if (!client) {
      await relayJsonToLiveAI(req, res, 'POST', '/api/ai/generate-roadmap', req.body);
      return;
    }

    const { studentId: rawStudentId, examName, examDate, dailyHours, studyStyle, subjects, customGoal } = req.body || {};
    if (!examName || !Array.isArray(subjects) || subjects.length === 0) {
      res.status(400).json({ error: 'Exam name and subjects are required to generate a study roadmap.' });
      return;
    }

    const studentId = sanitizeId(rawStudentId, 'student-default');
    const threadId = makeThreadId('roadmap');
    const targetHours = Math.min(14, Math.max(2, Number(dailyHours) || 6));

    const compactSubjects = subjects.map((s: any) => ({
      name: s.name,
      chapters: Array.isArray(s.chapters)
        ? s.chapters.map((c: any) => ({
            title: c.title,
            confidence: c.confidence,
            weightage: c.weightage,
          }))
        : [],
    }));

    const reply = await client.user(studentId).ai.send({
      threadId,
      message: JSON.stringify({
        examName,
        examDate,
        dailyHours: targetHours,
        studyStyle: studyStyle || 'Balanced',
        customGoal: typeof customGoal === 'string' && customGoal.trim() ? customGoal.trim() : 'Maximize overall score and master weak topics',
        subjects: compactSubjects,
      }),
      prompt: `You are an expert exam preparation strategist. Build a personalized 7-day priority study blueprint that accounts for the student's target exam, daily study hours (${targetHours} hrs/day = ${targetHours * 60} mins/day), study style, chapter confidence (prioritize Weak and high-weightage chapters), and custom goal. Generate 14 to 21 concrete study tasks distributed across days 1 through 7 (dayNumber from 1 to 7). Each task subjectName must match one of the provided subject names verbatim (or "Spaced Repetition" / "Full Mock Test"), taskType must be one of "Concept", "PYQ Practice", "Revision", "Mock Test", or "Error-Log Review", and durationMins should be between 45 and 120.`,
      service: 'openai',
      model: 'gtwy:chat:fast',
      responseType: 'json_schema',
      jsonSchema: {
        name: 'custom_study_roadmap',
        strict: true,
        schema: {
          type: 'object',
          additionalProperties: false,
          required: ['strategySummary', 'tasks'],
          properties: {
            strategySummary: {
              type: 'string',
              description: 'A motivating 2-sentence overview of the custom study strategy.',
            },
            tasks: {
              type: 'array',
              description: '14 to 21 prioritized study tasks across days 1 to 7.',
              items: {
                type: 'object',
                additionalProperties: false,
                required: ['dayNumber', 'subjectName', 'chapterTitle', 'taskType', 'durationMins', 'notes'],
                properties: {
                  dayNumber: {
                    type: 'integer',
                    description: 'Day number from 1 to 7.',
                  },
                  subjectName: {
                    type: 'string',
                    description: 'Subject name from the input subjects list.',
                  },
                  chapterTitle: {
                    type: 'string',
                    description: 'Specific chapter or focused study milestone.',
                  },
                  taskType: {
                    type: 'string',
                    enum: ['Concept', 'PYQ Practice', 'Revision', 'Mock Test', 'Error-Log Review'],
                  },
                  durationMins: {
                    type: 'integer',
                    description: 'Study block duration in minutes, between 45 and 120.',
                  },
                  notes: {
                    type: 'string',
                    description: 'Actionable study instruction or practice target for this session.',
                  },
                },
              },
            },
          },
        },
      },
    });

    const parsed = typeof reply.content === 'string' ? JSON.parse(reply.content) : reply.content;
    const rawTasks: Array<any> = Array.isArray(parsed?.tasks) ? parsed.tasks : [];

    // Expand the AI's 7-day prioritized blueprint cleanly across the full countdown up to examDate
    const today = new Date();
    const parsedDate = examDate ? new Date(examDate) : new Date(Date.now() + 30 * 86400000);
    const targetTime = Number.isFinite(parsedDate.getTime()) ? parsedDate.getTime() : Date.now() + 30 * 86400000;
    const rawDiff = Math.ceil((targetTime - today.getTime()) / 86400000);
    const remainingDays = Math.max(7, Math.min(120, Number.isFinite(rawDiff) ? rawDiff : 30));
    const subjectByName = new Map<string, any>();
    for (const sub of subjects) {
      subjectByName.set(String(sub.name).toLowerCase(), sub);
    }

    const normalizedCycle = rawTasks.map((t, idx) => {
      const matchedSub =
        subjectByName.get(String(t.subjectName || '').toLowerCase()) ||
        subjects[idx % subjects.length];
      const clampedDay = Math.max(1, Math.min(7, Number(t.dayNumber) || ((idx % 7) + 1)));
      const clampedMins = Math.max(30, Math.min(180, Number(t.durationMins) || 90));
      return {
        cycleDay: clampedDay,
        subjectId: matchedSub?.id || 'general',
        subjectName: t.subjectName || matchedSub?.name || 'General',
        subjectColor: matchedSub?.color || 'indigo',
        chapterTitle: String(t.chapterTitle || 'Core Concept Mastery'),
        taskType: t.taskType || 'Concept',
        durationMins: clampedMins,
        notes: String(t.notes || ''),
      };
    });

    const fullTasks: any[] = [];
    const mockTestDaysCount = Math.min(10, Math.max(2, Math.floor(remainingDays * 0.15)));
    const contentDaysCount = remainingDays - mockTestDaysCount;

    for (let day = 1; day <= remainingDays; day++) {
      const d = new Date(today);
      d.setDate(today.getDate() + (day - 1));
      const dateStr = d.toISOString().split('T')[0];

      if (day > contentDaysCount) {
        const isMockDay = (day - contentDaysCount) % 2 === 1;
        fullTasks.push({
          id: `ai-task-mock-${day}`,
          dayNumber: day,
          dateStr,
          subjectId: 'mock',
          subjectName: isMockDay ? 'Full Mock Test' : 'Error Log & Formulas',
          subjectColor: isMockDay ? 'rose' : 'purple',
          chapterTitle: isMockDay
            ? `AI Sprint Mock Test #${Math.ceil((day - contentDaysCount) / 2)}`
            : 'Weak-Topic Error Log & Formula Drill',
          taskType: isMockDay ? 'Mock Test' : 'Error-Log Review',
          durationMins: targetHours * 60,
          completed: false,
          notes: isMockDay
            ? 'Timed exam simulation aligned with your weak areas and exam goal.'
            : 'Review missed concepts and revise high-yield formulas.',
        });
        continue;
      }

      const cycleIdx = ((day - 1) % 7) + 1;
      const dayItems = normalizedCycle.filter((item) => item.cycleDay === cycleIdx);
      const fallbackItem = normalizedCycle[(day - 1) % Math.max(1, normalizedCycle.length)];
      const chosen = dayItems.length > 0 ? dayItems : fallbackItem ? [fallbackItem] : [];

      chosen.forEach((item, subIdx) => {
        const cycleNumber = Math.floor((day - 1) / 7);
        fullTasks.push({
          id: `ai-task-${day}-${subIdx}`,
          dayNumber: day,
          dateStr,
          subjectId: item.subjectId,
          subjectName: item.subjectName,
          subjectColor: item.subjectColor,
          chapterTitle: cycleNumber > 0 ? `${item.chapterTitle} (Cycle ${cycleNumber + 1})` : item.chapterTitle,
          taskType: cycleNumber > 0 && item.taskType === 'Concept' ? 'Revision' : item.taskType,
          durationMins: item.durationMins,
          completed: false,
          notes: item.notes,
        });
      });
    }

    res.json({
      examName,
      examDate,
      remainingDays,
      dailyHours: targetHours,
      studyStyle: studyStyle || 'Balanced',
      subjects,
      tasks: fullTasks,
      createdAt: new Date().toISOString(),
      aiSummary: String(parsed?.strategySummary || 'Custom AI study plan tailored to your weak chapters and daily schedule.'),
      customGoal: typeof customGoal === 'string' ? customGoal.trim() : undefined,
    });
  } catch (error) {
    console.error('Error generating AI roadmap:', error);
    const parsed = extractAIError(error);
    res.status(parsed.status).json({ error: parsed.message });
  }
});

// AI Practice Quiz Generator from Uploaded PDF Study Materials
app.post('/api/ai/pdf-quiz', async (req, res) => {
  try {
    const { studentId: rawStudentId, materialId } = req.body || {};
    if (!materialId || typeof materialId !== 'string') {
      res.status(400).json({ error: 'Study material ID is required.' });
      return;
    }

    const safeId = materialId.replace(/[^A-Za-z0-9_-]/g, '');
    const materials = readMaterialsManifest();
    const material = materials.find((m) => m.id === safeId);
    if (!material) {
      res.status(404).json({ error: 'Study material not found.' });
      return;
    }

    const client = getAIClient();
    if (!client) {
      if (req.headers['x-examflow-local-proxy'] === '1') {
        res.status(503).json({ error: 'AI quiz generator is not configured on this server.' });
        return;
      }
      const localFilePath = path.join(UPLOADS_DIR, `${safeId}.pdf`);
      if (!fs.existsSync(localFilePath)) {
        res.status(404).json({ error: 'PDF file not found on server.' });
        return;
      }
      const fileBase64 = fs.readFileSync(localFilePath).toString('base64');
      let remoteId: string | null = null;
      try {
        const upRes = await fetch(`${LIVE_AI_RELAY_BASE}/api/materials`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: material.title,
            subject: material.subject,
            chapter: material.chapter,
            description: material.description,
            fileName: material.fileName,
            fileBase64,
          }),
        });
        const upJson = (await upRes.json()) as { id?: string; error?: string };
        if (!upRes.ok || !upJson.id) {
          res.status(upRes.status || 502).json({ error: upJson.error || 'Failed to sync PDF for AI quiz.' });
          return;
        }
        remoteId = upJson.id;
        await relayJsonToLiveAI(req, res, 'POST', '/api/ai/pdf-quiz', {
          studentId: rawStudentId,
          materialId: remoteId,
        });
      } finally {
        if (remoteId) {
          fetch(`${LIVE_AI_RELAY_BASE}/api/materials/${remoteId}`, { method: 'DELETE' }).catch(() => {});
        }
      }
      return;
    }

    const publicBase = getPublicHttpsBaseUrl(req);
    if (!publicBase) {
      res.status(400).json({
        error: 'Reading uploaded PDF files requires the live HTTPS URL. Please open the deployed app link to generate PDF quizzes.',
      });
      return;
    }

    const pdfUrl = `${publicBase}/api/materials/${safeId}/file`;
    const studentId = sanitizeId(rawStudentId, 'student-default');
    const threadId = makeThreadId(`pdfquiz-${safeId}`);

    const reply = await client.user(studentId).ai.send({
      threadId,
      message: `Read the attached study material PDF ("${material.title}", Subject: ${material.subject}, Chapter: ${material.chapter}) and create a 5-question multiple-choice practice quiz directly testing its key concepts, formulas, or facts.`,
      prompt: `You are an expert exam question writer. Create exactly 5 high-quality multiple-choice questions based on the attached PDF document. Each question must have 4 options, a 0-based correctAnswer index (0, 1, 2, or 3), and a clear 1-2 sentence explanation.`,
      service: 'openai',
      model: 'gtwy:chat:fast',
      attachments: [{ url: pdfUrl, type: 'pdf' }],
      responseType: 'json_schema',
      jsonSchema: {
        name: 'pdf_practice_quiz',
        strict: true,
        schema: {
          type: 'object',
          additionalProperties: false,
          required: ['quizTitle', 'topicSummary', 'questions'],
          properties: {
            quizTitle: { type: 'string', description: 'Title for the practice quiz' },
            topicSummary: { type: 'string', description: 'One-sentence summary of topics covered in the PDF' },
            questions: {
              type: 'array',
              description: '5 multiple-choice questions',
              items: {
                type: 'object',
                additionalProperties: false,
                required: ['question', 'options', 'correctAnswer', 'explanation'],
                properties: {
                  question: { type: 'string' },
                  options: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'Four answer choices',
                  },
                  correctAnswer: {
                    type: 'integer',
                    description: 'Zero-based index of the correct option: 0, 1, 2, or 3.',
                  },
                  explanation: { type: 'string' },
                },
              },
            },
          },
        },
      },
    });

    const parsed = typeof reply.content === 'string' ? JSON.parse(reply.content) : reply.content;
    const rawQuestions = Array.isArray(parsed?.questions) ? parsed.questions : [];
    const questions = rawQuestions.map((q: any, idx: number) => {
      const options = Array.isArray(q.options) && q.options.length > 0 ? q.options.slice(0, 4).map(String) : ['Option A', 'Option B', 'Option C', 'Option D'];
      const correctIdx = Math.max(0, Math.min(options.length - 1, Number(q.correctAnswer) || 0));
      return {
        id: `pdfq-${safeId}-${idx + 1}`,
        question: String(q.question || ''),
        options,
        correctAnswer: correctIdx,
        explanation: String(q.explanation || ''),
      };
    });

    res.json({
      quizTitle: String(parsed?.quizTitle || `${material.title} — Practice Quiz`),
      topicSummary: String(parsed?.topicSummary || `${material.subject} · ${material.chapter}`),
      questions,
    });
  } catch (error) {
    console.error('Error generating PDF quiz:', error);
    const parsed = extractAIError(error);
    res.status(parsed.status).json({ error: parsed.message });
  }
});

// AI Performance Coach Feedback after Mock Exam completion
app.post('/api/ai/mock-feedback', async (req, res) => {
  try {
    const client = getAIClient();
    if (!client) {
      await relayJsonToLiveAI(req, res, 'POST', '/api/ai/mock-feedback', req.body);
      return;
    }

    const { studentId: rawStudentId, examTitle, subject, score, totalQuestions, percentage, passed, questionResults } = req.body || {};
    if (!examTitle || !Array.isArray(questionResults)) {
      res.status(400).json({ error: 'Mock exam title and question results are required.' });
      return;
    }

    const studentId = sanitizeId(rawStudentId, 'student-default');
    const threadId = makeThreadId('mockfb');

    const reply = await client.user(studentId).ai.send({
      threadId,
      message: JSON.stringify({
        examTitle,
        subject,
        score,
        totalQuestions,
        percentage,
        passed,
        questionResults: questionResults.slice(0, 20),
      }),
      prompt: 'You are a supportive, sharp exam performance coach. Analyze the student mock exam score and which specific questions were answered right or wrong, then produce actionable, specific strengths, weak conceptual areas, a concrete 3-step next study action plan, and one focused study tip.',
      service: 'openai',
      model: 'gtwy:chat:fast',
      responseType: 'json_schema',
      jsonSchema: {
        name: 'mock_exam_feedback',
        strict: true,
        schema: {
          type: 'object',
          additionalProperties: false,
          required: ['headline', 'readinessLevel', 'strengths', 'weakAreas', 'actionPlan', 'studyTip'],
          properties: {
            headline: { type: 'string', description: 'Encouraging 1-sentence performance summary' },
            readinessLevel: { type: 'string', description: 'Short readiness badge e.g. Exam Ready, Developing, Needs Focus' },
            strengths: {
              type: 'array',
              items: { type: 'string' },
              description: '2 to 3 specific topics or question areas mastered',
            },
            weakAreas: {
              type: 'array',
              items: { type: 'string' },
              description: '2 to 3 specific topics missed or needing revision',
            },
            actionPlan: {
              type: 'array',
              items: { type: 'string' },
              description: '3 concrete study steps to improve the score next time',
            },
            studyTip: { type: 'string', description: 'One high-impact exam technique or revision tip' },
          },
        },
      },
    });

    const parsed = typeof reply.content === 'string' ? JSON.parse(reply.content) : reply.content;
    res.json(parsed);
  } catch (error) {
    console.error('Error generating mock exam feedback:', error);
    const parsed = extractAIError(error);
    res.status(parsed.status).json({ error: parsed.message });
  }
});

function buildDifficultyCurve(scalingMode: string, count: number): Array<'Easy' | 'Medium' | 'Hard' | 'Expert'> {
  const curve: Array<'Easy' | 'Medium' | 'Hard' | 'Expert'> = [];
  for (let i = 0; i < count; i++) {
    const ratio = count <= 1 ? 0.5 : i / (count - 1);
    if (scalingMode === 'foundation_first') {
      curve.push(ratio < 0.55 ? 'Easy' : 'Medium');
    } else if (scalingMode === 'exam_sprint') {
      if (ratio < 0.3) curve.push('Medium');
      else if (ratio < 0.75) curve.push('Hard');
      else curve.push('Expert');
    } else {
      // adaptive_ramp: Easy -> Medium -> Hard
      if (ratio < 0.32) curve.push('Easy');
      else if (ratio < 0.72) curve.push('Medium');
      else curve.push('Hard');
    }
  }
  return curve;
}

function normalizeCustomMockExam(
  raw: any,
  opts: {
    examName: string;
    subjectFocus: string;
    topicsList: string[];
    scalingMode: 'adaptive_ramp' | 'foundation_first' | 'exam_sprint';
    curve: Array<'Easy' | 'Medium' | 'Hard' | 'Expert'>;
  }
) {
  const rawQuestions = Array.isArray(raw?.questions) ? raw.questions : [];
  const validTiers = new Set(['Easy', 'Medium', 'Hard', 'Expert']);
  const examId = `mock-ai-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  const normalizedQuestions = rawQuestions.map((q: any, idx: number) => {
    const options =
      Array.isArray(q?.options) && q.options.length >= 2
        ? q.options.slice(0, 4).map((o: any) => String(o))
        : ['Option A', 'Option B', 'Option C', 'Option D'];
    while (options.length < 4) options.push(`Option ${String.fromCharCode(65 + options.length)}`);
    const correctAnswer = Math.max(0, Math.min(options.length - 1, Number(q?.correctAnswer) || 0));
    const expectedTier = opts.curve[Math.min(idx, opts.curve.length - 1)] || 'Medium';
    const tier = validTiers.has(q?.difficultyTier) ? q.difficultyTier : expectedTier;
    const topicTag =
      typeof q?.topicTag === 'string' && q.topicTag.trim()
        ? q.topicTag.trim()
        : opts.topicsList[idx % Math.max(1, opts.topicsList.length)] || opts.subjectFocus;

    return {
      id: `${examId}-q-${idx + 1}`,
      question: String(q?.question || `Question ${idx + 1}`),
      options,
      correctAnswer,
      explanation: String(q?.explanation || 'Review the underlying concept and formula carefully.'),
      topicTag,
      difficultyTier: tier,
    };
  });

  const overallDifficulty: 'Easy' | 'Medium' | 'Hard' | 'Expert' =
    opts.scalingMode === 'foundation_first'
      ? 'Medium'
      : opts.scalingMode === 'exam_sprint'
      ? 'Hard'
      : 'Medium';

  const scalingLabel =
    opts.scalingMode === 'foundation_first'
      ? 'Foundation Builder (Easy → Medium)'
      : opts.scalingMode === 'exam_sprint'
      ? 'Exam Sprint (Medium → Hard → Expert)'
      : 'Adaptive Ramp (Easy → Medium → Hard)';

  return {
    id: examId,
    title:
      typeof raw?.title === 'string' && raw.title.trim()
        ? raw.title.trim()
        : `${opts.subjectFocus} Weak-Topic Adaptive Mock`,
    subject: String(raw?.subject || opts.subjectFocus),
    durationMinutes: Math.max(8, normalizedQuestions.length * 2),
    totalQuestions: normalizedQuestions.length,
    passingScorePercent: 70,
    difficulty: overallDifficulty,
    isCustomAI: true,
    scalingMode: opts.scalingMode,
    scalingSummary:
      typeof raw?.scalingSummary === 'string' && raw.scalingSummary.trim()
        ? raw.scalingSummary.trim()
        : `${scalingLabel} targeting ${opts.topicsList.slice(0, 3).join(', ')}.`,
    targetedTopics: opts.topicsList,
    questions: normalizedQuestions,
  };
}

// Custom AI Mock Test Generator with Difficulty Scaling for Weak Topics
app.post('/api/ai/custom-mock', async (req, res) => {
  try {
    const {
      studentId: rawStudentId,
      examName,
      subjectFocus,
      weakTopics,
      scalingMode: rawScalingMode,
      questionCount: rawQuestionCount,
    } = req.body || {};

    const cleanTopics = Array.isArray(weakTopics)
      ? weakTopics
          .map((t: any) =>
            typeof t === 'string'
              ? { subject: String(subjectFocus || 'General'), topic: t.trim(), confidence: 'Weak', weightage: 10 }
              : {
                  subject: String(t?.subject || subjectFocus || 'General').trim(),
                  topic: String(t?.topic || '').trim(),
                  confidence: String(t?.confidence || 'Weak'),
                  weightage: Number(t?.weightage) || 10,
                }
          )
          .filter((t) => t.topic.length > 0)
      : [];

    const fallbackSubject =
      typeof subjectFocus === 'string' && subjectFocus.trim()
        ? subjectFocus.trim()
        : cleanTopics[0]?.subject || 'Mixed Weak Topics';

    if (cleanTopics.length === 0 && !fallbackSubject) {
      res.status(400).json({ error: 'Please select or enter at least one weak topic to build a custom mock test.' });
      return;
    }

    const effectiveTopics =
      cleanTopics.length > 0
        ? cleanTopics
        : [{ subject: fallbackSubject, topic: `${fallbackSubject} Core Concepts`, confidence: 'Weak', weightage: 10 }];

    const scalingMode: 'adaptive_ramp' | 'foundation_first' | 'exam_sprint' =
      rawScalingMode === 'foundation_first' || rawScalingMode === 'exam_sprint'
        ? rawScalingMode
        : 'adaptive_ramp';

    const questionCount = Math.max(5, Math.min(12, Number(rawQuestionCount) || 6));
    const curve = buildDifficultyCurve(scalingMode, questionCount);
    const topicsList = effectiveTopics.map((t) => t.topic);
    const examLabel = typeof examName === 'string' && examName.trim() ? examName.trim() : 'Competitive Exam';
    const studentId = sanitizeId(rawStudentId, 'student-default');

    const client = getAIClient();
    if (!client) {
      if (req.headers['x-examflow-local-proxy'] === '1') {
        res.status(503).json({ error: 'Custom AI mock generator is not configured on this server.' });
        return;
      }

      // First try the dedicated endpoint on the live Embarko deployment
      try {
        const directRes = await fetch(`${LIVE_AI_RELAY_BASE}/api/ai/custom-mock`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-examflow-local-proxy': '1',
          },
          body: JSON.stringify(req.body || {}),
        });

        const contentType = directRes.headers.get('content-type') || '';
        if (directRes.status !== 404 && contentType.includes('application/json')) {
          const text = await directRes.text();
          let parsed: unknown;
          try {
            parsed = JSON.parse(text);
          } catch {
            parsed = { error: text || 'Upstream AI service returned an unexpected response.' };
          }
          res.status(directRes.status).json(parsed);
          return;
        }
      } catch {
        // Fall through to chat-relay structured generation below
      }

      // If /api/ai/custom-mock is not yet deployed on the live relay, use the live /api/ai/chat endpoint cleanly
      const difficultyScheduleText = curve
        .map((tier, i) => `Q${i + 1}: ${tier} (Topic: ${effectiveTopics[i % effectiveTopics.length].topic})`)
        .join(', ');

      const chatPromptMessage = [
        `Respond ONLY with valid raw JSON matching this exact shape (no markdown code fences, no extra prose):`,
        `{"title":"string","subject":"string","scalingSummary":"string","questions":[{"question":"string","topicTag":"string","difficultyTier":"Easy|Medium|Hard|Expert","options":["A","B","C","D"],"correctAnswer":0,"explanation":"string"}]}`,
        ``,
        `Exam: ${examLabel}. Primary Subject: ${fallbackSubject}.`,
        `Weak topics to target: ${effectiveTopics.map((t) => `${t.topic} (${t.subject}, confidence: ${t.confidence})`).join('; ')}.`,
        `Generate EXACTLY ${questionCount} multiple-choice questions following this exact progressive difficulty ramp across the weak topics: ${difficultyScheduleText}.`,
        `Rules: use readable Unicode math symbols (×, ÷, √, π, Δ, ², ³, ½, ≤, ≥, ≈) instead of raw LaTeX delimiters; provide 4 distinct options; correctAnswer is 0, 1, 2, or 3; include a crisp 1-2 sentence explanation explaining why the answer is right and the common pitfall.`,
      ].join('\n');

      const chatRes = await fetch(`${LIVE_AI_RELAY_BASE}/api/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-examflow-local-proxy': '1',
        },
        body: JSON.stringify({
          studentId,
          threadId: makeThreadId('custommock'),
          subjectContext: fallbackSubject,
          message: chatPromptMessage,
        }),
      });

      const chatData = (await chatRes.json()) as { reply?: string; error?: string };
      if (!chatRes.ok || !chatData.reply) {
        res.status(chatRes.status || 502).json({ error: chatData.error || 'Failed to generate custom mock test.' });
        return;
      }

      const rawText = String(chatData.reply).trim();
      const firstBrace = rawText.indexOf('{');
      const lastBrace = rawText.lastIndexOf('}');
      if (firstBrace === -1 || lastBrace <= firstBrace) {
        res.status(502).json({ error: 'AI returned an unreadable test format. Please try again.' });
        return;
      }

      const parsedJson = JSON.parse(rawText.slice(firstBrace, lastBrace + 1));
      const normalized = normalizeCustomMockExam(parsedJson, {
        examName: examLabel,
        subjectFocus: fallbackSubject,
        topicsList,
        scalingMode,
        curve,
      });

      if (normalized.questions.length === 0) {
        res.status(502).json({ error: 'No questions were generated. Please try again.' });
        return;
      }

      res.json(normalized);
      return;
    }

    const threadId = makeThreadId('custommock');
    const scheduleSummary = curve
      .map((tier, idx) => `Question ${idx + 1}: tier=${tier}, targetTopic="${effectiveTopics[idx % effectiveTopics.length].topic}" (${effectiveTopics[idx % effectiveTopics.length].subject})`)
      .join('\n');

    const reply = await client.user(studentId).ai.send({
      threadId,
      message: `Create a ${questionCount}-question targeted mock test for ${examLabel} focusing on weak topics:\n${effectiveTopics
        .map((t) => `- ${t.topic} (${t.subject}, confidence: ${t.confidence}, weightage: ${t.weightage}%)`)
        .join('\n')}\n\nRequired progression by question:\n${scheduleSummary}`,
      prompt: `You are an expert ${examLabel} assessment designer specializing in remediation for weak topics. Build a high-signal ${questionCount}-question multiple-choice mock test that strictly follows the requested difficulty ramp (Easy questions test core concepts/definitions, Medium test standard formula application, Hard test multi-step or conceptual traps, Expert test exam-grade synthesis). Use clean Unicode math symbols (×, ÷, √, π, Δ, ², ³, ½, ≤, ≥, ≈) instead of raw LaTeX delimiters. Each question must have 4 options, a 0-based correctAnswer (0-3), matching topicTag, matching difficultyTier, and a concise 1-2 sentence explanation.`,
      service: 'openai',
      model: 'gtwy:chat:fast',
      responseType: 'json_schema',
      jsonSchema: {
        name: 'custom_weak_topic_mock',
        strict: true,
        schema: {
          type: 'object',
          additionalProperties: false,
          required: ['title', 'subject', 'scalingSummary', 'questions'],
          properties: {
            title: { type: 'string', description: 'Concise descriptive title for this custom mock test' },
            subject: { type: 'string', description: 'Primary subject or Mixed Weak Topics' },
            scalingSummary: { type: 'string', description: '1-2 sentence explanation of how difficulty scales across the targeted weak topics' },
            questions: {
              type: 'array',
              items: {
                type: 'object',
                additionalProperties: false,
                required: ['question', 'topicTag', 'difficultyTier', 'options', 'correctAnswer', 'explanation'],
                properties: {
                  question: { type: 'string' },
                  topicTag: { type: 'string', description: 'Exact weak topic targeted by this question' },
                  difficultyTier: {
                    type: 'string',
                    enum: ['Easy', 'Medium', 'Hard', 'Expert'],
                  },
                  options: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'Four distinct answer choices',
                  },
                  correctAnswer: {
                    type: 'integer',
                    description: 'Zero-based index of the correct option: 0, 1, 2, or 3.',
                  },
                  explanation: { type: 'string' },
                },
              },
            },
          },
        },
      },
    });

    const parsed = typeof reply.content === 'string' ? JSON.parse(reply.content) : reply.content;
    const normalized = normalizeCustomMockExam(parsed, {
      examName: examLabel,
      subjectFocus: fallbackSubject,
      topicsList,
      scalingMode,
      curve,
    });

    res.json(normalized);
  } catch (error) {
    console.error('Error generating custom AI mock test:', error);
    const parsed = extractAIError(error);
    res.status(parsed.status).json({ error: parsed.message });
  }
});

// Study Materials (PDF Library) API Routes
app.get('/api/materials', (_req, res) => {
  try {
    const materials = readMaterialsManifest();
    res.json(materials);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load study materials' });
  }
});

app.post('/api/materials', (req, res) => {
  try {
    const { title, subject, chapter, description, fileName, fileBase64 } = req.body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      res.status(400).json({ error: 'Title is required.' });
      return;
    }
    if (!fileName || typeof fileName !== 'string' || !fileBase64 || typeof fileBase64 !== 'string') {
      res.status(400).json({ error: 'A valid PDF file is required.' });
      return;
    }

    const cleanBase64 = fileBase64.includes(',') ? fileBase64.split(',')[1] : fileBase64;
    const buffer = Buffer.from(cleanBase64, 'base64');

    if (buffer.length === 0) {
      res.status(400).json({ error: 'Uploaded file is empty.' });
      return;
    }

    // Verify PDF signature or .pdf extension
    const isPdfHeader = buffer.subarray(0, 4).toString('ascii') === '%PDF';
    const isPdfExt = fileName.toLowerCase().endsWith('.pdf');
    if (!isPdfHeader && !isPdfExt) {
      res.status(400).json({ error: 'Only PDF files (.pdf) are supported.' });
      return;
    }

    const id = `mat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const safeFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath = path.join(UPLOADS_DIR, `${id}.pdf`);
    fs.writeFileSync(filePath, buffer);

    const newMaterial: StoredMaterial = {
      id,
      title: title.trim(),
      subject: (subject && typeof subject === 'string' && subject.trim()) || 'General',
      chapter: (chapter && typeof chapter === 'string' && chapter.trim()) || 'Full Syllabus',
      description: (description && typeof description === 'string' && description.trim()) || '',
      fileName: safeFileName.toLowerCase().endsWith('.pdf') ? safeFileName : `${safeFileName}.pdf`,
      fileSizeBytes: buffer.length,
      uploadedAt: new Date().toISOString(),
    };

    const existing = readMaterialsManifest();
    const updated = [newMaterial, ...existing];
    writeMaterialsManifest(updated);

    res.status(201).json(newMaterial);
  } catch (error: any) {
    console.error('Error uploading study material:', error);
    res.status(500).json({ error: error.message || 'Failed to upload PDF material' });
  }
});

app.get('/api/materials/:id/file', (req, res) => {
  try {
    const { id } = req.params;
    const safeId = id.replace(/[^a-zA-Z0-9_-]/g, '');
    const materials = readMaterialsManifest();
    const material = materials.find((m) => m.id === safeId);

    if (!material) {
      res.status(404).json({ error: 'Study material not found.' });
      return;
    }

    const filePath = path.resolve(UPLOADS_DIR, `${safeId}.pdf`);
    if (!filePath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(filePath)) {
      res.status(404).json({ error: 'PDF file not found on server.' });
      return;
    }

    const isDownload = req.query.download === '1' || req.query.download === 'true';
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `${isDownload ? 'attachment' : 'inline'}; filename="${material.fileName}"`
    );
    fs.createReadStream(filePath).pipe(res);
  } catch (error: any) {
    console.error('Error serving PDF file:', error);
    res.status(500).json({ error: error.message || 'Failed to retrieve PDF file' });
  }
});

app.delete('/api/materials/:id', (req, res) => {
  try {
    const { id } = req.params;
    const safeId = id.replace(/[^a-zA-Z0-9_-]/g, '');
    const materials = readMaterialsManifest();
    const exists = materials.some((m) => m.id === safeId);

    if (!exists) {
      res.status(404).json({ error: 'Study material not found.' });
      return;
    }

    const filePath = path.resolve(UPLOADS_DIR, `${safeId}.pdf`);
    if (!filePath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid path' });
      return;
    }
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    const updated = materials.filter((m) => m.id !== safeId);
    writeMaterialsManifest(updated);
    res.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting study material:', error);
    res.status(500).json({ error: error.message || 'Failed to delete study material' });
  }
});

// Student Study & Discussion Hub API Routes
function readDiscussions(): any[] {
  try {
    const raw = fs.readFileSync(DISCUSSIONS_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeDiscussions(items: any[]): void {
  fs.writeFileSync(DISCUSSIONS_PATH, JSON.stringify(items, null, 2));
}

app.get('/api/discussions', (_req, res) => {
  try {
    const list = readDiscussions();
    res.json(list);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load discussions' });
  }
});

app.post('/api/discussions', (req, res) => {
  try {
    const { title, subject, chapter, author, question, tags } = req.body || {};
    if (!title || !question) {
      res.status(400).json({ error: 'Title and question are required to start a discussion.' });
      return;
    }

    const newThread = {
      id: `disc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      title: String(title).trim(),
      subject: String(subject || 'General').trim(),
      chapter: String(chapter || 'General Concepts').trim(),
      author: String(author || 'Student Aspirant').trim(),
      question: String(question).trim(),
      tags: Array.isArray(tags) ? tags.map(String).filter((t: string) => t.trim().length > 0) : [],
      upvotes: 1,
      createdAt: new Date().toISOString(),
      replies: [],
    };

    const current = readDiscussions();
    const updated = [newThread, ...current];
    writeDiscussions(updated);
    res.status(201).json(newThread);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to create discussion thread' });
  }
});

app.post('/api/discussions/:id/upvote', (req, res) => {
  try {
    const { id } = req.params;
    const current = readDiscussions();
    const item = current.find((d) => d.id === id);
    if (!item) {
      res.status(404).json({ error: 'Discussion not found' });
      return;
    }
    item.upvotes = (item.upvotes || 0) + 1;
    writeDiscussions(current);
    res.json({ success: true, upvotes: item.upvotes });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to upvote discussion' });
  }
});

app.post('/api/discussions/:id/reply', (req, res) => {
  try {
    const { id } = req.params;
    const { author, content, role } = req.body || {};
    if (!content || !String(content).trim()) {
      res.status(400).json({ error: 'Reply content cannot be empty.' });
      return;
    }

    const current = readDiscussions();
    const thread = current.find((d) => d.id === id);
    if (!thread) {
      res.status(404).json({ error: 'Discussion not found' });
      return;
    }

    const newReply = {
      id: `rep-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      author: String(author || 'Peer Student').trim(),
      role: role === 'ai_tutor' ? 'ai_tutor' : role === 'mentor' ? 'mentor' : 'student',
      content: String(content).trim(),
      createdAt: new Date().toISOString(),
      upvotes: 0,
    };

    if (!Array.isArray(thread.replies)) thread.replies = [];
    thread.replies.push(newReply);
    writeDiscussions(current);
    res.status(201).json(newReply);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to post reply' });
  }
});

// Generate 1-Click AI Master Solution for a Discussion Doubt
app.post('/api/discussions/:id/ai-solution', async (req, res) => {
  try {
    const { id } = req.params;
    const current = readDiscussions();
    const thread = current.find((d) => d.id === id);
    if (!thread) {
      res.status(404).json({ error: 'Discussion not found' });
      return;
    }

    const promptMessage = `Solve this academic doubt posted in the JEE Student Study Room:\n\nSubject: ${thread.subject}\nChapter: ${thread.chapter}\nQuestion: ${thread.question}\n\nProvide an authoritative, crystal-clear explanation with step-by-step logic, key formulas using clean Unicode math symbols (×, ÷, √, π, Δ, ², ³, ½, ≤, ≥, ≈), common pitfalls to avoid in JEE, and a direct final conclusion. Keep it concise, friendly, and structured.`;

    let replyText = '';
    const client = getAIClient();
    if (!client) {
      // Relay through live chat service
      const chatRes = await fetch(`${LIVE_AI_RELAY_BASE}/api/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-examflow-local-proxy': '1',
        },
        body: JSON.stringify({
          studentId: 'discussion-tutor',
          threadId: makeThreadId(`discsol-${id}`),
          subjectContext: thread.subject,
          message: promptMessage,
        }),
      });
      const data = (await chatRes.json()) as { reply?: string; error?: string };
      if (!chatRes.ok || !data.reply) {
        throw new Error(data.error || 'Failed to generate AI solution.');
      }
      replyText = data.reply;
    } else {
      const sendRes = await client.user('discussion-tutor').ai.send({
        threadId: makeThreadId(`discsol-${id}`),
        message: promptMessage,
        prompt: `You are ExamFlow's Chief Academic Mentor for ${thread.subject}. Give an authoritative, clear, and step-by-step explanation for the student's doubt. Use readable Unicode symbols instead of raw LaTeX delimiters.`,
        service: 'openai',
        model: 'gtwy:chat:fast',
        responseType: 'text',
      });
      replyText = typeof sendRes.content === 'string' ? sendRes.content : JSON.stringify(sendRes.content);
    }

    const aiReply = {
      id: `rep-ai-${Date.now().toString(36)}`,
      author: 'ExamFlow AI Master Tutor',
      role: 'ai_tutor',
      content: replyText,
      createdAt: new Date().toISOString(),
      upvotes: 5,
    };

    if (!Array.isArray(thread.replies)) thread.replies = [];
    thread.replies.push(aiReply);
    writeDiscussions(current);

    res.status(201).json(aiReply);
  } catch (error: any) {
    console.error('Error in AI discussion solution:', error);
    res.status(500).json({ error: error.message || 'Failed to generate AI answer' });
  }
});

function readQueries(): any[] {
  try {
    if (!fs.existsSync(QUERIES_PATH)) {
      fs.writeFileSync(QUERIES_PATH, JSON.stringify([], null, 2));
      return [];
    }
    const raw = fs.readFileSync(QUERIES_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function writeQueries(queries: any[]): void {
  try {
    fs.writeFileSync(QUERIES_PATH, JSON.stringify(queries, null, 2));
  } catch (err) {
    console.error('Failed to write queries.json:', err);
  }
}

app.get('/api/queries', (_req, res) => {
  const list = readQueries();
  res.json(list);
});

app.post('/api/queries', (req, res) => {
  const { name, email, category, subject, priority, title, description } = req.body;
  if (
    !name ||
    typeof name !== 'string' ||
    !title ||
    typeof title !== 'string' ||
    !description ||
    typeof description !== 'string'
  ) {
    res.status(400).json({ error: 'Valid name, title, and description strings are required.' });
    return;
  }

  const validCategories = [
    'Academic Doubt',
    'Mock Test Feedback',
    'Roadmap & Schedule',
    'Syllabus Question',
    'Technical / Suggestion',
  ];
  const validPriorities = ['Normal', 'High', 'Exam-Eve Urgent'];

  const safeCategory = validCategories.includes(category) ? category : 'Academic Doubt';
  const safePriority = validPriorities.includes(priority) ? priority : 'Normal';
  const safeSubject = typeof subject === 'string' ? subject.trim().slice(0, 60) : 'General';

  const ticketId = `JEE-QRY-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const newQuery = {
    id: ticketId,
    name: name.trim().slice(0, 100),
    email: typeof email === 'string' ? email.trim().slice(0, 150) : '',
    category: safeCategory,
    subject: safeSubject,
    priority: safePriority,
    title: title.trim().slice(0, 200),
    description: description.trim().slice(0, 3000),
    status: 'Under Review',
    createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
  };
  const list = readQueries();
  list.unshift(newQuery);
  writeQueries(list.slice(0, 200));
  res.status(201).json(newQuery);
});

// Vite middleware setup for development
async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.use((_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
