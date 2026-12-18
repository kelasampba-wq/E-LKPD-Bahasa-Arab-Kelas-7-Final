import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { EVAL_SPECS } from './src/data/evalData.ts';
import { EVAL_OBJECTIVE_KEYS } from './server/evalKeys.ts';
import type {
  AccumulatedEvaluationSummary,
  ClassRoom,
  DarsId,
  DarsProgress,
  EvaluationDraftPayload,
  EvaluationSubmissionRecord,
  KalamEvalResponseItem,
  KalamRubricDetail,
  KitabahEvalResponseItem,
  KitabahRubricDetail,
  LevelId,
  ObjectiveItemResult,
} from './src/types/elkpd.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const STORE_PATH = path.join('/tmp', 'elkpd-arabic-store.json');
const GOOGLE_APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbwWV9vdFi_hQH0LlkpdnSmN6qM7X3HP_vDfVGhpw76uKbudgsZBiB26p08a3O0SUoI8Hg/exec';

// Ephemeral fallback signing key per runtime if SESSION_SECRET is unset
const SIGNING_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface TeacherCredentialRecord {
  username: string;
  passwordHash: string;
  salt: string;
  usingDefaultPassword: boolean;
  updatedAt: string;
}

interface StoreSchema {
  teacherConfig: {
    defaultLevel: LevelId;
    studentLevels: Record<string, LevelId>;
  };
  teacherAuth: TeacherCredentialRecord;
  students: Record<string, unknown>;
  evaluationDrafts: Record<string, EvaluationDraftPayload>; // key: `${studentId}::${darsId}`
  evaluations: Record<string, EvaluationSubmissionRecord>; // key: submissionId
}

function hashPassword(password: string, saltHex?: string): { hash: string; salt: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash: derived, salt };
}

function verifyPassword(password: string, storedHash: string, salt: string): boolean {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(storedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function signToken(payload: Record<string, unknown>): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', SIGNING_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token: string): Record<string, unknown> | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SIGNING_SECRET).update(body).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf-8')) as Record<string, unknown>;
    if (typeof parsed.exp === 'number' && Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function createInitialTeacherAuth(): TeacherCredentialRecord {
  const initialPass = process.env.TEACHER_INITIAL_PASSWORD || '123';
  const { hash, salt } = hashPassword(initialPass);
  return {
    username: 'guru',
    passwordHash: hash,
    salt,
    usingDefaultPassword: initialPass === '123',
    updatedAt: new Date().toISOString(),
  };
}

function readStore(): StoreSchema {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<StoreSchema>;
      return {
        teacherConfig: parsed.teacherConfig || { defaultLevel: 'MIDDLE', studentLevels: {} },
        teacherAuth: parsed.teacherAuth || createInitialTeacherAuth(),
        students: parsed.students || {},
        evaluationDrafts: parsed.evaluationDrafts || {},
        evaluations: parsed.evaluations || {},
      };
    }
  } catch (err) {
    console.error('Failed reading store:', err);
  }
  const fresh: StoreSchema = {
    teacherConfig: {
      defaultLevel: 'MIDDLE',
      studentLevels: {},
    },
    teacherAuth: createInitialTeacherAuth(),
    students: {},
    evaluationDrafts: {},
    evaluations: {},
  };
  writeStore(fresh);
  return fresh;
}

function writeStore(data: StoreSchema): void {
  try {
    fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed writing store:', err);
  }
}

function round2(n: number): number {
  const clamped = Math.max(0, Math.min(100, n));
  return Math.round(clamped * 100) / 100;
}

function darsLabelIndonesian(darsId: DarsId): string {
  if (darsId === 'dars1') return 'DARS 1';
  if (darsId === 'dars2') return 'DARS 2';
  return 'DARS 3';
}

const getAiClient = () => {
  if (!process.env.GEMINI_API_KEY) return null;
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
};

const getAudioAiClient = () => {
  if (!process.env.GEMINI_API_KEY) return null;
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    apiVersion: 'v1beta',
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
};

const ttsCache = new Map<string, string>();

// Auth middlewares
interface AuthedRequest extends Request {
  authPayload?: Record<string, unknown>;
}

function requireTeacherAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const payload = token ? verifyToken(token) : null;
  if (!payload || payload.role !== 'guru') {
    res.status(401).json({ error: 'Akses ditolak. Silakan login sebagai guru.' });
    return;
  }
  req.authPayload = payload;
  next();
}

function requireStudentAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const payload = token ? verifyToken(token) : null;
  if (!payload || payload.role !== 'student' || typeof payload.studentId !== 'string') {
    res.status(401).json({ error: 'Sesi siswa tidak valid. Silakan masuk kembali.' });
    return;
  }
  req.authPayload = payload;
  next();
}

function computeLevelAccumulatedEvaluation(
  evaluationsMap: Record<string, EvaluationSubmissionRecord>,
  studentId: string,
  level: LevelId,
  fallbackMeta?: { studentName: string; studentClass: ClassRoom; attendanceNumber: string }
): {
  summary: AccumulatedEvaluationSummary | null;
  latestByDars: Partial<Record<DarsId, EvaluationSubmissionRecord>>;
} {
  const matching = Object.values(evaluationsMap)
    .filter((ev) => ev.studentId === studentId && ev.level === level)
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());

  const latestByDars: Partial<Record<DarsId, EvaluationSubmissionRecord>> = {};
  for (const ev of matching) {
    if (!latestByDars[ev.darsId]) {
      latestByDars[ev.darsId] = ev;
    }
  }

  const completedDarsIds = (['dars1', 'dars2', 'dars3'] as DarsId[]).filter((d) =>
    Boolean(latestByDars[d])
  );
  if (completedDarsIds.length === 0) {
    return { summary: null, latestByDars };
  }

  const ref = matching[0];
  const allCompleted = completedDarsIds.length === 3;

  if (!allCompleted) {
    return {
      latestByDars,
      summary: {
        studentId,
        studentName: ref?.studentName || fallbackMeta?.studentName || studentId,
        studentClass: ref?.studentClass || fallbackMeta?.studentClass || 'VII A',
        attendanceNumber: ref?.attendanceNumber || fallbackMeta?.attendanceNumber || '-',
        level,
        completedDarsCount: completedDarsIds.length,
        completedDarsIds,
        allCompleted: false,
        istimaAccum: null,
        kalamAccum: null,
        qiraahAccum: null,
        kitabahAccum: null,
        accumulatedFinalScore: null,
        spreadsheetSync: {
          state: 'pending_complete',
          message: `Menunggu penyelesaian seluruh 3 DARS pada level ${level} (${completedDarsIds.length}/3 DARS selesai) sebelum dicatat ke Google Spreadsheet.`,
        },
      },
    };
  }

  const ev1 = latestByDars.dars1!;
  const ev2 = latestByDars.dars2!;
  const ev3 = latestByDars.dars3!;

  const istimaAccum = round2((ev1.scores.istima + ev2.scores.istima + ev3.scores.istima) / 3);
  const kalamAccum = round2((ev1.scores.kalam + ev2.scores.kalam + ev3.scores.kalam) / 3);
  const qiraahAccum = round2((ev1.scores.qiraah + ev2.scores.qiraah + ev3.scores.qiraah) / 3);
  const kitabahAccum = round2((ev1.scores.kitabah + ev2.scores.kitabah + ev3.scores.kitabah) / 3);
  const accumulatedFinalScore = round2(
    istimaAccum * 0.25 + kalamAccum * 0.25 + qiraahAccum * 0.25 + kitabahAccum * 0.25
  );

  const darsEntries = [ev1, ev2, ev3];
  const allSaved = darsEntries.every((e) => e.spreadsheetSync.state === 'saved');
  const latestAttempt = darsEntries
    .slice()
    .sort((a, b) => new Date(b.spreadsheetSync.lastAttemptAt).getTime() - new Date(a.spreadsheetSync.lastAttemptAt).getTime())[0];

  return {
    latestByDars,
    summary: {
      studentId,
      studentName: ref.studentName,
      studentClass: ref.studentClass,
      attendanceNumber: ref.attendanceNumber,
      level,
      completedDarsCount: 3,
      completedDarsIds,
      allCompleted: true,
      istimaAccum,
      kalamAccum,
      qiraahAccum,
      kitabahAccum,
      accumulatedFinalScore,
      spreadsheetSync: {
        state: allSaved ? 'saved' : 'failed',
        httpStatus: latestAttempt?.spreadsheetSync.httpStatus,
        message: allSaved
          ? latestAttempt?.spreadsheetSync.message || 'Tersimpan di Google Spreadsheet.'
          : latestAttempt?.spreadsheetSync.message || 'Belum tersinkron ke Google Spreadsheet.',
        lastAttemptAt: latestAttempt?.spreadsheetSync.lastAttemptAt,
      },
    },
  };
}

