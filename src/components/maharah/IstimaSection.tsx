import React, { useMemo, useState } from 'react';
import { BookCheck, CheckCircle2, Headphones, HelpCircle, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import type { LevelContent, LevelId, MaharahProgress } from '../../types/elkpd';
import { ArabicAudioPlayer } from '../ArabicAudioPlayer';
import { MufradatVisualIcon } from '../Illustrations';
import { VirtualArabicKeyboard } from '../VirtualArabicKeyboard';

interface IstimaSectionProps {
  level: LevelId;
  content: LevelContent['istima'];
  progress: MaharahProgress;
  onMarkRead: () => void;
  onSubmitExercise: (score: number, answers: Record<string, string>) => void;
  onDirtyChange: (dirty: boolean) => void;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizeArabic(text: string): string {
  return text
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim()
    .toLowerCase();
}

export const IstimaSection: React.FC<IstimaSectionProps> = ({
  level,
  content,
  progress,
  onMarkRead,
  onSubmitExercise,
  onDirtyChange,
}) => {
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>(progress.answers || {});
  const [submitted, setSubmitted] = useState(false);
  const [activeKeyboardQId, setActiveKeyboardQId] = useState<string | null>(null);

  const randomizedQuestions = useMemo(() => {
    const qs = level === 'LOW' ? shuffleArray(content.questions) : content.questions;
    return qs.map((q) => ({
      ...q,
      optionsArabic: q.optionsArabic ? shuffleArray(q.optionsArabic) : undefined,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content.questions, level, shuffleSeed]);

  const handleSelectAnswer = (qId: string, val: string) => {
    setAnswers((prev) => {
      const next = { ...prev, [qId]: val };
      onDirtyChange(true);
      return next;
    });
  };

  const isQuestionCorrect = (q: (typeof randomizedQuestions)[number], userAns: string): boolean => {
    if (!userAns.trim()) return false;
    if (q.type === 'mc') {
      return userAns === q.correctAnswer;
    }
    const normUser = normalizeArabic(userAns);
    if (normUser === normalizeArabic(q.correctAnswer)) return true;
    if (q.acceptedKeywords?.some((kw) => normUser.includes(normalizeArabic(kw)))) {
      return true;
    }
    return false;
  };

  const handleSubmit = () => {
    let correct = 0;
    randomizedQuestions.forEach((q) => {
      if (isQuestionCorrect(q, answers[q.id] || '')) {
        correct += 1;
      }
    });
    const score = Math.round((correct / randomizedQuestions.length) * 100);
    setSubmitted(true);
    onDirtyChange(false);
    onSubmitExercise(score, answers);
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
    setShuffleSeed((s) => s + 1);
    onDirtyChange(false);
  };

  const correctCount = submitted
    ? randomizedQuestions.filter((q) => isQuestionCorrect(q, answers[q.id] || '')).length
    : 0;

  return (
    <div className="space-y-8">
      {/* Materi Istima */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
              <Headphones className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Materi Menyimak (Mufradat & Audio)</h2>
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
            <span>{progress.materialRead ? 'Materi Sudah Dipelajari' : 'Tandai Sudah Dipelajari'}</span>
          </button>
        </div>

        {/* Mufradat Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {content.mufradat.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#FFFDF8] p-4 transition hover:border-sky-200 hover:shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <MufradatVisualIcon iconKey={item.iconKey} />
                <div className="text-right flex-1" dir="rtl">
                  <p className="font-arabic-naskh text-2xl font-bold text-slate-900 leading-relaxed">
                    {item.arabic}
                  </p>
                  {/* For LOW Istima, NEVER show Indonesian translation on listening material */}
                  {!content.hideIndonesianInMaterial && (
                    <p className="mt-0.5 text-xs font-medium text-slate-600" dir="ltr">
                      {item.indonesian}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-3 border-t border-slate-100 pt-3 space-y-2">
                <p className="font-arabic-naskh text-sm text-slate-700 text-right" dir="rtl">
                  {item.exampleArabic}
                </p>
                {!content.hideIndonesianInMaterial && (
                  <p className="text-xs text-slate-500">{item.exampleIndonesian}</p>
                )}
                <div className="pt-1">
                  <ArabicAudioPlayer
                    text={`${item.arabic}. ${item.exampleArabic}`}
                    label="Dengarkan"
                    compact
                    onPlayed={onMarkRead}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Story Audio for MIDDLE & HIGH */}
        {content.storyAudioArabic && (
          <div className="mt-6 rounded-2xl border border-sky-200 bg-sky-50/50 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
                  Audio Cerita / Dialog Menyimak
                </p>
                {content.storyTitleArabic && (
                  <h3 className="font-arabic-cairo text-xl font-bold text-slate-900 mt-0.5" dir="rtl">
                    {content.storyTitleArabic}
                  </h3>
                )}
              </div>
            </div>
            <p className="text-xs text-slate-600">
              Putar audio berikut untuk memahami cerita secara utuh sebelum menjawab 5 pertanyaan pemahaman di bawah.
            </p>
            <ArabicAudioPlayer
              text={content.storyAudioArabic}
              label="Putar Audio Cerita"
              onPlayed={onMarkRead}
            />
          </div>
        )}
      </section>

      {/* Latihan Istima (5 Soal) */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Latihan Menyimak ({randomizedQuestions.length} Soal)
            </h2>
            <p className="text-xs text-slate-500">
              {level === 'LOW'
                ? 'Dengarkan audio pada setiap nomor (tanpa teks soal), lalu pilih jawaban Arab yang tepat!'
                : 'Dengarkan audio soal atau cerita di atas, lalu jawab pertanyaan pemahaman berikut.'}
            </p>
          </div>
          {progress.exerciseCompleted && (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              <span>Sudah Dikerjakan · Nilai Terbaik: {progress.score}/100</span>
            </span>
          )}
        </div>

        <div className="space-y-5">
          {randomizedQuestions.map((q, idx) => {
            const userVal = answers[q.id] || '';
            const correct = submitted && isQuestionCorrect(q, userVal);

            return (
              <div
                key={q.id}
                className={`rounded-2xl border p-5 transition ${
                  submitted
                    ? correct
                      ? 'border-emerald-200 bg-emerald-50/40'
                      : 'border-rose-200 bg-rose-50/40'
                    : 'border-slate-200 bg-slate-50/40'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <span className="text-sm font-bold text-slate-800 tabular-nums">
                    Soal {idx + 1}
                  </span>
                  <ArabicAudioPlayer text={q.audioScriptArabic} label={`Putar Audio Soal ${idx + 1}`} compact />
                </div>

                {/* For MIDDLE and HIGH, show Arabic comprehension question (no Indonesian translation on LOW/MIDDLE) */}
                {level !== 'LOW' && q.promptArabic && (
                  <p
                    className="mb-3 font-arabic-naskh text-lg font-bold text-slate-900 text-right leading-relaxed"
                    dir="rtl"
                  >
                    {q.promptArabic}
                  </p>
                )}
                {level === 'HIGH' && q.promptIndonesian && (
                  <p className="mb-3 text-xs font-medium text-slate-600">{q.promptIndonesian}</p>
                )}

                {q.type === 'mc' && q.optionsArabic ? (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2" dir="rtl">
                    {q.optionsArabic.map((opt) => {
                      const isSelected = userVal === opt;
                      const isAnswer = opt === q.correctAnswer;
                      let btnStyle = 'border-slate-200 bg-white text-slate-800 hover:border-sky-300 hover:bg-sky-50';
                      if (submitted) {
                        if (isAnswer) {
                          btnStyle = 'border-emerald-400 bg-emerald-100 text-emerald-950 font-bold';
                        } else if (isSelected && !isAnswer) {
                          btnStyle = 'border-rose-400 bg-rose-100 text-rose-900';
                        }
                      } else if (isSelected) {
                        btnStyle = 'border-sky-500 bg-sky-100 text-sky-950 font-bold ring-2 ring-sky-200';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={submitted}
                          onClick={() => handleSelectAnswer(q.id, opt)}
                          className={`rounded-xl border px-4 py-3 text-right font-arabic-naskh text-lg transition ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="text"
                        dir="rtl"
                        disabled={submitted}
                        value={userVal}
                        onFocus={() => setActiveKeyboardQId(q.id)}
                        onChange={(e) => handleSelectAnswer(q.id, e.target.value)}
                        placeholder="اُكْتُبِ الْإِجَابَةَ هُنَا..."
                        className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 font-arabic-naskh text-lg text-slate-900 focus:border-sky-400 focus:outline-none"
                      />
                      {!submitted && (
                        <button
                          type="button"
                          onClick={() => setActiveKeyboardQId(activeKeyboardQId === q.id ? null : q.id)}
                          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          {activeKeyboardQId === q.id ? 'Tutup Keyboard' : 'Keyboard Arab'}
                        </button>
                      )}
                    </div>
                    {activeKeyboardQId === q.id && !submitted && (
                      <VirtualArabicKeyboard
                        onInsert={(ch) => handleSelectAnswer(q.id, userVal + ch)}
                        onBackspace={() => handleSelectAnswer(q.id, userVal.slice(0, -1))}
                      />
                    )}
                  </div>
                )}

                {submitted && (
                  <div className="mt-3 flex items-start gap-2 text-xs">
                    {correct ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <div className="text-slate-700">
                      <span className="font-bold">{correct ? 'Benar!' : 'Kurang tepat.'}</span>{' '}
                      {q.explanationIndonesian}
                      {!correct && (
                        <span className="block mt-1 font-arabic-naskh text-sm text-emerald-800" dir="rtl">
                          الْإِجَابَةُ الصَّحِيحَةُ: {q.correctAnswer}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Submit / Result Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
          {!submitted ? (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={randomizedQuestions.some((q) => !(answers[q.id] || '').trim())}
              className="inline-flex items-center gap-2 rounded-2xl bg-sky-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-sky-700 disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Periksa & Simpan Nilai Istima’</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-4 w-full justify-between">
              <div className="animate-celebrate-pop flex items-center gap-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm font-bold text-emerald-800">
                <Sparkles className="h-4 w-4 text-amber-500" />
                <span>
                  Hebat! Skor Istima’: {Math.round((correctCount / randomizedQuestions.length) * 100)}/100 ({correctCount}/{randomizedQuestions.length} benar)
                </span>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Latihan Ulang</span>
              </button>
            </div>
          )}

          {!submitted && randomizedQuestions.some((q) => !(answers[q.id] || '').trim()) && (
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <HelpCircle className="h-3.5 w-3.5" />
              <span>Jawab semua {randomizedQuestions.length} soal untuk menyimpan nilai.</span>
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
