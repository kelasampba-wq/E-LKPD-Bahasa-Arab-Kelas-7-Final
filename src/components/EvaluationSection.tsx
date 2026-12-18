import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  CloudCheck,
  CloudOff,
  FileText,
  Headphones,
  Keyboard,
  Loader2,
  Mic,
  MicOff,
  PenTool,
  RefreshCw,
  RotateCcw,
  Save,
  Send,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { LEVEL_THEMES } from '../data/curriculum';
import { EVAL_SPECS } from '../data/evalData';
import type {
  AccumulatedEvaluationSummary,
  DarsId,
  EvaluationDraftPayload,
  EvaluationSubmissionRecord,
  KalamEvalResponseItem,
  KitabahEvalResponseItem,
  LevelId,
  SpreadsheetSyncState,
  StudentProgressRecord,
} from '../types/elkpd';
import { ArabicAudioPlayer } from './ArabicAudioPlayer';
import { VirtualArabicKeyboard } from './VirtualArabicKeyboard';

interface EvaluationSectionProps {
  darsId: DarsId;
  darsTitleIndonesian: string;
  level: LevelId;
  studentId: string;
  studentToken: string | null;
  onEvaluationCompleted: (
    evaluation: EvaluationSubmissionRecord,
    updatedStudentRecord?: StudentProgressRecord
  ) => void;
  onDirtyChange: (dirty: boolean) => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const createSubmissionId = (studentId: string, darsId: DarsId) =>
  `eval_${darsId}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}_${studentId.slice(0, 8)}`;

export const EvaluationSection: React.FC<EvaluationSectionProps> = ({
  darsId,
  darsTitleIndonesian,
  level,
  studentId,
  studentToken,
  onEvaluationCompleted,
  onDirtyChange,
}) => {
  const spec = EVAL_SPECS[darsId][level];
  const levelTheme = LEVEL_THEMES[level];
  const localDraftKey = `elkpd_eval_draft_v2_${studentId}_${level}_${darsId}`;

  const [istimaAnswers, setIstimaAnswers] = useState<Record<string, string>>({});
  const [qiraahAnswers, setQiraahAnswers] = useState<Record<string, string>>({});
  const [kalamAnswers, setKalamAnswers] = useState<Record<string, KalamEvalResponseItem>>({});
  const [kitabahAnswers, setKitabahAnswers] = useState<Record<string, KitabahEvalResponseItem>>({});

  const [activeKeyboardId, setActiveKeyboardId] = useState<string | null>(null);
  const [recordingQuestionId, setRecordingQuestionId] = useState<string | null>(null);
  const [transcribingQuestionId, setTranscribingQuestionId] = useState<string | null>(null);
  const [micNotices, setMicNotices] = useState<Record<string, string>>({});

  const [loadingInitial, setLoadingInitial] = useState(true);
  const [savingDraft, setSavingDraft] = useState(false);
  const [draftNotice, setDraftNotice] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [completedEval, setCompletedEval] = useState<EvaluationSubmissionRecord | null>(null);
  const [levelSummary, setLevelSummary] = useState<AccumulatedEvaluationSummary | null>(null);
  const [spreadsheetState, setSpreadsheetState] = useState<SpreadsheetSyncState>('connected');
  const [spreadsheetMessage, setSpreadsheetMessage] = useState<string>(
    'Memeriksa koneksi Google Spreadsheet...'
  );
  const [retryingSync, setRetryingSync] = useState(false);

  const pendingSubmissionIdRef = useRef<string>(createSubmissionId(studentId, darsId));
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Check Spreadsheet probe + load draft or prior completed evaluation
  useEffect(() => {
    let cancelled = false;
    setLoadingInitial(true);
    setDraftNotice(null);
    setValidationError(null);
    setSubmitError(null);
    setCompletedEval(null);
    pendingSubmissionIdRef.current = createSubmissionId(studentId, darsId);

    const headers: Record<string, string> = {};
    if (studentToken) {
      headers.Authorization = `Bearer ${studentToken}`;
    }

    const loadAll = async () => {
      // 1. Check spreadsheet status
      try {
        const spRes = await fetch('/api/spreadsheet/status');
        if (spRes.ok) {
          const spData = (await spRes.json()) as {
            connected: boolean;
            httpStatus?: number;
            message: string;
          };
          if (!cancelled) {
            setSpreadsheetState(spData.connected ? 'connected' : 'failed');
            setSpreadsheetMessage(spData.message);
          }
        }
      } catch {
        if (!cancelled) {
          setSpreadsheetState('failed');
          setSpreadsheetMessage('Tidak dapat memeriksa endpoint Google Spreadsheet.');
        }
      }

      // 2. Load student's completed evaluations and server draft
      if (studentToken) {
        try {
          const [evRes, draftRes] = await Promise.all([
            fetch('/api/student/evaluations', { headers }),
            fetch(`/api/evaluation/draft?darsId=${darsId}&level=${level}`, { headers }),
          ]);

          if (evRes.ok) {
            const evData = (await evRes.json()) as {
              completed?: EvaluationSubmissionRecord[];
              accumulatedSummaries?: AccumulatedEvaluationSummary[];
            };
            const matchingSummary = (evData.accumulatedSummaries || []).find(
              (s) => s.level === level
            );
            if (!cancelled && matchingSummary) {
              setLevelSummary(matchingSummary);
            }
            const matching = (evData.completed || [])
              .filter((e) => e.darsId === darsId && e.level === level)
              .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())[0];
            if (!cancelled && matching) {
              setCompletedEval(matching);
              setSpreadsheetState(matching.spreadsheetSync.state);
              setSpreadsheetMessage(matching.spreadsheetSync.message);
            }
          }

          if (draftRes.ok) {
            const draftData = (await draftRes.json()) as { draft?: EvaluationDraftPayload | null };
            if (!cancelled && draftData.draft) {
              setIstimaAnswers(draftData.draft.istimaAnswers || {});
              setQiraahAnswers(draftData.draft.qiraahAnswers || {});
              setKalamAnswers(draftData.draft.kalamAnswers || {});
              setKitabahAnswers(draftData.draft.kitabahAnswers || {});
              setDraftNotice(
                `Draf terakhir dimuat (${new Date(draftData.draft.updatedAt).toLocaleString('id-ID')}) — Status: BELUM SELESAI`
              );
              setLoadingInitial(false);
              return;
            }
          }
        } catch {
          // fall back to localStorage draft
        }
      }

      // Local backup draft
      try {
        const rawLocal = localStorage.getItem(localDraftKey);
        if (!cancelled && rawLocal) {
          const parsed = JSON.parse(rawLocal) as EvaluationDraftPayload;
          setIstimaAnswers(parsed.istimaAnswers || {});
          setQiraahAnswers(parsed.qiraahAnswers || {});
          setKalamAnswers(parsed.kalamAnswers || {});
          setKitabahAnswers(parsed.kitabahAnswers || {});
          setDraftNotice(
            `Draf lokal dimuat (${new Date(parsed.updatedAt).toLocaleString('id-ID')}) — Status: BELUM SELESAI`
          );
        } else if (!cancelled) {
          setIstimaAnswers({});
          setQiraahAnswers({});
          setKalamAnswers({});
          setKitabahAnswers({});
        }
      } catch {
        // ignore corrupted local storage
      } finally {
        if (!cancelled) setLoadingInitial(false);
      }
    };

    void loadAll();

    return () => {
      cancelled = true;
    };
  }, [darsId, level, studentId, studentToken, localDraftKey]);