function buildAllAccumulatedSummaries(
  evaluationsMap: Record<string, EvaluationSubmissionRecord>,
  studentsMap: Record<string, unknown>,
  filterStudentId?: string
): AccumulatedEvaluationSummary[] {
  const pairSet = new Set<string>();
  for (const ev of Object.values(evaluationsMap)) {
    if (!filterStudentId || ev.studentId === filterStudentId) {
      pairSet.add(`${ev.studentId}::${ev.level}`);
    }
  }

  const summaries: AccumulatedEvaluationSummary[] = [];
  for (const pair of pairSet) {
    const [sid, lv] = pair.split('::') as [string, LevelId];
    const stu = (studentsMap[sid] as { student?: { nama?: string; kelas?: ClassRoom; absen?: string } } | undefined)?.student;
    const { summary } = computeLevelAccumulatedEvaluation(evaluationsMap, sid, lv, {
      studentName: stu?.nama || sid,
      studentClass: (stu?.kelas as ClassRoom) || 'VII A',
      attendanceNumber: stu?.absen || '-',
    });
    if (summary) summaries.push(summary);
  }

  return summaries.sort((a, b) => {
    if (a.studentName !== b.studentName) return a.studentName.localeCompare(b.studentName);
    return a.level.localeCompare(b.level);
  });
}

// Helper: Post 5-column accumulated level score to Google Apps Script with redirect handling & retry
async function sendToGoogleAppsScript(
  summary: AccumulatedEvaluationSummary
): Promise<{ ok: boolean; httpStatus: number; message: string }> {
  if (!summary.allCompleted || summary.accumulatedFinalScore === null) {
    return {
      ok: false,
      httpStatus: 0,
      message: `Menunggu penyelesaian seluruh 3 DARS pada level ${summary.level} (${summary.completedDarsCount}/3 DARS selesai).`,
    };
  }

  const payload = {
    action: 'upsert_rekap_evaluasi',
    completed_all_dars: true,
    nama: summary.studentName,
    kelas: summary.studentClass,
    absen: summary.attendanceNumber,
    nilai_akumulasi: summary.accumulatedFinalScore,
    keterangan: summary.level,
  };

  let lastStatus = 0;
  let lastMessage = 'Tidak dapat terhubung ke Google Apps Script.';

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      const resp = await fetch(GOOGLE_APPS_SCRIPT_URL, {
        method: 'POST',
        redirect: 'follow',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      lastStatus = resp.status;
      const rawText = await resp.text();

      if (!resp.ok) {
        lastMessage =
          resp.status === 404
            ? 'Google Apps Script mengembalikan HTTP 404 (Web App belum dipublikasikan atau URL deployment tidak ditemukan).'
            : `Google Apps Script mengembalikan status HTTP ${resp.status}.`;
        continue;
      }

      if (rawText.trim().startsWith('<!DOCTYPE') || rawText.trim().startsWith('<html')) {
        lastMessage = 'Google Apps Script mengembalikan halaman HTML, bukan respons JSON sukses.';
        continue;
      }

      try {
        const json = JSON.parse(rawText) as { ok?: boolean; status?: string; message?: string; error?: string };
        if (json.ok === false || json.status === 'error') {
          lastMessage = json.error || json.message || 'Apps Script melaporkan kegagalan penyimpanan.';
          continue;
        }
        return {
          ok: true,
          httpStatus: resp.status,
          message: json.message || 'Berhasil disimpan ke Google Spreadsheet.',
        };
      } catch {
        // Plain text 200 OK from Apps Script ContentService
        if (rawText.toLowerCase().includes('error')) {
          lastMessage = `Apps Script error: ${rawText.slice(0, 140)}`;
          continue;
        }
        return {
          ok: true,
          httpStatus: resp.status,
          message: 'Respons sukses diterima dari Google Apps Script.',
        };
      }
    } catch (err) {
      lastMessage = err instanceof Error ? err.message : 'Koneksi ke Google Apps Script gagal.';
    }
    await new Promise((r) => setTimeout(r, 400 * attempt));
  }

  return {
    ok: false,
    httpStatus: lastStatus,
    message: lastMessage,
  };
}

async function probeGoogleSpreadsheet(): Promise<{
  endpoint: string;
  connected: boolean;
  httpStatus: number;
  message: string;
  checkedAt: string;
  spreadsheetRows?: Record<string, unknown>[];
}> {
  const checkedAt = new Date().toISOString();
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const resp = await fetch(`${GOOGLE_APPS_SCRIPT_URL}?action=list`, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
    });
    clearTimeout(timeout);
    const body = await resp.text();
    const isHtmlError = body.trim().startsWith('<!DOCTYPE') || body.trim().startsWith('<html');

    if (resp.ok && !isHtmlError) {
      let spreadsheetRows: Record<string, unknown>[] | undefined;
      try {
        const parsed = JSON.parse(body) as { rows?: Record<string, unknown>[] };
        if (Array.isArray(parsed.rows)) {
          spreadsheetRows = parsed.rows;
        }
      } catch {
        // plain JSON/text response without rows
      }
      return {
        endpoint: GOOGLE_APPS_SCRIPT_URL,
        connected: true,
        httpStatus: resp.status,
        message: 'Terhubung ke Google Apps Script Web App.',
        checkedAt,
        spreadsheetRows,
      };
    }

    return {
      endpoint: GOOGLE_APPS_SCRIPT_URL,
      connected: false,
      httpStatus: resp.status,
      message:
        resp.status === 404
          ? 'Endpoint mengembalikan HTTP 404 (Web App Apps Script tidak ditemukan atau belum di-deploy dengan akses "Anyone").'
          : `Endpoint merespons HTTP ${resp.status} (bukan JSON Web App aktif).`,
      checkedAt,
    };
  } catch (err) {
    return {
      endpoint: GOOGLE_APPS_SCRIPT_URL,
      connected: false,
      httpStatus: 0,
      message: err instanceof Error ? err.message : 'Gagal menghubungi Google Apps Script.',
      checkedAt,
    };
  }
}

