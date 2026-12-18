import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookCheck,
  Bot,
  CheckCircle2,
  Keyboard,
  Loader2,
  MessageCircle,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { KalamTurn, LevelContent, LevelId, MaharahProgress } from '../../types/elkpd';
import { ArabicAudioPlayer } from '../ArabicAudioPlayer';
import { VirtualArabicKeyboard } from '../VirtualArabicKeyboard';

interface KalamSectionProps {
  darsTitle: string;
  studentName: string;
  level: LevelId;
  content: LevelContent['kalam'];
  progress: MaharahProgress;
  onMarkRead: () => void;
  onSubmitExercise: (score: number, answers: Record<string, string>) => void;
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

export const KalamSection: React.FC<KalamSectionProps> = ({
  darsTitle,
  studentName,
  level,
  content,
  progress,
  onMarkRead,
  onSubmitExercise,
  onDirtyChange,
}) => {
  const [turns, setTurns] = useState<KalamTurn[]>([
    {
      role: 'ai',
      arabic: content.aiScenario.aiOpeningArabic,
      indonesian: content.aiScenario.aiOpeningIndonesian,
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [sending, setSending] = useState(false);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [micStatus, setMicStatus] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [autoPlayAiVoice, setAutoPlayAiVoice] = useState(true);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    setTurns([
      {
        role: 'ai',
        arabic: content.aiScenario.aiOpeningArabic,
        indonesian: content.aiScenario.aiOpeningIndonesian,
      },
    ]);
    setInputText('');
    setAiError(null);
    setSavedSuccess(false);
  }, [content.aiScenario]);

  const stopRecording = () => {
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
    setRecording(false);
  };

  const handleToggleMic = async () => {
    setMicStatus(null);
    setAiError(null);

    if (recording) {
      stopRecording();
      return;
    }

    // Check browser SpeechRecognition first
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
          const transcript = event.results?.[0]?.[0]?.transcript || '';
          if (transcript) {
            setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
            onDirtyChange(true);
          }
        };
        rec.onerror = (event) => {
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            setMicStatus(
              'Izin mikrofon belum diberikan. Aktifkan izin mikrofon di browser atau ketik jawaban Arab di kolom bawah.'
            );
          } else {
            setMicStatus(
              'Suara tidak terdeteksi jelas oleh browser. Kamu bisa mencoba lagi atau mengetik jawabanmu.'
            );
          }
          setRecording(false);
        };
        rec.onend = () => {
          setRecording(false);
        };
        recognitionRef.current = rec;
        rec.start();
        setRecording(true);
        setMicStatus('Mendengarkan suara Arabmu... Bicaralah dengan jelas, lalu tekan Stop jika selesai.');
        return;
      } catch {
        // Fall through to MediaRecorder + Gemini Transcribe
      }
    }

    // Fallback: MediaRecorder -> /api/ai/transcribe
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicStatus(
        'Perangkat/browser ini tidak mendukung perekaman mikrofon. Silakan gunakan kolom teks Arab & Keyboard Virtual di bawah.'
      );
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
        if (blob.size < 200) return;
        setTranscribing(true);
        try {
          const reader = new FileReader();
          const base64: string = await new Promise((resolve, reject) => {
            reader.onloadend = () => {
              const res = String(reader.result || '');
              resolve(res.split(',')[1] || '');
            };
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });

          const resp = await fetch('/api/ai/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audioBase64: base64, mimeType: blob.type || 'audio/webm' }),
          });
          const data = (await resp.json()) as { text?: string; error?: string };
          if (!resp.ok) {
            throw new Error(data.error || 'Gagal menyalin rekaman suara.');
          }
          if (data.text) {
            setInputText((prev) => (prev ? `${prev} ${data.text}` : data.text!));
            onDirtyChange(true);
          }
        } catch (err) {
          setMicStatus(err instanceof Error ? err.message : 'Gagal mentranskripsi suara.');
        } finally {
          setTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setMicStatus('Merekam suara Arab... Tekan tombol mikrofon lagi untuk berhenti & menyalin suara.');
    } catch {
      setMicStatus(
        'Izin mikrofon ditolak atau belum diaktifkan. Silakan izinkan mikrofon atau gunakan input teks + Keyboard Arab.'
      );
    }
  };

  const handleSendMessage = async (msgOverride?: string) => {
    const textToSend = (msgOverride ?? inputText).trim();
    if (!textToSend || sending) return;

    setAiError(null);
    setSending(true);
    onDirtyChange(true);

    const updatedTurns: KalamTurn[] = [...turns, { role: 'student', arabic: textToSend }];
    setTurns(updatedTurns);
    if (!msgOverride) setInputText('');

    try {
      const res = await fetch('/api/ai/kalam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          darsTitle,
          level,
          scenario: content.aiScenario.situationIndonesian,
          history: updatedTurns.map((t) => ({ role: t.role, arabic: t.arabic })),
          studentMessage: textToSend,
          studentName,
        }),
      });

      const data = (await res.json()) as {
        aiReplyArabic?: string;
        aiReplyIndonesian?: string;
        correction?: string;
        praiseAndMotivation?: string;
        followUpQuestionArabic?: string;
        evaluation?: {
          vocabScore: number;
          grammarScore: number;
          fluencyScore: number;
          notes: string;
        };
        error?: string;
      };

      if (!res.ok || !data.aiReplyArabic) {
        throw new Error(data.error || 'Asisten AI gagal memberikan respons.');
      }

      const fullArabic = data.followUpQuestionArabic
        ? `${data.aiReplyArabic} ${data.followUpQuestionArabic}`
        : data.aiReplyArabic;

      setTurns((prev) => [
        ...prev,
        {
          role: 'ai',
          arabic: fullArabic,
          indonesian: data.aiReplyIndonesian,
          correction: data.correction || null,
          praise: data.praiseAndMotivation,
          evaluation: data.evaluation,
        },
      ]);
      onMarkRead();
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : 'Gagal terhubung ke teman belajar AI. Periksa koneksi atau pengaturan API.'
      );
    } finally {
      setSending(false);
    }
  };

  const studentTurnsCount = turns.filter((t) => t.role === 'student').length;
  const aiEvaluations = turns.map((t) => t.evaluation).filter(Boolean) as NonNullable<
    KalamTurn['evaluation']
  >[];

  const handleFinishKalam = () => {
    const avgScore = aiEvaluations.length
      ? Math.round(
          aiEvaluations.reduce(
            (sum, e) => sum + (e.vocabScore + e.grammarScore + e.fluencyScore) / 3,
            0
          ) / aiEvaluations.length
        )
      : 80;

    const summaryMap: Record<string, string> = {};
    turns.forEach((t, i) => {
      summaryMap[`turn_${i}`] = `${t.role}: ${t.arabic}`;
    });
    onDirtyChange(false);
    onSubmitExercise(avgScore, summaryMap);
    setSavedSuccess(true);
  };

  const handleRetryLastAnswer = () => {
    if (recording) {
      stopRecording();
    }
    setAiError(null);
    if (inputText.trim()) {
      setInputText('');
      setMicStatus('Jawaban dikosongkan. Tekan "Mulai Berbicara" atau ketik ulang jawabanmu.');
      return;
    }

    // Revert back to just before the latest student turn so student can re-answer without losing earlier turns
    const lastStudentIdx = [...turns].reverse().findIndex((t) => t.role === 'student');
    if (lastStudentIdx !== -1) {
      const actualIdx = turns.length - 1 - lastStudentIdx;
      setTurns(turns.slice(0, actualIdx));
      setMicStatus(
        'Jawaban terakhirmu dibatalkan. Silakan tekan "Mulai Berbicara" untuk mengulangi jawaban.'
      );
      onDirtyChange(actualIdx > 1);
    } else {
      setMicStatus('Belum ada jawaban yang perlu diulang. Silakan tekan "Mulai Berbicara".');
    }
  };

  const handleResetChat = () => {
    if (recording) {
      stopRecording();
    }
    setTurns([
      {
        role: 'ai',
        arabic: content.aiScenario.aiOpeningArabic,
        indonesian: content.aiScenario.aiOpeningIndonesian,
      },
    ]);
    setInputText('');
    setMicStatus(null);
    setAiError(null);
    setSavedSuccess(false);
    onDirtyChange(false);
  };

  return (
    <div className="space-y-8">
      {/* Materi Hiwar */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Materi Berbicara (Al-Hiwar)</h2>
              <p className="text-xs text-slate-500">{content.guideIndonesian}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onMarkRead}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              progress.materialRead
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <BookCheck className="h-4 w-4" />
            <span>{progress.materialRead ? 'Hiwar Sudah Dipelajari' : 'Tandai Sudah Dipelajari'}</span>
          </button>
        </div>

        <div className="rounded-2xl border border-violet-100 bg-violet-50/40 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-arabic-cairo text-xl font-bold text-violet-950" dir="rtl">
              {content.hiwarTitleArabic}
            </h3>
            <ArabicAudioPlayer
              text={content.hiwar.map((h) => h.arabic).join(' ')}
              label="Putar Seluruh Hiwar"
              compact
              onPlayed={onMarkRead}
            />
          </div>

          <div className="space-y-3">
            {content.hiwar.map((line, i) => (
              <div
                key={i}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-white bg-white p-4 shadow-xs"
              >
                <div className="flex items-center gap-2 shrink-0">
                  <ArabicAudioPlayer
                    text={line.arabic}
                    label="Dengar"
                    compact
                    voice={line.gender === 'female' ? 'Kore' : 'Puck'}
                  />
                </div>
                <div className="flex-1 text-right" dir="rtl">
                  <span className="font-arabic-tajawal text-xs font-bold text-violet-700">
                    {line.speaker}:
                  </span>
                  <p className="font-arabic-naskh text-xl font-semibold text-slate-900 mt-0.5">
                    {line.arabic}
                  </p>
                  <p className="text-xs text-slate-500 mt-1" dir="ltr">
                    {line.indonesian}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Helper Vocabulary */}
        <div>
          <h4 className="mb-2.5 text-sm font-bold text-slate-700">Ungkapan & Kosakata Bantuan:</h4>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {content.helperVocab.map((hv) => (
              <div
                key={hv.arabic}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5"
              >
                <span className="text-xs text-slate-600">{hv.indonesian}</span>
                <span className="font-arabic-naskh text-base font-bold text-slate-900" dir="rtl">
                  {hv.arabic}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Adaptive Conversation Practice */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-700">
              <Bot className="h-4 w-4" />
              <span>Latihan Berbicara Interaktif dengan Teman AI</span>
            </div>
            <h3 className="mt-1 text-lg font-bold text-slate-900">{content.aiScenario.titleIndonesian}</h3>
            <p className="mt-0.5 text-sm text-slate-600">{content.aiScenario.situationIndonesian}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoPlayAiVoice((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                autoPlayAiVoice
                  ? 'border-sky-200 bg-sky-50 text-sky-800'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              {autoPlayAiVoice ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span>{autoPlayAiVoice ? 'Suara AI Otomatis: Aktif' : 'Suara AI Otomatis: Nonaktif'}</span>
            </button>
            {progress.exerciseCompleted && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                <span>Sudah Dikerjakan · Nilai: {progress.score}/100</span>
              </span>
            )}
          </div>
        </div>

        {/* Helper phrase starters */}
        <div className="rounded-2xl border border-amber-200/70 bg-amber-50/50 p-4">
          <p className="text-xs font-bold text-amber-900 mb-2">
            Contoh pola ungkapan yang bisa kamu ucapkan/sesuaikan:
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {content.aiScenario.helperPhrases.map((hp) => (
              <button
                key={hp.arabic}
                type="button"
                onClick={() => setInputText(hp.arabic)}
                className="rounded-xl border border-amber-200 bg-white px-3 py-2 text-right transition hover:bg-amber-50"
              >
                <p className="font-arabic-naskh text-sm font-bold text-slate-800" dir="rtl">
                  {hp.arabic}
                </p>
                <p className="text-[11px] text-slate-500 text-left mt-0.5">{hp.indonesian}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Thread */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 max-h-[460px] overflow-y-auto">
          {turns.map((turn, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${turn.role === 'student' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[90%] sm:max-w-[80%] rounded-2xl p-4 shadow-xs ${
                  turn.role === 'student'
                    ? 'bg-sky-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-900'
                }`}
              >
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold opacity-85">
                    {turn.role === 'ai' ? <Bot className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}
                    <span>
                      {turn.role === 'ai' ? content.aiScenario.aiRoleArabic : studentName}
                    </span>
                  </span>
                  {turn.role === 'ai' && (
                    <ArabicAudioPlayer
                      text={turn.arabic}
                      label="Dengar"
                      compact
                      autoPlay={autoPlayAiVoice && idx === turns.length - 1 && idx > 0}
                    />
                  )}
                </div>

                <p className="font-arabic-naskh text-xl leading-relaxed text-right" dir="rtl">
                  {turn.arabic}
                </p>

                {turn.indonesian && (
                  <p className="mt-1.5 text-xs text-slate-500 border-t border-slate-100 pt-1.5">
                    Artinya: {turn.indonesian}
                  </p>
                )}

                {turn.praise && (
                  <div className="mt-2.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-900">
                    <span className="font-bold">Motivasi: </span>
                    {turn.praise}
                  </div>
                )}

                {turn.correction && (
                  <div className="mt-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                    <span className="font-bold">Koreksi & Saran: </span>
                    {turn.correction}
                  </div>
                )}

                {turn.evaluation && (
                  <div className="mt-2 flex flex-wrap gap-3 text-[11px] font-semibold text-slate-600 border-t border-slate-100 pt-2 tabular-nums">
                    <span>Kosakata: {turn.evaluation.vocabScore}/100</span>
                    <span>·</span>
                    <span>Struktur: {turn.evaluation.grammarScore}/100</span>
                    <span>·</span>
                    <span>Kelancaran: {turn.evaluation.fluencyScore}/100</span>
                  </div>
                )}
              </div>
            </div>
          ))}

          {sending && (
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-700">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Teman AI sedang menyimak dan menyiapkan jawaban...</span>
            </div>
          )}
        </div>

        {aiError && (
          <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{aiError}</span>
          </div>
        )}

        {micStatus && (
          <div className="rounded-2xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs font-medium text-sky-900">
            {micStatus}
          </div>
        )}

        {/* Voice + Text Input Controls */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {!recording ? (
              <button
                type="button"
                onClick={() => void handleToggleMic()}
                disabled={sending || transcribing}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm font-bold text-sky-800 transition hover:bg-sky-100 disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {transcribing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Menyalin Suara...</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4" />
                    <span>Mulai Berbicara</span>
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={stopRecording}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white animate-pulse transition hover:bg-rose-700 whitespace-nowrap shrink-0"
              >
                <MicOff className="h-4 w-4" />
                <span>Berhenti</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleRetryLastAnswer}
              disabled={sending || (!inputText.trim() && studentTurnsCount === 0)}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-xs font-bold text-amber-900 transition hover:bg-amber-100 disabled:opacity-45 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Ulangi Jawaban</span>
            </button>

            <button
              type="button"
              onClick={() => setShowKeyboard((s) => !s)}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Keyboard className="h-4 w-4" />
              <span>{showKeyboard ? 'Tutup Keyboard' : 'Keyboard Arab'}</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              dir="rtl"
              value={inputText}
              onChange={(e) => {
                setInputText(e.target.value);
                onDirtyChange(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void handleSendMessage();
                }
              }}
              placeholder="اُكْتُبْ رَدَّكَ بِاللُّغَةِ الْعَرَبِيَّةِ أَوِ اسْتَخْدِمِ الْمِيكْرُوفُونَ..."
              className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 font-arabic-naskh text-lg text-slate-900 focus:border-sky-400 focus:outline-none focus:ring-4 focus:ring-sky-100"
            />

            <button
              type="button"
              onClick={() => void handleSendMessage()}
              disabled={!inputText.trim() || sending}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-sky-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-sky-700 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Send className="h-4 w-4" />
              <span>Lanjutkan Percakapan</span>
            </button>
          </div>

          {showKeyboard && (
            <VirtualArabicKeyboard
              onInsert={(ch) => {
                setInputText((prev) => prev + ch);
                onDirtyChange(true);
              }}
              onBackspace={() => setInputText((prev) => prev.slice(0, -1))}
              onClear={() => setInputText('')}
            />
          )}
        </div>

        {/* Save Kalam Session */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleFinishKalam}
              disabled={studentTurnsCount < 1}
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Selesai & Simpan Nilai Kalam ({studentTurnsCount} giliran)</span>
            </button>
            <button
              type="button"
              onClick={handleResetChat}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Mulai Ulang Dialog</span>
            </button>
          </div>

          {savedSuccess && (
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-bold text-emerald-800 animate-celebrate-pop">
              <Sparkles className="h-4 w-4 text-amber-500" />
              <span>Nilai percakapan Kalam berhasil disimpan!</span>
            </span>
          )}
        </div>
      </section>
    </div>
  );
};