  const countAnswered = () => {
    const iCount = spec.istima.filter((q) => Boolean(istimaAnswers[q.id]?.trim())).length;
    const qCount = spec.qiraah.questions.filter((q) => Boolean(qiraahAnswers[q.id]?.trim())).length;
    const kaCount = spec.kalam.filter((q) => Boolean(kalamAnswers[q.id]?.responseArabic?.trim())).length;
    const kiCount = spec.kitabah.filter((q) => Boolean(kitabahAnswers[q.id]?.responseArabic?.trim())).length;
    return {
      istima: iCount,
      qiraah: qCount,
      kalam: kaCount,
      kitabah: kiCount,
      total: iCount + qCount + kaCount + kiCount,
    };
  };

  const getMissingList = (): string[] => {
    const missing: string[] = [];
    spec.istima.forEach((q, idx) => {
      if (!istimaAnswers[q.id]?.trim()) missing.push(`Istima' No. ${idx + 1}`);
    });
    spec.qiraah.questions.forEach((q, idx) => {
      if (!qiraahAnswers[q.id]?.trim()) missing.push(`Qira'ah No. ${idx + 6}`);
    });
    spec.kalam.forEach((q, idx) => {
      if (!kalamAnswers[q.id]?.responseArabic?.trim()) missing.push(`Kalam No. ${idx + 11}`);
    });
    spec.kitabah.forEach((q, idx) => {
      if (!kitabahAnswers[q.id]?.responseArabic?.trim()) missing.push(`Kitabah No. ${idx + 13}`);
    });
    return missing;
  };

  const markDirty = () => {
    onDirtyChange(true);
    setValidationError(null);
    setSubmitError(null);
  };