async function gradeKalamItemWithAI(
  ai: GoogleGenAI,
  darsLabel: string,
  level: LevelId,
  promptArabic: string,
  expectedContext: string,
  responseArabic: string,
  method: 'speech' | 'text_fallback'
): Promise<KalamRubricDetail> {
  const clean = responseArabic.trim();
  if (!clean || clean.length < 2) {
    return {
      questionId: '',
      responseArabic: clean,
      method,
      score: 0,
      answerAccuracy: 0,
      vocabAccuracy: 0,
      sentenceStructure: 0,
      pronunciation: 0,
      fluency: 0,
      feedbackIndonesian: 'Belum ada jawaban yang diucapkan atau ditulis.',
    };
  }

  const interaction = await ai.interactions.create({
    model: 'gemini-4-hydrogen',
    system_instruction: `Kamu adalah penilai resmi Maharah Kalam (berbicara) Bahasa Arab kelas VII MTs.
Tema: ${darsLabel}, Level: ${level}.
Pertanyaan/Tugas berbicara: "${promptArabic}".
Konteks yang diharapkan: ${expectedContext}.
Metode pengerjaan siswa: ${method === 'speech' ? 'Suara Mikrofon (Speech Recognition/Transkripsi)' : 'Alternatif Teks Tertulis'}.

ATURAN PENILAIAN KETAT (SKALA 0-100):
- JANGAN pernah memberi nilai tinggi hanya karena siswa mengaktifkan mikrofon atau menulis kata acak/asal-asalan.
- Jika jawaban tidak nyambung dengan pertanyaan, bukan bahasa Arab yang bermakna, atau hanya 1 kata yang tidak menjawab, beri skor sangat rendah (0-25).
- Nilai setiap kriteria secara objektif 0-100:
  a. answerAccuracy (Ketepatan jawaban terhadap pertanyaan)
  b. vocabAccuracy (Ketepatan kosakata bahasa Arab)
  c. sentenceStructure (Struktur kalimat / nahwu dasar)
  d. pronunciation (Kejelasan pelafalan dari hasil transkripsi / kesesuaian ejaan bunyi)
  e. fluency (Kelancaran dan kelengkapan ungkapan sesuai level ${level})
- Berikan feedbackIndonesian singkat, jujur, dan membangun (1-2 kalimat).`,
    input: `Jawaban siswa:\n"${clean}"`,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          answerAccuracy: { type: 'number' },
          vocabAccuracy: { type: 'number' },
          sentenceStructure: { type: 'number' },
          pronunciation: { type: 'number' },
          fluency: { type: 'number' },
          feedbackIndonesian: { type: 'string' },
        },
        required: [
          'answerAccuracy',
          'vocabAccuracy',
          'sentenceStructure',
          'pronunciation',
          'fluency',
          'feedbackIndonesian',
        ],
      },
    },
    store: false,
  });

  const parsed = JSON.parse(interaction.output_text || '{}') as {
    answerAccuracy: number;
    vocabAccuracy: number;
    sentenceStructure: number;
    pronunciation: number;
    fluency: number;
    feedbackIndonesian: string;
  };

  const a = round2(parsed.answerAccuracy || 0);
  const v = round2(parsed.vocabAccuracy || 0);
  const s = round2(parsed.sentenceStructure || 0);
  const p = round2(parsed.pronunciation || 0);
  const f = round2(parsed.fluency || 0);
  const total = round2((a + v + s + p + f) / 5);

  return {
    questionId: '',
    responseArabic: clean,
    method,
    score: total,
    answerAccuracy: a,
    vocabAccuracy: v,
    sentenceStructure: s,
    pronunciation: p,
    fluency: f,
    feedbackIndonesian: parsed.feedbackIndonesian || 'Sudah dinilai berdasarkan rubrik 5 aspek.',
  };
}

