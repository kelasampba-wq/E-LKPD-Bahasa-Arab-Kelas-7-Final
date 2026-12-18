import React, { useState } from 'react';
import {
  AlertCircle,
  BookCheck,
  CheckCircle2,
  Keyboard,
  Loader2,
  PenTool,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { LevelContent, LevelId, MaharahProgress } from '../../types/elkpd';
import { SafeEducationalImage } from '../SafeEducationalImage';
import { VirtualArabicKeyboard } from '../VirtualArabicKeyboard';

interface KitabahSectionProps {
  darsTitle: string;
  level: LevelId;
  bannerImage: string;
  content: LevelContent['kitabah'];
  progress: MaharahProgress;
  onMarkRead: () => void;
  onSubmitExercise: (score: number, answers: Record<string, string>) => void;
  onDirtyChange: (dirty: boolean) => void;
}

interface AiKitabahFeedback {
  score: number;
  isAcceptable: boolean;
  feedbackIndonesian: string;
  grammarNotes: string;
  correctedArabic: string;
}

function normalizeArabic(text: string): string {
  return text
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[.,،؟!]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export const KitabahSection: React.FC<KitabahSectionProps> = ({
  darsTitle,
  level,
  bannerImage,
  content,
  progress,
  onMarkRead,
  onSubmitExercise,
  onDirtyChange,
}) => {
  const [answers, setAnswers] = useState<Record<string, string>>(progress.answers || {});
  const [activeTaskId, setActiveTaskId] = useState<string>(content.tasks[0]?.id || '');
  const [showKeyboard, setShowKeyboard] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [localFeedback, setLocalFeedback] = useState<
    Record<string, { score: number; message: string; sample: string; aiDetail?: AiKitabahFeedback }>
  >({});
  const [evalError, setEvalError] = useState<string | null>(null);
  const [submittedAll, setSubmittedAll] = useState(false);

  const handleUpdateAnswer = (taskId: string, val: string) => {
    setAnswers((prev) => {
      onDirtyChange(true);
      return { ...prev, [taskId]: val };
    });
  };

  const handlePickScrambledWord = (taskId: string, word: string) => {
    const current = (answers[taskId] || '').trim();
    const next = current ? `${current} ${word}` : word;
    handleUpdateAnswer(taskId, next);
  };

  const handleEvaluateAll = async () => {
    setEvaluating(true);
    setEvalError(null);
    const results: Record<
      string,
      { score: number; message: string; sample: string; aiDetail?: AiKitabahFeedback }
    > = {};

    try {
      for (const task of content.tasks) {
        const userAns = (answers[task.id] || '').trim();
        if (!userAns) {
          results[task.id] = {
            score: 0,
            message: 'Belum ada tulisan yang diisi.',
            sample: task.sampleAnswerArabic,
          };
          continue;
        }

        if (task.taskType === 'copy' || task.taskType === 'order_words') {
          const normUser = normalizeArabic(userAns);
          const normExpected = normalizeArabic(task.sampleAnswerArabic);
          const exact = normUser === normExpected;
          // Partial similarity check
          const expectedWords = normExpected.split(' ');
          const matchedWords = expectedWords.filter((w) => normUser.includes(w)).length;
          const score = exact ? 100 : Math.round((matchedWords / expectedWords.length) * 85);
          results[task.id] = {
            score,
            message: exact
              ? 'Sempurna! Susunan huruf dan kata bahasa Arab sudah tepat.'
              : 'Sebagian kata sudah benar. Perhatikan kembali urutan dan ejaan contoh di bawah.',
            sample: task.sampleAnswerArabic,
          };
        } else {
          // Use Gemini AI evaluation for fill_blank, sentence_picture, complete_paragraph, write_paragraph
          const res = await fetch('/api/ai/kitabah-eval', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              darsTitle,
              level,
              instruction: task.instructionIndonesian,
              studentText: userAns,
              requiredVocab: task.requiredVocab,
            }),
          });
          const data = (await res.json()) as AiKitabahFeedback & { error?: string };
          if (!res.ok) {
            throw new Error(data.error || 'Gagal mengevaluasi tulisan dengan AI.');
          }
          results[task.id] = {
            score: Math.max(0, Math.min(100, Math.round(data.score))),
            message: data.feedbackIndonesian,
            sample: data.correctedArabic || task.sampleAnswerArabic,
            aiDetail: data,
          };
        }
      }

      setLocalFeedback(results);
      const scores = Object.values(results).map((r) => r.score);
      const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
      setSubmittedAll(true);
      onDirtyChange(false);
      onSubmitExercise(avg, answers);
    } catch (err) {
      setEvalError(err instanceof Error ? err.message : 'Terjadi kesalahan saat memeriksa tulisan.');
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Materi Kitabah */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
              <PenTool className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Materi Menulis (Maharah Kitabah)</h2>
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
            <span>{progress.materialRead ? 'Contoh Sudah Dipelajari' : 'Tandai Sudah Dipelajari'}</span>
          </button>
        </div>

        <div className="space-y-3">
          {content.examples.map((ex, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-amber-200/70 bg-amber-50/40 p-4 sm:p-5 space-y-2"
            >
              <p className="font-arabic-naskh text-xl sm:text-2xl font-bold text-slate-900 text-right leading-loose" dir="rtl">
                {ex.arabic}
              </p>
              <p className="text-sm font-medium text-slate-700">{ex.indonesian}</p>
              <p className="text-xs text-amber-900 bg-white/80 rounded-xl px-3 py-2 border border-amber-100">
                Catatan Kaidah: {ex.noteIndonesian}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Latihan Menulis RTL + Virtual Arabic Keyboard */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Latihan Menulis Bahasa Arab (RTL)</h2>
            <p className="text-xs text-slate-500">
              Klik kotak tugas yang ingin dikerjakan. Gunakan Keyboard Arab Virtual di bawah jika perangkatmu belum memiliki keyboard Arab.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {progress.exerciseCompleted && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                <span>Nilai: {progress.score}/100</span>
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowKeyboard((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Keyboard className="h-4 w-4 text-sky-600" />
              <span>{showKeyboard ? 'Sembunyikan Keyboard' : 'Tampilkan Keyboard Arab'}</span>
            </button>
          </div>
        </div>

        <div className="space-y-5">
          {content.tasks.map((task, idx) => {
            const val = answers[task.id] || '';
            const fb = localFeedback[task.id];
            const isActive = activeTaskId === task.id;

            return (
              <div
                key={task.id}
                onClick={() => setActiveTaskId(task.id)}
                className={`rounded-2xl border p-5 transition space-y-3 ${
                  isActive
                    ? 'border-sky-300 bg-sky-50/25 ring-2 ring-sky-100'
                    : 'border-slate-200 bg-slate-50/30'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-sky-700">Tugas Menulis #{idx + 1}</span>
                  {isActive && (
                    <span className="text-[11px] font-semibold text-sky-600">
                      Keyboard Arab aktif pada tugas ini
                    </span>
                  )}
                </div>

                <p className="text-sm font-semibold text-slate-800">{task.instructionIndonesian}</p>

                {task.promptArabic && (
                  <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-right">
                    <p className="font-arabic-naskh text-xl font-bold text-slate-900" dir="rtl">
                      {task.promptArabic}
                    </p>
                  </div>
                )}

                {task.taskType === 'sentence_picture' && (
                  <div className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl border border-slate-200 bg-white p-3">
                    <SafeEducationalImage
                      src={bannerImage}
                      alt={task.pictureCaptionIndonesian || 'Ilustrasi tugas menulis'}
                      fallbackLabel="Ilustrasi Menulis"
                      className="h-28 w-40 rounded-xl object-cover shrink-0"
                    />
                    <p className="text-xs text-slate-600">{task.pictureCaptionIndonesian}</p>
                  </div>
                )}

                {task.taskType === 'order_words' && task.scrambledWords && (
                  <div className="space-y-2">
                    <p className="text-xs text-slate-500">
                      Klik kata-kata berikut secara berurutan untuk menyusunnya:
                    </p>
                    <div className="flex flex-wrap gap-2 justify-end" dir="rtl">
                      {task.scrambledWords.map((w, wIdx) => (
                        <button
                          key={`${w}-${wIdx}`}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveTaskId(task.id);
                            handlePickScrambledWord(task.id, w);
                          }}
                          className="rounded-xl border border-sky-200 bg-white px-3.5 py-2 font-arabic-naskh text-lg font-bold text-sky-900 shadow-xs transition hover:bg-sky-50 active:scale-95"
                        >
                          {w}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleUpdateAnswer(task.id, '');
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                        dir="ltr"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Kosongkan</span>
                      </button>
                    </div>
                  </div>
                )}

                {task.requiredVocab && task.requiredVocab.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <span>Kosakata acuan:</span>
                    {task.requiredVocab.map((rv) => (
                      <span key={rv} className="font-arabic-naskh font-bold text-sky-800" dir="rtl">
                        {rv}
                      </span>
                    ))}
                  </div>
                )}

                <textarea
                  rows={task.taskType === 'write_paragraph' ? 4 : 2}
                  dir="rtl"
                  value={val}
                  onFocus={() => setActiveTaskId(task.id)}
                  onChange={(e) => handleUpdateAnswer(task.id, e.target.value)}
                  placeholder="اُكْتُبْ إِجَابَتَكَ بِاللُّغَةِ الْعَرَبِيَّةِ هُنَا..."
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 font-arabic-naskh text-xl leading-loose text-slate-900 focus:border-sky-400 focus:outline-none focus:ring-4 focus:ring-sky-100"
                />

                {fb && (
                  <div className="rounded-2xl border border-emerald-200 bg-white p-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-emerald-700">Hasil Pemeriksaan</span>
                      <span className="tabular-nums text-slate-900">Skor: {fb.score}/100</span>
                    </div>
                    <p className="text-slate-700">{fb.message}</p>
                    {fb.aiDetail?.grammarNotes && (
                      <p className="text-slate-600">
                        <strong>Catatan Kaidah:</strong> {fb.aiDetail.grammarNotes}
                      </p>
                    )}
                    <div className="rounded-xl bg-emerald-50/60 p-3 text-right">
                      <p className="text-[11px] text-slate-500 text-left mb-1">
                        Contoh / Saran Penulisan Tepat:
                      </p>
                      <p className="font-arabic-naskh text-lg font-bold text-emerald-900" dir="rtl">
                        {fb.sample}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Shared Virtual Arabic Keyboard bound to active task */}
        {showKeyboard && activeTaskId && (
          <VirtualArabicKeyboard
            onInsert={(ch) => {
              const cur = answers[activeTaskId] || '';
              handleUpdateAnswer(activeTaskId, cur + ch);
            }}
            onBackspace={() => {
              const cur = answers[activeTaskId] || '';
              handleUpdateAnswer(activeTaskId, cur.slice(0, -1));
            }}
            onClear={() => handleUpdateAnswer(activeTaskId, '')}
          />
        )}

        {evalError && (
          <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{evalError}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => void handleEvaluateAll()}
            disabled={evaluating}
            className="inline-flex items-center gap-2 rounded-2xl bg-amber-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-amber-700 disabled:opacity-50"
          >
            {evaluating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Memeriksa Tulisan Arab...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>Periksa & Simpan Nilai Kitabah</span>
              </>
            )}
          </button>

          {submittedAll && (
            <div className="animate-celebrate-pop inline-flex items-center gap-2 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm font-bold text-emerald-800">
              <Sparkles className="h-4 w-4 text-amber-500" />
              <span>Tugas Kitabah telah diperiksa & disimpan!</span>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