  // Save draft ("SIMPAN SEMENTARA")
  const handleSaveDraft = async () => {
    setSavingDraft(true);
    setDraftNotice(null);
    const payload: EvaluationDraftPayload = {
      darsId,
      level,
      istimaAnswers,
      qiraahAnswers,
      kalamAnswers,
      kitabahAnswers,
      updatedAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(localDraftKey, JSON.stringify(payload));
    } catch {
      // ignore localStorage quota error
    }

    try {
      if (studentToken) {
        const res = await fetch('/api/evaluation/draft', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${studentToken}`,
          },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          throw new Error('Gagal menyimpan draf ke server.');
        }
      }
      onDirtyChange(false);
      setDraftNotice(
        `Jawaban sementara tersimpan (${new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        })}) · Status pengerjaan: BELUM SELESAI`
      );
    } catch {
      setDraftNotice(
        'Tersimpan di perangkat lokal (BELUM SELESAI). Pastikan koneksi aktif saat mengirim final.'
      );
    } finally {
      setSavingDraft(false);
    }
  };

  // Microphone recording for Kalam items
  const stopMic = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecordingQuestionId(null);
  };

  const handleToggleKalamMic = async (questionId: string) => {
    if (recordingQuestionId === questionId) {
      stopMic();
      return;
    }
    if (recordingQuestionId) {
      stopMic();
    }

    setMicNotices((prev) => ({ ...prev, [questionId]: '' }));

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (SpeechRec) {
      try {
        const rec = new SpeechRec();
        rec.lang = 'ar-SA';
        rec.interimResults = false;
        rec.maxAlternatives = 1;

        rec.onresult = (event) => {
          const transcript = (event.results?.[0]?.[0]?.transcript || '').trim();
          if (transcript) {
            setKalamAnswers((prev) => {
              const prevText = prev[questionId]?.responseArabic?.trim() || '';
              return {
                ...prev,
                [questionId]: {
                  questionId,
                  responseArabic: prevText ? `${prevText} ${transcript}` : transcript,
                  method: 'speech',
                },
              };
            });
            markDirty();
            setMicNotices((prev) => ({
              ...prev,
              [questionId]: 'Suara Arab berhasil direkam dan ditranskripsi.',
            }));
          }
        };

        rec.onerror = (event) => {
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            setMicNotices((prev) => ({
              ...prev,
              [questionId]:
                'Izin mikrofon ditolak browser. Gunakan alternatif jawaban tertulis Arab di bawah.',
            }));
          } else {
            setMicNotices((prev) => ({
              ...prev,
              [questionId]:
                'Suara belum terdengar jelas. Silakan ulangi atau gunakan kolom jawaban tertulis Arab.',
            }));
          }
          setRecordingQuestionId(null);
        };

        rec.onend = () => {
          setRecordingQuestionId(null);
        };

        recognitionRef.current = rec;
        rec.start();
        setRecordingQuestionId(questionId);
        setMicNotices((prev) => ({
          ...prev,
          [questionId]: 'Sedang mendengarkan suara Arabmu... Ucapkan jawaban dengan jelas.',
        }));
        return;
      } catch {
        // Fall through to MediaRecorder + /api/ai/transcribe
      }
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setMicNotices((prev) => ({
        ...prev,
        [questionId]:
          'Browser tidak mendukung Speech Recognition/mikrofon. Silakan ketik jawaban Arab (ditandai sebagai jawaban tertulis).',
      }));
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 250) return;
        setTranscribingQuestionId(questionId);
        try {
          const reader = new FileReader();
          const base64: string = await new Promise((resolve, reject) => {
            reader.onloadend = () => resolve(String(reader.result || '').split(',')[1] || '');
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });

          const res = await fetch('/api/ai/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audioBase64: base64, mimeType: blob.type || 'audio/webm' }),
          });
          const data = (await res.json()) as { text?: string; error?: string };
          if (!res.ok) throw new Error(data.error || 'Gagal menyalin suara.');
          if (data.text) {
            setKalamAnswers((prev) => {
              const prevText = prev[questionId]?.responseArabic?.trim() || '';
              return {
                ...prev,
                [questionId]: {
                  questionId,
                  responseArabic: prevText ? `${prevText} ${data.text}` : data.text!,
                  method: 'speech',
                },
              };
            });
            markDirty();
            setMicNotices((prev) => ({
              ...prev,
              [questionId]: 'Rekaman suara berhasil disalin ke teks Arab.',
            }));
          }
        } catch (err) {
          setMicNotices((prev) => ({
            ...prev,
            [questionId]:
              err instanceof Error
                ? `${err.message} Gunakan kolom tertulis jika perlu.`
                : 'Gagal menyalin rekaman suara.',
          }));
        } finally {
          setTranscribingQuestionId(null);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecordingQuestionId(questionId);
      setMicNotices((prev) => ({
        ...prev,
        [questionId]: 'Merekam suara... Tekan "Hentikan Rekam" jika sudah selesai berbicara.',
      }));
    } catch {
      setMicNotices((prev) => ({
        ...prev,
        [questionId]:
          'Mikrofon tidak dapat diakses. Silakan ketik jawaban bahasa Arab pada kolom alternatif di bawah.',
      }));
    }
  };

  // Validate before opening confirmation dialog
  const handlePreSubmitCheck = () => {
    const missing = getMissingList();
    if (missing.length > 0) {
      setValidationError(
        `Masih ada ${missing.length} soal yang belum diisi: ${missing.join(', ')}. Lengkapi seluruh 14 soal sebelum mengirim.`
      );
      return;
    }
    setValidationError(null);
    setConfirmOpen(true);
  };

  // Submit 14-question evaluation ("SELESAI DAN KIRIM JAWABAN")
  const handleConfirmSubmit = async () => {
    if (submitting) return;
    if (!studentToken) {
      setSubmitError('Sesi siswa belum aktif di server. Muat ulang halaman atau login ulang.');
      setConfirmOpen(false);
      return;
    }

    setConfirmOpen(false);
    setSubmitting(true);
    setSubmitError(null);
    setSpreadsheetState('sending');
    setSpreadsheetMessage('Sedang menilai jawaban AI dan mengirim ke Google Spreadsheet...');

    try {
      const res = await fetch('/api/evaluation/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${studentToken}`,
        },
        body: JSON.stringify({
          submissionId: pendingSubmissionIdRef.current,
          darsId,
          level,
          istimaAnswers,
          qiraahAnswers,
          kalamAnswers,
          kitabahAnswers,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        evaluation?: EvaluationSubmissionRecord;
        levelSummary?: AccumulatedEvaluationSummary | null;
        studentRecord?: StudentProgressRecord;
        error?: string;
      };

      if (!res.ok || !data.evaluation) {
        throw new Error(data.error || 'Gagal mengirim evaluasi ke server.');
      }

      try {
        localStorage.removeItem(localDraftKey);
      } catch {
        // ignore
      }

      onDirtyChange(false);
      setCompletedEval(data.evaluation);
      if (data.levelSummary !== undefined) setLevelSummary(data.levelSummary);
      setSpreadsheetState(data.evaluation.spreadsheetSync.state);
      setSpreadsheetMessage(data.evaluation.spreadsheetSync.message);
      onEvaluationCompleted(data.evaluation, data.studentRecord);
    } catch (err) {
      setSpreadsheetState('failed');
      setSpreadsheetMessage(
        err instanceof Error ? err.message : 'Terjadi kendala saat memproses evaluasi.'
      );
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Gagal mengirim evaluasi. Jawabanmu aman — silakan coba kirim kembali.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Retry failed Google Spreadsheet sync
  const handleRetrySpreadsheetSync = async () => {
    if (!completedEval || !studentToken || retryingSync) return;
    setRetryingSync(true);
    setSpreadsheetState('sending');
    setSpreadsheetMessage('Mengirim ulang rekap evaluasi ke Google Spreadsheet...');

    try {
      const res = await fetch('/api/evaluation/retry-sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${studentToken}`,
        },
        body: JSON.stringify({ submissionId: completedEval.submissionId, level }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        evaluation?: EvaluationSubmissionRecord;
        levelSummary?: AccumulatedEvaluationSummary | null;
        error?: string;
      };

      if (data.levelSummary !== undefined) setLevelSummary(data.levelSummary);
      if (data.evaluation) {
        setCompletedEval(data.evaluation);
        setSpreadsheetState(data.evaluation.spreadsheetSync.state);
        setSpreadsheetMessage(data.evaluation.spreadsheetSync.message);
        onEvaluationCompleted(data.evaluation);
      } else {
        throw new Error(data.error || 'Gagal mengirim ulang.');
      }
    } catch (err) {
      setSpreadsheetState('failed');
      setSpreadsheetMessage(err instanceof Error ? err.message : 'Gagal mengirim ulang ke Spreadsheet.');
    } finally {
      setRetryingSync(false);
    }
  };

  const handleStartRetake = () => {
    pendingSubmissionIdRef.current = createSubmissionId(studentId, darsId);
    setCompletedEval(null);
    setValidationError(null);
    setSubmitError(null);
    setDraftNotice(null);
  };

  const answered = countAnswered();

  const renderSpreadsheetBadge = () => {
    if (spreadsheetState === 'sending') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          <span>Sending</span>
        </span>
      );
    }
    if (spreadsheetState === 'saved') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
          <CloudCheck className="h-3.5 w-3.5" />
          <span>Saved successfully</span>
        </span>
      );
    }
    if (spreadsheetState === 'pending_complete') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Menunggu 3 DARS Selesai</span>
        </span>
      );
    }
    if (spreadsheetState === 'connected') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800">
          <CloudCheck className="h-3.5 w-3.5" />
          <span>Connected</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800">
        <CloudOff className="h-3.5 w-3.5" />
        <span>Failed to save</span>
      </span>
    );
  };

  if (loadingInitial) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-8 flex items-center justify-center gap-3 text-sm text-slate-600">
        <Loader2 className="h-5 w-5 animate-spin text-sky-600" />
        <span>Memuat soal evaluasi 4 maharah (14 soal)...</span>
      </section>
    );
  }

  // === POST-SUBMISSION RESULT VIEW ===
  if (completedEval) {
    const syncState = completedEval.spreadsheetSync.state;
    const syncSaved = syncState === 'saved';
    const syncPending = syncState === 'pending_complete';

    return (
      <section className="space-y-6">
        {/* Completion or Retry Banner */}
        <div
          className={`animate-celebrate-pop rounded-3xl border p-6 sm:p-8 shadow-xs space-y-5 ${
            syncSaved
              ? 'border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-sky-50'
              : syncPending
              ? 'border-sky-200 bg-gradient-to-br from-sky-50 via-white to-amber-50/40'
              : 'border-amber-200 bg-gradient-to-br from-amber-50 via-white to-rose-50/40'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              {syncSaved ? (
                <>
                  <p className="font-arabic-cairo text-2xl sm:text-3xl font-extrabold text-emerald-800" dir="rtl">
                    أَحْسَنْتَ! لَقَدْ أَكْمَلْتَ التَّقْيِيمَ
                  </p>
                  <h2 className="text-xl font-bold text-slate-900">
                    Selamat! Kamu telah menyelesaikan evaluasi.
                  </h2>
                </>
              ) : (
                <>
                  <p className="font-arabic-cairo text-xl sm:text-2xl font-extrabold text-amber-800" dir="rtl">
                    تَمَّ حِفْظُ النَّتِيجَةِ مَحَلِّيًّا
                  </p>
                  <h2 className="text-xl font-bold text-slate-900">
                    Nilai Evaluasi Sudah Dihitung & Tersimpan di Server Aplikasi
                  </h2>
                </>
              )}
              <p className="text-xs text-slate-600">
                {darsTitleIndonesian} · Level {completedEval.level} · Dikirim pada{' '}
                {new Date(completedEval.submittedAt).toLocaleString('id-ID')}
              </p>
            </div>

            <div className="flex flex-col items-end gap-2">
              {renderSpreadsheetBadge()}
              <span className="text-[11px] font-mono text-slate-400">
                ID: {completedEval.submissionId}
              </span>
            </div>
          </div>

          {/* 4 Maharah Scores + Final Score */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold text-slate-500">Istima&apos; (5 soal)</p>
              <p className="mt-1 text-2xl font-extrabold text-sky-700 tabular-nums">
                {completedEval.scores.istima}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold text-slate-500">Qira&apos;ah (5 soal)</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-700 tabular-nums">
                {completedEval.scores.qiraah}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold text-slate-500">Kalam (2 soal)</p>
              <p className="mt-1 text-2xl font-extrabold text-violet-700 tabular-nums">
                {completedEval.scores.kalam}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold text-slate-500">Kitabah (2 soal)</p>
              <p className="mt-1 text-2xl font-extrabold text-amber-700 tabular-nums">
                {completedEval.scores.kitabah}
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1 rounded-2xl border border-amber-300 bg-amber-50 p-4">
              <p className="text-xs font-bold text-amber-900 flex items-center gap-1">
                <Award className="h-3.5 w-3.5" />
                <span>Nilai Akhir DARS</span>
              </p>
              <p className="mt-1 text-3xl font-black text-slate-900 tabular-nums">
                {completedEval.scores.finalScore}
              </p>
            </div>
          </div>

          {/* Pending 3-DARS completion notice OR Failed Spreadsheet Sync Notice & Retry Button */}
          {syncPending ? (
            <div className="rounded-2xl border border-sky-200 bg-sky-50/90 p-4 flex items-start gap-2.5 text-xs text-sky-900">
              <Sparkles className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">
                  Evaluasi DARS ini selesai ({levelSummary?.completedDarsCount || 1}/3 DARS pada level {completedEval.level}).
                </p>
                <p className="mt-0.5 leading-relaxed">{completedEval.spreadsheetSync.message}</p>
              </div>
            </div>
          ) : !syncSaved ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50/90 p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-2.5 text-xs text-rose-900 max-w-2xl">
                <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Sinkronisasi ke Google Spreadsheet gagal ({completedEval.spreadsheetSync.httpStatus || 'Error'}):</p>
                  <p className="mt-0.5 leading-relaxed">{completedEval.spreadsheetSync.message}</p>
                  <p className="mt-1 text-rose-700">
                    Nilai dan seluruh jawabanmu tetap aman tersimpan di server aplikasi.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRetrySpreadsheetSync}
                disabled={retryingSync}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-rose-700 disabled:opacity-60"
              >
                {retryingSync ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
                <span>Coba Kirim Kembali ke Spreadsheet</span>
              </button>
            </div>
          ) : levelSummary?.allCompleted && levelSummary.accumulatedFinalScore !== null ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/90 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-emerald-900">
              <div>
                <p className="font-bold">
                  Seluruh 3 DARS pada level {completedEval.level} telah selesai &amp; tercatat di Google Spreadsheet!
                </p>
                <p className="mt-0.5">
                  Akumulasi 4 Maharah (25% × 4): Istima&apos; {levelSummary.istimaAccum} · Kalam {levelSummary.kalamAccum} · Qira&apos;ah {levelSummary.qiraahAccum} · Kitabah {levelSummary.kitabahAccum}
                </p>
              </div>
              <span className="rounded-xl bg-white border border-emerald-200 px-3.5 py-2 text-sm font-black text-emerald-800 tabular-nums">
                Nilai Akumulasi: {levelSummary.accumulatedFinalScore}/100
              </span>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs text-slate-600">
              <span className="font-semibold">Metode Penilaian:</span> {completedEval.gradingMethod}
            </p>
            <button
              type="button"
              onClick={handleStartRetake}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Kerjakan Ulang Evaluasi (Percobaan Baru)</span>
            </button>
          </div>
        </div>

        {/* Detailed Breakdown */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-6">
          <h3 className="text-base font-bold text-slate-900">Rincian Jawaban & Umpan Balik AI</h3>

          {/* Istima' Breakdown */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-sky-700">
              1. Istima&apos; ({completedEval.scores.istima}/100)
            </h4>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {completedEval.details.istima.map((item, idx) => (
                <div
                  key={item.questionId}
                  className={`rounded-2xl border p-4 text-xs space-y-1.5 ${
                    item.isCorrect
                      ? 'border-emerald-200 bg-emerald-50/40'
                      : 'border-rose-200 bg-rose-50/40'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span>Soal #{idx + 1}</span>
                    {item.isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Benar
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-700">
                        <XCircle className="h-3.5 w-3.5" /> Kurang Tepat
                      </span>
                    )}
                  </div>
                  <p className="font-arabic-naskh text-base text-slate-900" dir="rtl">
                    Jawabanmu: {item.studentAnswer}
                  </p>
                  {!item.isCorrect && (
                    <p className="font-arabic-naskh text-base text-emerald-800 font-bold" dir="rtl">
                      Kunci: {item.correctAnswer}
                    </p>
                  )}
                  <p className="text-slate-600">{item.explanationIndonesian}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Qira'ah Breakdown */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              2. Qira&apos;ah ({completedEval.scores.qiraah}/100)
            </h4>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {completedEval.details.qiraah.map((item, idx) => (
                <div
                  key={item.questionId}
                  className={`rounded-2xl border p-4 text-xs space-y-1.5 ${
                    item.isCorrect
                      ? 'border-emerald-200 bg-emerald-50/40'
                      : 'border-rose-200 bg-rose-50/40'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span>Soal #{idx + 6}</span>
                    {item.isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Benar
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-700">
                        <XCircle className="h-3.5 w-3.5" /> Kurang Tepat
                      </span>
                    )}
                  </div>
                  <p className="font-arabic-naskh text-base text-slate-900" dir="rtl">
                    Jawabanmu: {item.studentAnswer}
                  </p>
                  {!item.isCorrect && (
                    <p className="font-arabic-naskh text-base text-emerald-800 font-bold" dir="rtl">
                      Kunci: {item.correctAnswer}
                    </p>
                  )}
                  <p className="text-slate-600">{item.explanationIndonesian}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Kalam Rubric Breakdown */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-violet-700">
              3. Kalam — Penilaian Rubrik AI ({completedEval.scores.kalam}/100)
            </h4>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {completedEval.details.kalam.map((item, idx) => (
                <div
                  key={item.questionId}
                  className="rounded-2xl border border-violet-200 bg-violet-50/30 p-4 text-xs space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">
                      Tugas Kalam #{idx + 1} · Metode:{' '}
                      {item.method === 'speech' ? 'Mikrofon (Speech)' : 'Tertulis (Fallback)'}
                    </span>
                    <span className="font-extrabold text-violet-800 tabular-nums">
                      Skor: {item.score}/100
                    </span>
                  </div>
                  <p className="font-arabic-naskh text-base text-slate-900 bg-white rounded-xl p-2.5 border border-violet-100" dir="rtl">
                    {item.responseArabic}
                  </p>
                  <div className="grid grid-cols-5 gap-1 text-center text-[11px]">
                    <div className="rounded-lg bg-white p-1.5 border border-slate-100">
                      <span className="block text-slate-400">Ketepatan</span>
                      <span className="font-bold text-slate-800">{item.answerAccuracy}</span>
                    </div>
                    <div className="rounded-lg bg-white p-1.5 border border-slate-100">
                      <span className="block text-slate-400">Kosakata</span>
                      <span className="font-bold text-slate-800">{item.vocabAccuracy}</span>
                    </div>
                    <div className="rounded-lg bg-white p-1.5 border border-slate-100">
                      <span className="block text-slate-400">Struktur</span>
                      <span className="font-bold text-slate-800">{item.sentenceStructure}</span>
                    </div>
                    <div className="rounded-lg bg-white p-1.5 border border-slate-100">
                      <span className="block text-slate-400">Pelafalan</span>
                      <span className="font-bold text-slate-800">{item.pronunciation}</span>
                    </div>
                    <div className="rounded-lg bg-white p-1.5 border border-slate-100">
                      <span className="block text-slate-400">Lancar</span>
                      <span className="font-bold text-slate-800">{item.fluency}</span>
                    </div>
                  </div>
                  <p className="text-slate-700 leading-relaxed">{item.feedbackIndonesian}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Kitabah Rubric Breakdown */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700">
              4. Kitabah — Penilaian Rubrik AI ({completedEval.scores.kitabah}/100)
            </h4>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {completedEval.details.kitabah.map((item, idx) => (
                <div
                  key={item.questionId}
                  className="rounded-2xl border border-amber-200 bg-amber-50/30 p-4 text-xs space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">Tugas Kitabah #{idx + 1}</span>
                    <span className="font-extrabold text-amber-800 tabular-nums">
                      Skor: {item.score}/100
                    </span>
                  </div>
                  <p className="font-arabic-naskh text-base text-slate-900 bg-white rounded-xl p-2.5 border border-amber-100" dir="rtl">
                    {item.responseArabic}
                  </p>
                  <div className="grid grid-cols-5 gap-1 text-center text-[11px]">
                    <div className="rounded-lg bg-white p-1.5 border border-slate-100">
                      <span className="block text-slate-400">Isi</span>
                      <span className="font-bold text-slate-800">{item.contentRelevance}</span>
                    </div>
                    <div className="rounded-lg bg-white p-1.5 border border-slate-100">
                      <span className="block text-slate-400">Kosakata</span>
                      <span className="font-bold text-slate-800">{item.vocabAccuracy}</span>
                    </div>
                    <div className="rounded-lg bg-white p-1.5 border border-slate-100">
                      <span className="block text-slate-400">Struktur</span>
                      <span className="font-bold text-slate-800">{item.sentenceStructure}</span>
                    </div>
                    <div className="rounded-lg bg-white p-1.5 border border-slate-100">
                      <span className="block text-slate-400">Nahwu</span>
                      <span className="font-bold text-slate-800">{item.nahwuSharaf}</span>
                    </div>
                    <div className="rounded-lg bg-white p-1.5 border border-slate-100">
                      <span className="block text-slate-400">Rapi</span>
                      <span className="font-bold text-slate-800">{item.legibility}</span>
                    </div>
                  </div>
                  {item.correctedArabic && (
                    <div className="rounded-xl bg-white p-2 border border-amber-100">
                      <span className="text-[11px] font-semibold text-amber-800">Saran Penulisan:</span>
                      <p className="font-arabic-naskh text-base text-slate-900 mt-0.5" dir="rtl">
                        {item.correctedArabic}
                      </p>
                    </div>
                  )}
                  <p className="text-slate-700 leading-relaxed">{item.feedbackIndonesian}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // === ACTIVE 14-QUESTION EVALUATION FORM ===
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs space-y-8">
      {/* Confirmation Modal */}
      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
                <Send className="h-5 w-5" />
              </div>
              <div>
                <p className="font-arabic-cairo text-lg font-bold text-sky-900" dir="rtl">
                  سَلِّمِ الْإِجَابَاتِ وَاحْسِبِ الدَّرَجَةَ
                </p>
                <h3 className="text-base font-bold text-slate-900">Kirim jawaban dan hitung nilai?</h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  Seluruh 14 soal pada level <span className="font-bold">{level}</span> sudah terisi. Sistem akan menghitung nilai Istima&apos; & Qira&apos;ah, menilai Kalam & Kitabah dengan AI, serta mengirim hasilnya ke Google Spreadsheet.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Periksa Kembali
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmSubmit()}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-bold text-white ${levelTheme.buttonClass}`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Ya, Kirim & Hitung Nilai</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Evaluation Header & Integration Status */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
            <ClipboardCheck className="h-6 w-6" />
          </div>
          <div>
            <p className="font-arabic-cairo text-xl font-extrabold text-sky-900" dir="rtl">
              التَّقْيِيمُ الشَّامِلُ (١٤ سُؤَالًا)
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Evaluasi Akhir 4 Maharah — {darsTitleIndonesian} ({level})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Terdiri dari 14 soal: 5 Istima&apos;, 5 Qira&apos;ah, 2 Kalam, dan 2 Kitabah.
            </p>
          </div>
        </div>

        <div className="flex flex-col items-start sm:items-end gap-1.5">
          {renderSpreadsheetBadge()}
          <span className="text-xs font-semibold text-slate-600 tabular-nums">
            Terisi: {answered.total}/14 soal
          </span>
        </div>
      </div>

      {/* Draft or Spreadsheet informational strip */}
      {draftNotice && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs font-medium text-amber-900">
          <Save className="h-4 w-4 text-amber-600 shrink-0" />
          <span>{draftNotice}</span>
        </div>
      )}

      {/* ========================================================= */}
      {/* BAGIAN 1: EVALUASI ISTIMA' (5 SOAL AUDIO ONLY, ARABIC ONLY) */}
      {/* ========================================================= */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-sky-50/80 border border-sky-200/80 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Headphones className="h-5 w-5 text-sky-700" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Bagian 1: Evaluasi Istima&apos; (5 Soal Audio)
              </h3>
              <p className="text-xs text-slate-600">
                Dengarkan audio bahasa Arab di setiap nomor (dapat diputar ulang), lalu pilih jawaban Arab yang paling tepat.
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-sky-800 tabular-nums">
            {answered.istima}/5 Terisi
          </span>
        </div>

        <div className="space-y-4">
          {spec.istima.map((q, idx) => {
            const selected = istimaAnswers[q.id];
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-sky-600 text-xs font-bold text-white tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-bold text-slate-700">
                      Soal Audio Istima&apos; #{idx + 1} (Teks pertanyaan disembunyikan)
                    </span>
                  </div>
                  <Volume2 className="h-4 w-4 text-sky-500" />
                </div>

                {/* Audio ONLY - never render q.audioScriptArabic text! */}
                <ArabicAudioPlayer text={q.audioScriptArabic} label={`Putar Soal Audio #${idx + 1}`} />

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" dir="rtl">
                  {q.optionsArabic.map((opt) => {
                    const isPicked = selected === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setIstimaAnswers((prev) => ({ ...prev, [q.id]: opt }));
                          markDirty();
                        }}
                        className={`rounded-xl border px-4 py-3 text-right font-arabic-naskh text-lg transition ${
                          isPicked
                            ? 'border-sky-500 bg-sky-100 text-sky-950 font-bold shadow-xs'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ========================================================= */}
      {/* BAGIAN 2: EVALUASI QIRA'AH (5 SOAL BACAAN)               */}
      {/* ========================================================= */}
      <div className="space-y-4 border-t border-slate-100 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-emerald-700" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Bagian 2: Evaluasi Qira&apos;ah (5 Soal Pemahaman Bacaan)
              </h3>
              <p className="text-xs text-slate-600">
                Bacalah teks Arab di bawah ini dengan cermat, lalu jawab 5 pertanyaan berdasarkan isi teks.
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-emerald-800 tabular-nums">
            {answered.qiraah}/5 Terisi
          </span>
        </div>

        {/* Reading Passage Card */}
        <div className="rounded-3xl border border-emerald-200 bg-[#F4FBF7] p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
            <FileText className="h-4 w-4" />
            <span>Teks Qira&apos;ah Evaluasi</span>
          </div>
          <h4 className="font-arabic-cairo text-2xl font-bold text-slate-900 text-right" dir="rtl">
            {spec.qiraah.titleArabic}
          </h4>
          <div className="space-y-2.5" dir="rtl">
            {spec.qiraah.paragraphsArabic.map((para, pIdx) => (
              <p
                key={pIdx}
                className="font-arabic-naskh text-xl leading-[2] text-slate-800 text-right"
              >
                {para}
              </p>
            ))}
          </div>
        </div>

        {/* 5 Qira'ah Questions */}
        <div className="space-y-4">
          {spec.qiraah.questions.map((q, idx) => {
            const selected = qiraahAnswers[q.id];
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5 space-y-3"
              >
                <div>
                  <span className="text-xs font-bold text-emerald-700 tabular-nums">
                    Soal #{idx + 6} (Qira&apos;ah)
                  </span>
                  <p className="mt-1 font-arabic-naskh text-xl font-bold text-slate-900 text-right" dir="rtl">
                    {q.questionArabic}
                  </p>
                  {q.questionIndonesian && (
                    <p className="text-xs text-slate-500 mt-1">{q.questionIndonesian}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" dir="rtl">
                  {q.optionsArabic.map((opt) => {
                    const isPicked = selected === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setQiraahAnswers((prev) => ({ ...prev, [q.id]: opt }));
                          markDirty();
                        }}
                        className={`rounded-xl border px-4 py-3 text-right font-arabic-naskh text-lg transition ${
                          isPicked
                            ? 'border-emerald-500 bg-emerald-100 text-emerald-950 font-bold shadow-xs'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-300'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ========================================================= */}
      {/* BAGIAN 3: EVALUASI KALAM (2 SOAL BERBICARA + FALLBACK)    */}
      {/* ========================================================= */}
      <div className="space-y-4 border-t border-slate-100 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-violet-50/80 border border-violet-200/80 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Mic className="h-5 w-5 text-violet-700" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Bagian 3: Evaluasi Kalam (2 Tugas Berbicara)
              </h3>
              <p className="text-xs text-slate-600">
                Gunakan mikrofon untuk menjawab dalam bahasa Arab (atau ketik jawaban Arab jika mikrofon tidak tersedia). AI menilai ketepatan isi, kosakata, struktur, pelafalan, & kelancaran.
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-violet-800 tabular-nums">
            {answered.kalam}/2 Terisi
          </span>
        </div>

        <div className="space-y-4">
          {spec.kalam.map((q, idx) => {
            const val = kalamAnswers[q.id]?.responseArabic || '';
            const method = kalamAnswers[q.id]?.method || 'text_fallback';
            const isRec = recordingQuestionId === q.id;
            const isTrans = transcribingQuestionId === q.id;
            const notice = micNotices[q.id];
            const kbOpen = activeKeyboardId === `kalam_${q.id}`;

            return (
              <div
                key={q.id}
                className="rounded-2xl border border-violet-200 bg-violet-50/30 p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-violet-700 tabular-nums">
                      Soal #{idx + 11} (Kalam)
                    </span>
                    <p className="text-sm font-semibold text-slate-800 mt-0.5">
                      {q.instructionIndonesian}
                    </p>
                  </div>
                  <span className="rounded-lg border border-violet-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-violet-800">
                    Metode: {method === 'speech' ? 'Mikrofon (Speech)' : 'Tertulis (Fallback)'}
                  </span>
                </div>

                <div className="rounded-xl border border-violet-100 bg-white p-3.5 flex flex-wrap items-center justify-between gap-3">
                  <p className="font-arabic-naskh text-xl font-bold text-slate-900" dir="rtl">
                    {q.promptArabic}
                  </p>
                  <ArabicAudioPlayer text={q.promptArabic} label="Dengar Soal" compact />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleToggleKalamMic(q.id)}
                    disabled={isTrans}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                      isRec
                        ? 'bg-rose-600 text-white animate-pulse'
                        : 'bg-violet-600 text-white hover:bg-violet-700'
                    }`}
                  >
                    {isTrans ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : isRec ? (
                      <MicOff className="h-4 w-4" />
                    ) : (
                      <Mic className="h-4 w-4" />
                    )}
                    <span>
                      {isTrans
                        ? 'Menyalin Suara...'
                        : isRec
                        ? 'Berhenti'
                        : 'Mulai Berbicara'}
                    </span>
                  </button>

                  {val.trim() && (
                    <button
                      type="button"
                      onClick={() => {
                        setKalamAnswers((prev) => ({
                          ...prev,
                          [q.id]: {
                            questionId: q.id,
                            responseArabic: '',
                            method: 'speech',
                          },
                        }));
                        setMicNotices((prev) => ({
                          ...prev,
                          [q.id]: 'Jawaban dikosongkan. Silakan tekan "Mulai Berbicara" atau ketik ulang.',
                        }));
                        markDirty();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Ulangi Jawaban</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setActiveKeyboardId((cur) => (cur === `kalam_${q.id}` ? null : `kalam_${q.id}`))
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Keyboard className="h-4 w-4 text-sky-600" />
                    <span>{kbOpen ? 'Tutup Keyboard Arab' : 'Alternatif Jawaban Tertulis (Keyboard Arab)'}</span>
                  </button>
                </div>

                {notice && <p className="text-xs text-violet-800">{notice}</p>}

                <textarea
                  rows={2}
                  dir="rtl"
                  value={val}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setKalamAnswers((prev) => ({
                      ...prev,
                      [q.id]: {
                        questionId: q.id,
                        responseArabic: nextVal,
                        // If edited manually via keyboard, mark text_fallback unless previously speech and just minor tweak? Better to mark text_fallback when typed directly from empty or edited manually.
                        method: prev[q.id]?.method === 'speech' && nextVal.length >= (prev[q.id]?.responseArabic?.length || 0) - 2 ? 'speech' : 'text_fallback',
                      },
                    }));
                    markDirty();
                  }}
                  placeholder="Hasil rekaman suara atau ketikan jawaban bahasa Arab muncul di sini..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-arabic-naskh text-xl text-slate-900 placeholder:text-slate-400 focus:border-violet-400 focus:outline-none"
                />

                {kbOpen && (
                  <VirtualArabicKeyboard
                    onInsert={(ch) => {
                      setKalamAnswers((prev) => ({
                        ...prev,
                        [q.id]: {
                          questionId: q.id,
                          responseArabic: (prev[q.id]?.responseArabic || '') + ch,
                          method: 'text_fallback',
                        },
                      }));
                      markDirty();
                    }}
                    onBackspace={() => {
                      setKalamAnswers((prev) => ({
                        ...prev,
                        [q.id]: {
                          questionId: q.id,
                          responseArabic: (prev[q.id]?.responseArabic || '').slice(0, -1),
                          method: 'text_fallback',
                        },
                      }));
                      markDirty();
                    }}
                    onClear={() => {
                      setKalamAnswers((prev) => ({
                        ...prev,
                        [q.id]: {
                          questionId: q.id,
                          responseArabic: '',
                          method: 'text_fallback',
                        },
                      }));
                      markDirty();
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ========================================================= */}
      {/* BAGIAN 4: EVALUASI KITABAH (2 SOAL MENULIS RTL)           */}
      {/* ========================================================= */}
      <div className="space-y-4 border-t border-slate-100 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-amber-50/80 border border-amber-200/80 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <PenTool className="h-5 w-5 text-amber-700" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Bagian 4: Evaluasi Kitabah (2 Soal Menulis Bahasa Arab)
              </h3>
              <p className="text-xs text-slate-600">
                Tulislah jawaban bahasa Arab menggunakan arah RTL dan Keyboard Arab Virtual. AI menilai isi, kosakata, struktur, nahwu-sharaf, dan keterbacaan.
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-amber-800 tabular-nums">
            {answered.kitabah}/2 Terisi
          </span>
        </div>

        <div className="space-y-4">
          {spec.kitabah.map((q, idx) => {
            const val = kitabahAnswers[q.id]?.responseArabic || '';
            const kbOpen = activeKeyboardId === `kitabah_${q.id}`;

            return (
              <div
                key={q.id}
                className="rounded-2xl border border-amber-200 bg-amber-50/30 p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-amber-800 tabular-nums">
                      Soal #{idx + 13} (Kitabah)
                    </span>
                    <p className="text-sm font-semibold text-slate-800 mt-0.5">
                      {q.instructionIndonesian}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveKeyboardId((cur) =>
                        cur === `kitabah_${q.id}` ? null : `kitabah_${q.id}`
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-50"
                  >
                    <Keyboard className="h-3.5 w-3.5" />
                    <span>{kbOpen ? 'Tutup Keyboard Arab' : 'Buka Keyboard Arab Virtual'}</span>
                  </button>
                </div>

                {q.promptArabic && (
                  <p
                    className="rounded-xl border border-amber-100 bg-white px-4 py-2.5 font-arabic-naskh text-lg font-bold text-slate-800 text-right"
                    dir="rtl"
                  >
                    {q.promptArabic}
                  </p>
                )}

                <textarea
                  rows={3}
                  dir="rtl"
                  value={val}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setKitabahAnswers((prev) => ({
                      ...prev,
                      [q.id]: {
                        questionId: q.id,
                        responseArabic: nextVal,
                      },
                    }));
                    markDirty();
                  }}
                  placeholder="اُكْتُبْ إِجَابَتَكَ بِاللُّغَةِ الْعَرَبِيَّةِ هُنَا..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-arabic-naskh text-xl text-slate-900 placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
                />

                {kbOpen && (
                  <VirtualArabicKeyboard
                    onInsert={(ch) => {
                      setKitabahAnswers((prev) => ({
                        ...prev,
                        [q.id]: {
                          questionId: q.id,
                          responseArabic: (prev[q.id]?.responseArabic || '') + ch,
                        },
                      }));
                      markDirty();
                    }}
                    onBackspace={() => {
                      setKitabahAnswers((prev) => ({
                        ...prev,
                        [q.id]: {
                          questionId: q.id,
                          responseArabic: (prev[q.id]?.responseArabic || '').slice(0, -1),
                        },
                      }));
                      markDirty();
                    }}
                    onClear={() => {
                      setKitabahAnswers((prev) => ({
                        ...prev,
                        [q.id]: {
                          questionId: q.id,
                          responseArabic: '',
                        },
                      }));
                      markDirty();
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Validation or Submit Error Banner */}
      {(validationError || submitError) && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-xs text-rose-900">
          <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">{validationError ? 'Periksa Soal Belum Terisi' : 'Kendala Pengiriman'}</p>
            <p>{validationError || submitError}</p>
          </div>
        </div>
      )}

      {/* Action Footer: SIMPAN SEMENTARA + سَلِّمِ الْإِجَابَاتِ وَاحْسِبِ الدَّرَجَةَ */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
        <button
          type="button"
          onClick={() => void handleSaveDraft()}
          disabled={savingDraft || submitting}
          className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 transition hover:bg-slate-50 disabled:opacity-60"
        >
          {savingDraft ? (
            <Loader2 className="h-4 w-4 animate-spin text-sky-600" />
          ) : (
            <Save className="h-4 w-4 text-sky-600" />
          )}
          <span>SIMPAN SEMENTARA</span>
        </button>

        <button
          type="button"
          onClick={handlePreSubmitCheck}
          disabled={submitting}
          className={`inline-flex items-center gap-3 rounded-2xl px-6 py-3 text-white shadow-sm transition disabled:opacity-60 ${levelTheme.buttonClass}`}
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm font-bold">AI Sedang Menilai & Mengirim...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-5 w-5 shrink-0" />
              <div className="text-right">
                <span className="block font-arabic-cairo text-base sm:text-lg font-extrabold leading-tight" dir="rtl">
                  سَلِّمِ الْإِجَابَاتِ وَاحْسِبِ الدَّرَجَةَ
                </span>
                <span className="block text-[11px] font-semibold opacity-95 text-left">
                  Kirim jawaban dan hitung nilai
                </span>
              </div>
            </>
          )}
        </button>
      </div>
    </section>
  );
};