async function gradeKitabahItemWithAI(
  ai: GoogleGenAI,
  darsLabel: string,
  level: LevelId,
  instructionIndonesian: string,
  expectedContext: string,
  responseArabic: string
): Promise<KitabahRubricDetail> {
  const clean = responseArabic.trim();
  if (!clean || clean.length < 2) {
    return {
      questionId: '',
      responseArabic: clean,
      score: 0,
      contentRelevance: 0,
      vocabAccuracy: 0,
      sentenceStructure: 0,
      nahwuSharaf: 0,
      legibility: 0,
      correctedArabic: '',
      feedbackIndonesian: 'Belum ada tulisan bahasa Arab yang diisi.',
    };
  }

  const interaction = await ai.interactions.create({
    model: 'gemini-4-hydrogen',
    system_instruction: `Kamu adalah penilai resmi Maharah Kitabah (menulis) Bahasa Arab kelas VII MTs.
Tema: ${darsLabel}, Level: ${level}.
Instruksi soal: "${instructionIndonesian}".
Kriteria konteks: ${expectedContext}.

ATURAN PENILAIAN (SKALA 0-100):
- Terima variasi jawaban bahasa Arab yang benar selama sesuai konteks dan kaidah (JANGAN mengharuskan kecocokan kata persis!).
- Jika jawaban kosong, bukan huruf Arab yang relevan, atau melenceng dari instruksi, beri nilai rendah (0-25).
- Nilai 5 kriteria secara objektif 0-100:
  a. contentRelevance (Kesesuaian isi dengan instruksi)
  b. vocabAccuracy (Ketepatan kosakata)
  c. sentenceStructure (Struktur kalimat)
  d. nahwuSharaf (Kaidah nahwu & sharaf sesuai level ${level})
  e. legibility (Keterbacaan ejaan & susunan huruf Arab)
- Sertakan correctedArabic (contoh perbaikan/penyempurnaan kalimat Arab) dan feedbackIndonesian yang jelas.`,
    input: `Tulisan siswa:\n"${clean}"`,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          contentRelevance: { type: 'number' },
          vocabAccuracy: { type: 'number' },
          sentenceStructure: { type: 'number' },
          nahwuSharaf: { type: 'number' },
          legibility: { type: 'number' },
          correctedArabic: { type: 'string' },
          feedbackIndonesian: { type: 'string' },
        },
        required: [
          'contentRelevance',
          'vocabAccuracy',
          'sentenceStructure',
          'nahwuSharaf',
          'legibility',
          'correctedArabic',
          'feedbackIndonesian',
        ],
      },
    },
    store: false,
  });

  const parsed = JSON.parse(interaction.output_text || '{}') as {
    contentRelevance: number;
    vocabAccuracy: number;
    sentenceStructure: number;
    nahwuSharaf: number;
    legibility: number;
    correctedArabic: string;
    feedbackIndonesian: string;
  };

  const c = round2(parsed.contentRelevance || 0);
  const v = round2(parsed.vocabAccuracy || 0);
  const s = round2(parsed.sentenceStructure || 0);
  const n = round2(parsed.nahwuSharaf || 0);
  const l = round2(parsed.legibility || 0);
  const total = round2((c + v + s + n + l) / 5);

  return {
    questionId: '',
    responseArabic: clean,
    score: total,
    contentRelevance: c,
    vocabAccuracy: v,
    sentenceStructure: s,
    nahwuSharaf: n,
    legibility: l,
    correctedArabic: parsed.correctedArabic || clean,
    feedbackIndonesian: parsed.feedbackIndonesian || 'Sudah dinilai berdasarkan rubrik 5 aspek.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, hasGeminiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.get('/api/spreadsheet/status', async (_req: Request, res: Response) => {
    const status = await probeGoogleSpreadsheet();
    res.json(status);
  });

  function createEmptyMaharah() {
    return {
      materialRead: false,
      exerciseCompleted: false,
      score: 0,
      attempts: 0,
      lastUpdated: new Date().toISOString(),
    };
  }

  function createEmptyDars(): DarsProgress {
    return {
      istima: createEmptyMaharah(),
      kalam: createEmptyMaharah(),
      qiraah: createEmptyMaharah(),
      kitabah: createEmptyMaharah(),
      evaluationScore: 0,
      evaluationCompleted: false,
    };
  }

  function createEmptyDarsMap(): Record<DarsId, DarsProgress> {
    return {
      dars1: createEmptyDars(),
      dars2: createEmptyDars(),
      dars3: createEmptyDars(),
    };
  }

  function isValidLevel(lv: unknown): lv is LevelId {
    return lv === 'LOW' || lv === 'MIDDLE' || lv === 'HIGH';
  }

  function ensureDarsByLevel(
    studentRecord: Record<string, unknown>,
    activeLevel: LevelId
  ): Record<LevelId, Record<DarsId, DarsProgress>> {
    const existingByLevel =
      (studentRecord.darsByLevel as Partial<Record<LevelId, Record<DarsId, DarsProgress>>> | undefined) ||
      {};
    const currentDars =
      (studentRecord.dars as Record<DarsId, DarsProgress> | undefined) || createEmptyDarsMap();
    const darsByLevel: Record<LevelId, Record<DarsId, DarsProgress>> = {
      LOW: existingByLevel.LOW || createEmptyDarsMap(),
      MIDDLE: existingByLevel.MIDDLE || createEmptyDarsMap(),
      HIGH: existingByLevel.HIGH || createEmptyDarsMap(),
    };
    if (!existingByLevel[activeLevel] && studentRecord.dars) {
      darsByLevel[activeLevel] = currentDars;
    }
    studentRecord.darsByLevel = darsByLevel;
    studentRecord.dars = darsByLevel[activeLevel];
    return darsByLevel;
  }

  // === STUDENT AUTH & PROGRESS ===
  app.post('/api/student/login', (req: Request, res: Response) => {
    const { nama, kelas, absen, preferredLevel } = req.body as {
      nama?: string;
      kelas?: string;
      absen?: string;
      preferredLevel?: LevelId;
    };

    if (!nama?.trim() || !kelas?.trim() || !absen?.trim()) {
      res.status(400).json({ error: 'Nama lengkap, kelas, dan nomor absen wajib diisi.' });
      return;
    }

    const cleanNama = nama.trim();
    const cleanKelas = kelas.trim();
    const cleanAbsen = absen.trim();
    const studentId = `${cleanKelas.replace(/\s+/g, '_')}__${cleanAbsen}__${cleanNama
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '_')}`;

    const store = readStore();
    const studentToken = signToken({
      role: 'student',
      studentId,
      iat: Date.now(),
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    });

    const existingRecord = store.students[studentId] as Record<string, unknown> | undefined;
    if (existingRecord && typeof existingRecord === 'object') {
      const studentObj = existingRecord.student as Record<string, unknown>;
      const chosenLevel: LevelId = isValidLevel(preferredLevel)
        ? preferredLevel
        : isValidLevel(studentObj.assignedLevel)
        ? studentObj.assignedLevel
        : store.teacherConfig.defaultLevel || 'MIDDLE';
      studentObj.assignedLevel = chosenLevel;
      studentObj.levelAssignedByTeacher = false;
      ensureDarsByLevel(existingRecord, chosenLevel);
      writeStore(store);
      res.json({
        record: existingRecord,
        studentToken,
      });
      return;
    }

    const initialLevel: LevelId = isValidLevel(preferredLevel)
      ? preferredLevel
      : store.teacherConfig.defaultLevel || 'MIDDLE';

    const darsByLevel = {
      LOW: createEmptyDarsMap(),
      MIDDLE: createEmptyDarsMap(),
      HIGH: createEmptyDarsMap(),
    };

    const newRecord = {
      student: {
        id: studentId,
        nama: cleanNama,
        kelas: cleanKelas,
        absen: cleanAbsen,
        assignedLevel: initialLevel,
        levelAssignedByTeacher: false,
        createdAt: new Date().toISOString(),
      },
      dars: darsByLevel[initialLevel],
      darsByLevel,
      history: [],
    };

    store.students[studentId] = newRecord;
    writeStore(store);
    res.json({
      record: newRecord,
      studentToken,
    });
  });

  // Free student level selection (students choose LOW / MIDDLE / HIGH themselves anytime)
  app.post('/api/student/select-level', requireStudentAuth, (req: AuthedRequest, res: Response) => {
    const studentId = String(req.authPayload?.studentId);
    const { level } = req.body as { level?: LevelId };

    if (!isValidLevel(level)) {
      res.status(400).json({ error: 'Pilihan tingkat kemampuan tidak valid (pilih LOW, MIDDLE, atau HIGH).' });
      return;
    }

    const store = readStore();
    const existingRecord = store.students[studentId] as Record<string, unknown> | undefined;
    if (!existingRecord || typeof existingRecord !== 'object') {
      res.status(404).json({ error: 'Data siswa tidak ditemukan di server.' });
      return;
    }

    const studentObj = existingRecord.student as Record<string, unknown>;
    const previousLevel: LevelId = isValidLevel(studentObj.assignedLevel) ? studentObj.assignedLevel : 'MIDDLE';
    const darsByLevel = ensureDarsByLevel(existingRecord, previousLevel);

    studentObj.assignedLevel = level;
    studentObj.levelAssignedByTeacher = false;
    existingRecord.dars = darsByLevel[level];

    store.students[studentId] = existingRecord;
    writeStore(store);
    res.json({ ok: true, record: existingRecord });
  });

  // Save student learning activities (isolated per student x level x dars; never overrides server evaluation scores)
  app.post('/api/student/progress', requireStudentAuth, (req: AuthedRequest, res: Response) => {
    const studentId = String(req.authPayload?.studentId);
    const { record, level: requestedLevel } = req.body as {
      record?: {
        student?: { id?: string; assignedLevel?: LevelId };
        dars?: Partial<Record<DarsId, DarsProgress>>;
        darsByLevel?: Partial<Record<LevelId, Record<DarsId, DarsProgress>>>;
        history?: unknown[];
      };
      level?: LevelId;
    };
    if (!record?.student?.id || record.student.id !== studentId) {
      res.status(403).json({ error: 'Tidak diizinkan mengubah data siswa lain.' });
      return;
    }

    const store = readStore();
    const existing = (store.students[studentId] as Record<string, unknown> | undefined) || {};
    const existingStudent = (existing.student as Record<string, unknown> | undefined) || {};

    const effectiveLevel: LevelId = isValidLevel(requestedLevel)
      ? requestedLevel
      : isValidLevel(record.student.assignedLevel)
      ? record.student.assignedLevel
      : isValidLevel(existingStudent.assignedLevel)
      ? existingStudent.assignedLevel
      : 'MIDDLE';

    const existingDarsByLevel = ensureDarsByLevel(existing, effectiveLevel);
    const targetLevelDars: Record<DarsId, DarsProgress> =
      existingDarsByLevel[effectiveLevel] || createEmptyDarsMap();

    if (record.dars) {
      (['dars1', 'dars2', 'dars3'] as DarsId[]).forEach((dId) => {
        const incoming = record.dars?.[dId];
        const prev = targetLevelDars[dId];
        if (incoming) {
          targetLevelDars[dId] = {
            ...incoming,
            evaluationCompleted: Boolean(prev?.evaluationCompleted),
            evaluationScore: Number(prev?.evaluationScore || 0),
          };
        }
      });
    }

    existingDarsByLevel[effectiveLevel] = targetLevelDars;
    const studentMeta = record.student as Record<string, unknown>;
    studentMeta.assignedLevel = effectiveLevel;
    studentMeta.levelAssignedByTeacher = false;

    const savedRecord = {
      ...record,
      student: studentMeta,
      dars: targetLevelDars,
      darsByLevel: existingDarsByLevel,
    };

    store.students[studentId] = savedRecord;
    writeStore(store);
    res.json({ ok: true, record: savedRecord });
  });

  // Get personal evaluation results & drafts for ONLY the authenticated student
  app.get('/api/student/evaluations', requireStudentAuth, (req: AuthedRequest, res: Response) => {
    const studentId = String(req.authPayload?.studentId);
    const store = readStore();

    const completed = Object.values(store.evaluations).filter((ev) => ev.studentId === studentId);
    const drafts = Object.entries(store.evaluationDrafts)
      .filter(([key]) => key.startsWith(`${studentId}::`))
      .map(([, val]) => val);

    const existingStudent = store.students[studentId] as { student?: Record<string, unknown> } | undefined;
    const accumulatedSummaries = buildAllAccumulatedSummaries(
      store.evaluations,
      store.students,
      studentId
    );

    res.json({
      student: existingStudent?.student || null,
      completed,
      drafts,
      accumulatedSummaries,
    });
  });

  // === EVALUATION DRAFTS ("SIMPAN SEMENTARA") ===
  app.get('/api/evaluation/draft', requireStudentAuth, (req: AuthedRequest, res: Response) => {
    const studentId = String(req.authPayload?.studentId);
    const darsId = String(req.query.darsId || '') as DarsId;
    const queryLevel = req.query.level;
    if (!['dars1', 'dars2', 'dars3'].includes(darsId)) {
      res.status(400).json({ error: 'DARS tidak valid.' });
      return;
    }

    const store = readStore();
    const stuObj = (store.students[studentId] as { student?: { assignedLevel?: LevelId } } | undefined)?.student;
    const effectiveLevel: LevelId = isValidLevel(queryLevel)
      ? queryLevel
      : isValidLevel(stuObj?.assignedLevel)
      ? stuObj.assignedLevel
      : 'MIDDLE';

    const scopedKey = `${studentId}::${effectiveLevel}::${darsId}`;
    const legacyDraft = store.evaluationDrafts[`${studentId}::${darsId}`];
    const draft =
      store.evaluationDrafts[scopedKey] ||
      (legacyDraft && legacyDraft.level === effectiveLevel ? legacyDraft : null);
    res.json({ draft });
  });

  app.post('/api/evaluation/draft', requireStudentAuth, (req: AuthedRequest, res: Response) => {
    const studentId = String(req.authPayload?.studentId);
    const draft = req.body as EvaluationDraftPayload;
    if (!draft || !['dars1', 'dars2', 'dars3'].includes(draft.darsId)) {
      res.status(400).json({ error: 'Data draf evaluasi tidak valid.' });
      return;
    }

    const store = readStore();
    const stuObj = (store.students[studentId] as { student?: { assignedLevel?: LevelId } } | undefined)?.student;
    const effectiveLevel: LevelId = isValidLevel(draft.level)
      ? draft.level
      : isValidLevel(stuObj?.assignedLevel)
      ? stuObj.assignedLevel
      : 'MIDDLE';

    const savedDraft: EvaluationDraftPayload = {
      darsId: draft.darsId,
      level: effectiveLevel,
      istimaAnswers: draft.istimaAnswers || {},
      qiraahAnswers: draft.qiraahAnswers || {},
      kalamAnswers: draft.kalamAnswers || {},
      kitabahAnswers: draft.kitabahAnswers || {},
      updatedAt: new Date().toISOString(),
    };

    store.evaluationDrafts[`${studentId}::${effectiveLevel}::${draft.darsId}`] = savedDraft;
    writeStore(store);
    res.json({ ok: true, status: 'IN_PROGRESS', draft: savedDraft });
  });

  // === AUTHORITATIVE 14-QUESTION EVALUATION SUBMISSION ===
  app.post('/api/evaluation/submit', requireStudentAuth, async (req: AuthedRequest, res: Response) => {
    const studentId = String(req.authPayload?.studentId);
    const {
      submissionId,
      darsId,
      level: requestedLevel,
      istimaAnswers,
      qiraahAnswers,
      kalamAnswers,
      kitabahAnswers,
    } = req.body as {
      submissionId?: string;
      darsId?: DarsId;
      level?: LevelId;
      istimaAnswers?: Record<string, string>;
      qiraahAnswers?: Record<string, string>;
      kalamAnswers?: Record<string, KalamEvalResponseItem>;
      kitabahAnswers?: Record<string, KitabahEvalResponseItem>;
    };

    if (!submissionId?.trim() || !darsId || !['dars1', 'dars2', 'dars3'].includes(darsId)) {
      res.status(400).json({ error: 'Permintaan pengiriman evaluasi tidak valid.' });
      return;
    }

    const store = readStore();

    // Prevent duplicate submission with identical submissionId
    if (store.evaluations[submissionId]) {
      res.json({ ok: true, deduplicated: true, evaluation: store.evaluations[submissionId] });
      return;
    }

    const studentRecord = store.students[studentId] as
      | {
          student: {
            id: string;
            nama: string;
            kelas: EvaluationSubmissionRecord['studentClass'];
            absen: string;
            assignedLevel: LevelId;
            levelAssignedByTeacher?: boolean;
          };
          dars: Record<DarsId, Record<string, unknown>>;
          darsByLevel?: Record<LevelId, Record<DarsId, Record<string, unknown>>>;
          history: unknown[];
        }
      | undefined;

    if (!studentRecord?.student) {
      res.status(404).json({ error: 'Data identitas siswa tidak ditemukan di server.' });
      return;
    }

    const effectiveLevel: LevelId = isValidLevel(requestedLevel)
      ? requestedLevel
      : isValidLevel(studentRecord.student.assignedLevel)
      ? studentRecord.student.assignedLevel
      : 'MIDDLE';
    const spec = EVAL_SPECS[darsId][effectiveLevel];
    const keys = EVAL_OBJECTIVE_KEYS[darsId][effectiveLevel];

    // Check completeness of all 14 items
    const missingItems: string[] = [];
    spec.istima.forEach((item, idx) => {
      if (!istimaAnswers?.[item.id]?.trim()) missingItems.push(`Istima' No. ${idx + 1}`);
    });
    spec.qiraah.questions.forEach((item, idx) => {
      if (!qiraahAnswers?.[item.id]?.trim()) missingItems.push(`Qira'ah No. ${idx + 1}`);
    });
    spec.kalam.forEach((item, idx) => {
      if (!kalamAnswers?.[item.id]?.responseArabic?.trim()) missingItems.push(`Kalam No. ${idx + 1}`);
    });
    spec.kitabah.forEach((item, idx) => {
      if (!kitabahAnswers?.[item.id]?.responseArabic?.trim()) missingItems.push(`Kitabah No. ${idx + 1}`);
    });

    if (missingItems.length > 0) {
      res.status(400).json({
        error: `Masih ada soal yang belum diisi: ${missingItems.join(', ')}.`,
      });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Penilaian AI untuk Kalam & Kitabah memerlukan GEMINI_API_KEY di Settings > Secrets.',
      });
      return;
    }

    // 1. Grade Istima' (5 items -> / 5 * 100)
    let istimaCorrect = 0;
    const istimaDetails: ObjectiveItemResult[] = spec.istima.map((item) => {
      const studentAns = (istimaAnswers?.[item.id] || '').trim();
      const key = keys.istima[item.id];
      const isCorrect = studentAns === key.correctAnswer;
      if (isCorrect) istimaCorrect += 1;
      return {
        questionId: item.id,
        studentAnswer: studentAns,
        correctAnswer: key.correctAnswer,
        isCorrect,
        explanationIndonesian: key.explanationIndonesian,
      };
    });
    const istimaScore = round2((istimaCorrect / 5) * 100);

    // 2. Grade Qira'ah (5 items -> / 5 * 100)
    let qiraahCorrect = 0;
    const qiraahDetails: ObjectiveItemResult[] = spec.qiraah.questions.map((item) => {
      const studentAns = (qiraahAnswers?.[item.id] || '').trim();
      const key = keys.qiraah[item.id];
      const isCorrect = studentAns === key.correctAnswer;
      if (isCorrect) qiraahCorrect += 1;
      return {
        questionId: item.id,
        studentAnswer: studentAns,
        correctAnswer: key.correctAnswer,
        isCorrect,
        explanationIndonesian: key.explanationIndonesian,
      };
    });
    const qiraahScore = round2((qiraahCorrect / 5) * 100);

    // 3 & 4. Grade Kalam (2 items) & Kitabah (2 items) via Gemini AI with 5-criteria rubrics
    const darsLabel = darsLabelIndonesian(darsId);
    let kalamDetails: KalamRubricDetail[] = [];
    let kitabahDetails: KitabahRubricDetail[] = [];

    try {
      const kalamPromises = spec.kalam.map(async (item) => {
        const ans = kalamAnswers?.[item.id];
        const graded = await gradeKalamItemWithAI(
          ai,
          darsLabel,
          effectiveLevel,
          item.promptArabic,
          item.expectedContext,
          ans?.responseArabic || '',
          ans?.method === 'speech' ? 'speech' : 'text_fallback'
        );
        graded.questionId = item.id;
        return graded;
      });

      const kitabahPromises = spec.kitabah.map(async (item) => {
        const ans = kitabahAnswers?.[item.id];
        const graded = await gradeKitabahItemWithAI(
          ai,
          darsLabel,
          effectiveLevel,
          item.instructionIndonesian,
          item.expectedContext,
          ans?.responseArabic || ''
        );
        graded.questionId = item.id;
        return graded;
      });

      [kalamDetails, kitabahDetails] = await Promise.all([
        Promise.all(kalamPromises),
        Promise.all(kitabahPromises),
      ]);
    } catch (err) {
      console.error('AI evaluation grading error:', err);
      const msg = err instanceof Error ? err.message : 'Gagal menilai Kalam/Kitabah dengan AI.';
      res.status(502).json({
        error: `Penilaian AI gagal diproses: ${msg}. Jawaban Anda tetap aman tersimpan, silakan coba kirim kembali.`,
      });
      return;
    }

    const kalamScore = round2((kalamDetails[0].score + kalamDetails[1].score) / 2);
    const kitabahScore = round2((kitabahDetails[0].score + kitabahDetails[1].score) / 2);
    const finalScore = round2((istimaScore + kalamScore + qiraahScore + kitabahScore) / 4);

    const usedMethods = Array.from(new Set(kalamDetails.map((k) => k.method)));
    const gradingMethod = usedMethods.includes('speech')
      ? usedMethods.includes('text_fallback')
        ? 'Otomatis + AI (Speech & Text Fallback)'
        : 'Otomatis + AI (Speech Microphone)'
      : 'Otomatis + AI (Text Fallback)';

    const evaluationNotes = [
      `Istima': ${istimaCorrect}/5 benar.`,
      `Qira'ah: ${qiraahCorrect}/5 benar.`,
      `Kalam: ${kalamDetails.map((k, i) => `Tugas ${i + 1} (${k.score}): ${k.feedbackIndonesian}`).join(' | ')}`,
      `Kitabah: ${kitabahDetails.map((k, i) => `Tugas ${i + 1} (${k.score}): ${k.feedbackIndonesian}`).join(' | ')}`,
    ].join(' ');

    const submissionRecord: EvaluationSubmissionRecord = {
      submissionId,
      studentId,
      studentName: studentRecord.student.nama,
      studentClass: studentRecord.student.kelas,
      attendanceNumber: studentRecord.student.absen,
      darsId,
      darsLabel,
      level: effectiveLevel,
      status: 'COMPLETED',
      scores: {
        istima: istimaScore,
        kalam: kalamScore,
        qiraah: qiraahScore,
        kitabah: kitabahScore,
        finalScore,
      },
      gradingMethod,
      evaluationNotes,
      details: {
        istima: istimaDetails,
        qiraah: qiraahDetails,
        kalam: kalamDetails,
        kitabah: kitabahDetails,
      },
      submittedAt: new Date().toISOString(),
      spreadsheetSync: {
        state: 'pending_complete',
        message: 'Menunggu penyelesaian seluruh 3 DARS...',
        lastAttemptAt: new Date().toISOString(),
        attempts: 0,
      },
    };

    // Save authoritative evaluation & clear scoped draft for this (studentId, level, darsId)
    store.evaluations[submissionId] = submissionRecord;
    delete store.evaluationDrafts[`${studentId}::${effectiveLevel}::${darsId}`];
    delete store.evaluationDrafts[`${studentId}::${darsId}`];

    // Check if all 3 DARS in this level are now completed before syncing 5-column score to Google Spreadsheet
    const { summary: levelSummary, latestByDars } = computeLevelAccumulatedEvaluation(
      store.evaluations,
      studentId,
      effectiveLevel,
      {
        studentName: studentRecord.student.nama,
        studentClass: studentRecord.student.kelas,
        attendanceNumber: studentRecord.student.absen,
      }
    );

    if (levelSummary?.allCompleted) {
      const syncRes = await sendToGoogleAppsScript(levelSummary);
      const syncedAt = new Date().toISOString();
      const nextState = syncRes.ok ? 'saved' : 'failed';
      for (const dKey of ['dars1', 'dars2', 'dars3'] as DarsId[]) {
        const latestEv = latestByDars[dKey];
        if (latestEv) {
          latestEv.spreadsheetSync = {
            state: nextState,
            httpStatus: syncRes.httpStatus,
            message: syncRes.message,
            lastAttemptAt: syncedAt,
            attempts: (latestEv.spreadsheetSync.attempts || 0) + 1,
          };
          store.evaluations[latestEv.submissionId] = latestEv;
        }
      }
      submissionRecord.spreadsheetSync = {
        state: nextState,
        httpStatus: syncRes.httpStatus,
        message: syncRes.message,
        lastAttemptAt: syncedAt,
        attempts: 1,
      };
      levelSummary.spreadsheetSync = {
        state: nextState,
        httpStatus: syncRes.httpStatus,
        message: syncRes.message,
        lastAttemptAt: syncedAt,
      };
    } else {
      const count = levelSummary?.completedDarsCount || 1;
      submissionRecord.spreadsheetSync = {
        state: 'pending_complete',
        message: `Nilai DARS tersimpan. Nilai (Akumulasi Evaluasi) akan dikirim ke Google Spreadsheet setelah seluruh 3 DARS pada level ${effectiveLevel} selesai (${count}/3 DARS selesai).`,
        lastAttemptAt: new Date().toISOString(),
        attempts: 0,
      };
      store.evaluations[submissionId] = submissionRecord;
    }

    const darsByLevel = ensureDarsByLevel(studentRecord as unknown as Record<string, unknown>, effectiveLevel);
    if (darsByLevel[effectiveLevel]?.[darsId]) {
      darsByLevel[effectiveLevel][darsId].evaluationCompleted = true;
      darsByLevel[effectiveLevel][darsId].evaluationScore = finalScore;
    }
    if (studentRecord.student.assignedLevel === effectiveLevel && studentRecord.dars?.[darsId]) {
      studentRecord.dars[darsId].evaluationCompleted = true;
      studentRecord.dars[darsId].evaluationScore = finalScore;
    }
    studentRecord.history = [
      {
        id: submissionId,
        timestamp: submissionRecord.submittedAt,
        darsId,
        maharah: 'evaluasi',
        level: effectiveLevel,
        score: finalScore,
        summary: `Menyelesaikan Evaluasi 14 Soal ${darsLabel} (Nilai Akhir: ${finalScore})`,
      },
      ...(Array.isArray(studentRecord.history) ? studentRecord.history : []),
    ];

    writeStore(store);

    res.json({
      ok: true,
      evaluation: submissionRecord,
      levelSummary,
      studentRecord,
    });
  });

  // Retry Spreadsheet Sync for a completed 3-DARS level evaluation
  app.post('/api/evaluation/retry-sync', requireStudentAuth, async (req: AuthedRequest, res: Response) => {
    const studentId = String(req.authPayload?.studentId);
    const { submissionId, level: requestedLevel } = req.body as {
      submissionId?: string;
      level?: LevelId;
    };
    if (!submissionId && !isValidLevel(requestedLevel)) {
      res.status(400).json({ error: 'submissionId atau level diperlukan.' });
      return;
    }

    const store = readStore();
    const ev = submissionId ? store.evaluations[submissionId] : undefined;
    if (submissionId && (!ev || ev.studentId !== studentId)) {
      res.status(404).json({ error: 'Data evaluasi tidak ditemukan.' });
      return;
    }

    const targetLevel: LevelId = isValidLevel(requestedLevel)
      ? requestedLevel
      : ev!.level;

    const { summary, latestByDars } = computeLevelAccumulatedEvaluation(
      store.evaluations,
      studentId,
      targetLevel
    );

    if (!summary || !summary.allCompleted) {
      res.json({
        ok: false,
        evaluation: ev || null,
        levelSummary: summary,
        message: `Belum dapat dicatat ke Google Spreadsheet karena baru ${summary?.completedDarsCount || 0}/3 DARS selesai pada level ${targetLevel}.`,
      });
      return;
    }

    const syncRes = await sendToGoogleAppsScript(summary);
    const now = new Date().toISOString();
    const nextState = syncRes.ok ? 'saved' : 'failed';
    for (const dKey of ['dars1', 'dars2', 'dars3'] as DarsId[]) {
      const latestEv = latestByDars[dKey];
      if (latestEv) {
        latestEv.spreadsheetSync = {
          state: nextState,
          httpStatus: syncRes.httpStatus,
          message: syncRes.message,
          lastAttemptAt: now,
          attempts: (latestEv.spreadsheetSync.attempts || 0) + 1,
        };
        store.evaluations[latestEv.submissionId] = latestEv;
      }
    }
    summary.spreadsheetSync = {
      state: nextState,
      httpStatus: syncRes.httpStatus,
      message: syncRes.message,
      lastAttemptAt: now,
    };
    writeStore(store);

    res.json({
      ok: syncRes.ok,
      evaluation: ev ? store.evaluations[ev.submissionId] : undefined,
      levelSummary: summary,
    });
  });

  // === PROTECTED TEACHER AUTH & DASHBOARD (/guru) ===
  app.post('/api/guru/login', (req: Request, res: Response) => {
    const { username, password } = req.body as { username?: string; password?: string };
    if (!username?.trim() || !password) {
      res.status(400).json({ error: 'Username dan password guru wajib diisi.' });
      return;
    }

    const store = readStore();
    const auth = store.teacherAuth;
    if (
      username.trim().toLowerCase() !== auth.username.toLowerCase() ||
      !verifyPassword(password, auth.passwordHash, auth.salt)
    ) {
      res.status(401).json({ error: 'Username atau password guru salah.' });
      return;
    }

    const token = signToken({
      role: 'guru',
      username: auth.username,
      iat: Date.now(),
      exp: Date.now() + 1000 * 60 * 60 * 12,
    });

    res.json({
      token,
      username: auth.username,
      usingDefaultPassword: auth.usingDefaultPassword,
    });
  });

  app.post('/api/guru/change-password', requireTeacherAuth, (req: AuthedRequest, res: Response) => {
    const { currentPassword, newPassword } = req.body as {
      currentPassword?: string;
      newPassword?: string;
    };

    if (!currentPassword || !newPassword || newPassword.length < 4) {
      res.status(400).json({ error: 'Password baru minimal 4 karakter.' });
      return;
    }

    const store = readStore();
    if (!verifyPassword(currentPassword, store.teacherAuth.passwordHash, store.teacherAuth.salt)) {
      res.status(403).json({ error: 'Password saat ini tidak sesuai.' });
      return;
    }

    const { hash, salt } = hashPassword(newPassword);
    store.teacherAuth.passwordHash = hash;
    store.teacherAuth.salt = salt;
    store.teacherAuth.usingDefaultPassword = false;
    store.teacherAuth.updatedAt = new Date().toISOString();
    writeStore(store);

    res.json({ ok: true, message: 'Password guru berhasil diperbarui.' });
  });

  app.get('/api/guru/dashboard', requireTeacherAuth, async (_req: AuthedRequest, res: Response) => {
    const store = readStore();

    const students = Object.values(store.students).map((rec) => {
      const r = rec as { student: Record<string, unknown> };
      return r.student;
    });

    const completedEvaluations = Object.values(store.evaluations).sort(
      (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    );

    const draftEntries = Object.entries(store.evaluationDrafts).map(([key, draft]) => {
      const [studentId] = key.split('::');
      const stu = (store.students[studentId] as { student?: Record<string, unknown> } | undefined)?.student;
      return {
        studentId,
        studentName: String(stu?.nama || studentId),
        studentClass: String(stu?.kelas || '-'),
        attendanceNumber: String(stu?.absen || '-'),
        darsId: draft.darsId,
        darsLabel: darsLabelIndonesian(draft.darsId),
        level: draft.level,
        updatedAt: draft.updatedAt,
      };
    });

    const spreadsheetStatus = await probeGoogleSpreadsheet();
    const accumulatedSummaries = buildAllAccumulatedSummaries(store.evaluations, store.students);

    res.json({
      teacherConfig: store.teacherConfig,
      usingDefaultPassword: store.teacherAuth.usingDefaultPassword,
      students,
      completedEvaluations,
      accumulatedSummaries,
      drafts: draftEntries,
      spreadsheetStatus,
    });
  });

  app.post('/api/guru/assign-level', requireTeacherAuth, (req: AuthedRequest, res: Response) => {
    const { defaultLevel, studentId, studentLevel } = req.body as {
      defaultLevel?: LevelId;
      studentId?: string;
      studentLevel?: LevelId;
    };

    const store = readStore();
    if (defaultLevel && ['LOW', 'MIDDLE', 'HIGH'].includes(defaultLevel)) {
      store.teacherConfig.defaultLevel = defaultLevel;
    }
    if (studentId && studentLevel && ['LOW', 'MIDDLE', 'HIGH'].includes(studentLevel)) {
      store.teacherConfig.studentLevels[studentId] = studentLevel;
      const existing = store.students[studentId] as { student?: Record<string, unknown> } | undefined;
      if (existing?.student) {
        existing.student.assignedLevel = studentLevel;
        existing.student.levelAssignedByTeacher = true;
      }
    }

    writeStore(store);
    res.json({ ok: true, teacherConfig: store.teacherConfig });
  });

  app.post('/api/guru/sync-pending', requireTeacherAuth, async (req: AuthedRequest, res: Response) => {
    const { submissionId, studentId: targetStudentId, level: targetLevel } = req.body as {
      submissionId?: string;
      studentId?: string;
      level?: LevelId;
    };
    const store = readStore();

    let summaries = buildAllAccumulatedSummaries(store.evaluations, store.students);
    if (submissionId && store.evaluations[submissionId]) {
      const ev = store.evaluations[submissionId];
      summaries = summaries.filter(
        (s) => s.studentId === ev.studentId && s.level === ev.level
      );
    } else if (targetStudentId && isValidLevel(targetLevel)) {
      summaries = summaries.filter(
        (s) => s.studentId === targetStudentId && s.level === targetLevel
      );
    } else {
      summaries = summaries.filter(
        (s) => s.allCompleted && s.spreadsheetSync.state !== 'saved'
      );
    }

    const readyTargets = summaries.filter((s) => s.allCompleted);
    let syncedCount = 0;
    let lastError = '';
    for (const summary of readyTargets) {
      const result = await sendToGoogleAppsScript(summary);
      const { latestByDars } = computeLevelAccumulatedEvaluation(
        store.evaluations,
        summary.studentId,
        summary.level
      );
      const now = new Date().toISOString();
      const nextState = result.ok ? 'saved' : 'failed';
      for (const dKey of ['dars1', 'dars2', 'dars3'] as DarsId[]) {
        const ev = latestByDars[dKey];
        if (ev) {
          ev.spreadsheetSync = {
            state: nextState,
            httpStatus: result.httpStatus,
            message: result.message,
            lastAttemptAt: now,
            attempts: (ev.spreadsheetSync.attempts || 0) + 1,
          };
          store.evaluations[ev.submissionId] = ev;
        }
      }
      if (result.ok) syncedCount += 1;
      else lastError = result.message;
    }

    writeStore(store);
    res.json({
      ok: syncedCount === readyTargets.length,
      attempted: readyTargets.length,
      syncedCount,
      message:
        readyTargets.length === 0
          ? 'Tidak ada rekap 3-DARS lengkap yang menunggu sinkronisasi ke Google Spreadsheet.'
          : syncedCount === readyTargets.length
          ? `${syncedCount} rekap akumulasi berhasil dikirim ke Google Spreadsheet.`
          : lastError || 'Sebagian rekap gagal dikirim ke Google Spreadsheet.',
    });
  });

  // === GEMINI AI CONVERSATION, KITABAH PRACTICE, TTS & TRANSCRIBE ===
  app.post('/api/ai/kalam', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Layanan AI belum aktif karena GEMINI_API_KEY belum tersedia di Settings > Secrets.',
      });
      return;
    }

    const { darsTitle, level, scenario, history, studentMessage, studentName } = req.body as {
      darsTitle: string;
      level: LevelId;
      scenario: string;
      history: { role: 'ai' | 'student'; arabic: string }[];
      studentMessage: string;
      studentName: string;
    };

    if (!studentMessage?.trim()) {
      res.status(400).json({ error: 'Pesan bahasa Arab siswa tidak boleh kosong.' });
      return;
    }

    const levelGuidance =
      level === 'LOW'
        ? 'Gunakan bahasa Arab yang sangat sederhana, kalimat pendek berharakat lengkap, kosakata dasar kelas VII MTs, koreksi lembut, serta banyak pujian dan motivasi.'
        : level === 'MIDDLE'
        ? 'Gunakan bahasa Arab tingkat menengah dengan variasi pola kalimat, harakat yang jelas, koreksi pengucapan/kosakata/susunan kalimat yang membangun, dan ajukan pertanyaan lanjutan sesuai jawaban siswa.'
        : 'Gunakan bahasa Arab komunikatif tingkat mahir untuk kelas VII MTs, ajukan pertanyaan lanjutan yang menantang agar siswa menjawab dengan kalimat mandiri, serta berikan evaluasi mendalam pada ketepatan kosakata, kelancaran, pelafalan/ejaan, dan struktur nahwu-sharaf.';

    const conversationLog = (history || [])
      .map((h) => `${h.role === 'ai' ? 'Teman AI' : studentName}: ${h.arabic}`)
      .join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction: `Kamu adalah teman belajar bahasa Arab yang ramah, cerdas, dan sabar untuk siswa kelas VII MTs bernama ${studentName}.
Tema pembelajaran: ${darsTitle}.
Situasi percakapan: ${scenario}.
Level siswa: ${level}. ${levelGuidance}

Tugasmu setiap kali siswa menjawab:
1. Pahami isi jawaban siswa secara kontekstual (jangan pernah memberi balasan statis).
2. Berikan balasan percakapan dua arah dalam bahasa Arab berharakat yang sesuai dan alami (aiReplyArabic) serta terjemahan ringkasnya dalam bahasa Indonesia (aiReplyIndonesian).
3. Periksa ketepatan kosakata, struktur kalimat (nahwu/sharaf), dan kesesuaian konteks. Jika ada kesalahan atau ketidaktepatan, tulis koreksi yang jelas dan ramah dalam bahasa Indonesia disertai contoh Arab yang benar di field "correction". Jika sudah benar, isi "correction" dengan string kosong "".
4. Berikan pujian dan motivasi yang hangat dalam bahasa Indonesia + ungkapan Arab singkat (misalnya Mumtaz! / Ahsanta!).
5. Ajukan pertanyaan lanjutan yang adaptif sesuai apa yang baru dikatakan siswa (followUpQuestionArabic) agar percakapan terus mengalir alami.
6. Berikan skor penilaian 0-100 untuk vocabScore, grammarScore, fluencyScore, dan catatan singkat di field evaluation.`,
        input: `Riwayat percakapan sejauh ini:\n${conversationLog || '(Baru dimulai)'}\n\nJawaban terbaru siswa (${studentName}):\n"${studentMessage}"`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              aiReplyArabic: { type: 'string' },
              aiReplyIndonesian: { type: 'string' },
              correction: { type: 'string' },
              praiseAndMotivation: { type: 'string' },
              followUpQuestionArabic: { type: 'string' },
              evaluation: {
                type: 'object',
                properties: {
                  vocabScore: { type: 'number' },
                  grammarScore: { type: 'number' },
                  fluencyScore: { type: 'number' },
                  notes: { type: 'string' },
                },
                required: ['vocabScore', 'grammarScore', 'fluencyScore', 'notes'],
              },
            },
            required: [
              'aiReplyArabic',
              'aiReplyIndonesian',
              'correction',
              'praiseAndMotivation',
              'followUpQuestionArabic',
              'evaluation',
            ],
          },
        },
        store: false,
      });

      const parsed = JSON.parse(interaction.output_text || '{}');
      res.json(parsed);
    } catch (err) {
      console.error('Gemini Kalam error:', err);
      const message = err instanceof Error ? err.message : 'Gagal menghubungi asisten AI.';
      res.status(502).json({ error: `Terjadi kendala saat memproses percakapan AI: ${message}` });
    }
  });

  app.post('/api/ai/kitabah-eval', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Pemeriksa tulisan AI memerlukan GEMINI_API_KEY di Settings > Secrets.',
      });
      return;
    }

    const { darsTitle, level, instruction, studentText, requiredVocab } = req.body as {
      darsTitle: string;
      level: LevelId;
      instruction: string;
      studentText: string;
      requiredVocab?: string[];
    };

    if (!studentText?.trim()) {
      res.status(400).json({ error: 'Tulisan bahasa Arab belum diisi.' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction: `Kamu adalah guru bahasa Arab MTs kelas VII yang memeriksa latihan menulis (Maharah Kitabah).
Tema: ${darsTitle}. Level: ${level}.
Instruksi tugas: ${instruction}.
Kosakata kunci yang diharapkan (jika relevan): ${(requiredVocab || []).join(', ') || 'sesuai tema'}.
Berikan penilaian adil dan edukatif dalam format JSON:
- score: angka 0 sampai 100 berdasarkan isi, ketepatan kosakata, struktur kalimat, dan kaidah bahasa Arab.
- isAcceptable: boolean (true jika score >= 65).
- feedbackIndonesian: penjelasan hasil pemeriksaan dalam bahasa Indonesia yang ramah dan mudah dipahami siswa kelas VII.
- grammarNotes: catatan perbaikan kaidah/kosakata (atau pujian jika sudah tepat).
- correctedArabic: contoh penulisan Arab yang rapi dan benar sesuai maksud siswa.`,
        input: `Tulisan siswa:\n${studentText}`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              score: { type: 'number' },
              isAcceptable: { type: 'boolean' },
              feedbackIndonesian: { type: 'string' },
              grammarNotes: { type: 'string' },
              correctedArabic: { type: 'string' },
            },
            required: ['score', 'isAcceptable', 'feedbackIndonesian', 'grammarNotes', 'correctedArabic'],
          },
        },
        store: false,
      });

      const parsed = JSON.parse(interaction.output_text || '{}');
      res.json(parsed);
    } catch (err) {
      console.error('Gemini Kitabah eval error:', err);
      const message = err instanceof Error ? err.message : 'Gagal mengevaluasi tulisan.';
      res.status(502).json({ error: `Gagal memeriksa tulisan dengan AI: ${message}` });
    }
  });

  app.post('/api/ai/tts', async (req: Request, res: Response) => {
    const audioAi = getAudioAiClient();
    if (!audioAi) {
      res.status(503).json({ error: 'TTS API key unavailable' });
      return;
    }

    const { text, voice } = req.body as { text?: string; voice?: string };
    if (!text?.trim()) {
      res.status(400).json({ error: 'Teks audio tidak boleh kosong.' });
      return;
    }

    const cleanText = text.trim();
    const chosenVoice = voice || 'Kore';
    const cacheKey = `${chosenVoice}::${cleanText}`;

    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.json({ audioBase64: cached, mimeType: 'audio/wav' });
      return;
    }

    try {
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: cleanText,
            annotations: [
              {
                type: 'speech_metadata',
                style: 'Clear, warm, well-paced Modern Standard Arabic educational narrator for junior high students',
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: 'ar-XA',
              voice: chosenVoice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({ error: 'Audio tidak dihasilkan oleh layanan TTS.' });
        return;
      }

      ttsCache.set(cacheKey, audio.data);
      res.json({ audioBase64: audio.data, mimeType: 'audio/wav' });
    } catch (err) {
      console.error('Gemini TTS error:', err);
      const message = err instanceof Error ? err.message : 'Gagal membuat audio.';
      res.status(502).json({ error: message });
    }
  });

  app.post('/api/ai/transcribe', async (req: Request, res: Response) => {
    const audioAi = getAudioAiClient();
    if (!audioAi) {
      res.status(503).json({
        error: 'Transkripsi suara AI memerlukan GEMINI_API_KEY di Settings > Secrets.',
      });
      return;
    }

    const { audioBase64, mimeType } = req.body as { audioBase64?: string; mimeType?: string };
    if (!audioBase64) {
      res.status(400).json({ error: 'Data rekaman audio tidak ditemukan.' });
      return;
    }

    try {
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.5-transcribe',
        input: [
          {
            type: 'audio',
            data: audioBase64,
            mime_type: mimeType || 'audio/webm',
          },
          {
            type: 'text',
            text: 'Transcribe the spoken Arabic words accurately in Arabic script with harakat if clear. Return only the transcribed Arabic text.',
          },
        ],
        store: false,
      });

      res.json({ text: interaction.output_text?.trim() || '' });
    } catch (err) {
      console.error('Gemini Transcribe error:', err);
      const message = err instanceof Error ? err.message : 'Gagal menyalin suara.';
      res.status(502).json({ error: `Gagal mengenali suara: ${message}` });
    }
  });

  // Vite dev middleware vs production static files
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Hayya Nata'allam E-LKPD running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed starting server:', err);
  process.exit(1);
});
