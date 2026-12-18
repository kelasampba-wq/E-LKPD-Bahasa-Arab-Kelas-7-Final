import React, { useMemo, useState } from 'react';
import { BookCheck, BookOpenText, CheckCircle2, Link2, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import type { LevelContent, LevelId, MaharahProgress } from '../../types/elkpd';
import { ArabicAudioPlayer } from '../ArabicAudioPlayer';
import { SafeEducationalImage } from '../SafeEducationalImage';
import { VirtualArabicKeyboard } from '../VirtualArabicKeyboard';

interface QiraahSectionProps {
  level: LevelId;
  bannerImage: string;
  content: LevelContent['qiraah'];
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

export const QiraahSection: React.FC<QiraahSectionProps> = ({
  level,
  bannerImage,
  content,
  progress,
  onMarkRead,
  onSubmitExercise,
  onDirtyChange,
}) => {
  // LOW matching state
  const [selectedPromptId, setSelectedPromptId] = useState<string | null>(null);
  const [matchedMap, setMatchedMap] = useState<Record<string, string>>({}); // promptId -> answerArabic
  const [shuffleSeed, setShuffleSeed] = useState(0);

  // MIDDLE & HIGH answers
  const [answers, setAnswers] = useState<Record<string, string>>(progress.answers || {});
  const [submitted, setSubmitted] = useState(false);
  const [activeKeyboardQId, setActiveKeyboardQId] = useState<string | null>(null);

  const shuffledMatchAnswers = useMemo(() => {
    if (!content.matchPairs) return [];
    return shuffleArray(content.matchPairs.map((p) => p.answerArabic));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content.matchPairs, shuffleSeed]);

  const handlePairSelect = (answerArabic: string) => {
    if (!selectedPromptId || submitted) return;
    setMatchedMap((prev) => {
      const next = { ...prev, [selectedPromptId]: answerArabic };
      onDirtyChange(true);
      return next;
    });
    setSelectedPromptId(null);
  };

  const handleSetAnswer = (qId: string, val: string) => {
    setAnswers((prev) => {
      onDirtyChange(true);
      return { ...prev, [qId]: val };
    });
  };

  const handleSubmitLowMatching = () => {
    const pairs = content.matchPairs || [];
    const correctCount = pairs.filter((p) => matchedMap[p.id] === p.answerArabic).length;
    const score = pairs.length ? Math.round((correctCount / pairs.length) * 100) : 0;
    setSubmitted(true);
    onDirtyChange(false);
    onSubmitExercise(score, matchedMap);
  };

  const handleSubmitTrueFalse = () => {
    const qs = content.trueFalseQuestions || [];
    const correctCount = qs.filter((q) => {
      const userVal = answers[q.id];
      return (q.isTrue && userVal === 'صَحِيحٌ') || (!q.isTrue && userVal === 'خَطَأٌ');
    }).length;
    const score = qs.length ? Math.round((correctCount / qs.length) * 100) : 0;
    setSubmitted(true);
    onDirtyChange(false);
    onSubmitExercise(score, answers);
  };

  const isCompCorrect = (
    q: NonNullable<LevelContent['qiraah']['comprehensionQuestions']>[number],
    userVal: string
  ) => {
    if (!userVal.trim()) return false;
    if (q.type === 'mc') return userVal === q.correctAnswer;
    const norm = normalizeArabic(userVal);
    if (norm === normalizeArabic(q.correctAnswer)) return true;
    return Boolean(q.acceptedKeywords?.some((kw) => norm.includes(normalizeArabic(kw))));
  };

  const handleSubmitComprehension = () => {
    const qs = content.comprehensionQuestions || [];
    const correctCount = qs.filter((q) => isCompCorrect(q, answers[q.id] || '')).length;
    const score = qs.length ? Math.round((correctCount / qs.length) * 100) : 0;
    setSubmitted(true);
    onDirtyChange(false);
    onSubmitExercise(score, answers);
  };

  const handleReset = () => {
    setMatchedMap({});
    setSelectedPromptId(null);
    setAnswers({});
    setSubmitted(false);
    setShuffleSeed((s) => s + 1);
    onDirtyChange(false);
  };

  return (
    <div className="space-y-8">
      {/* Reading Text & Illustration */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <BookOpenText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Materi Membaca (Qira’ah)</h2>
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
            <span>{progress.materialRead ? 'Teks Sudah Dibaca' : 'Tandai Sudah Dibaca'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
            <SafeEducationalImage
              src={bannerImage}
              alt="Ilustrasi pendukung teks bacaan"
              fallbackLabel={content.textTitleArabic}
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="p-3 bg-white border-t border-slate-100">
              <ArabicAudioPlayer
                text={content.paragraphsArabic.join(' ')}
                label="Dengarkan Bacaan Teks"
                onPlayed={onMarkRead}
              />
            </div>
          </div>

          <div className="lg:col-span-8 rounded-2xl border border-amber-200/70 bg-[#FFFBF2] p-5 sm:p-6 space-y-4">
            <h3 className="font-arabic-cairo text-2xl font-bold text-sky-900 text-center" dir="rtl">
              {content.textTitleArabic}
            </h3>
            <div className="space-y-3" dir="rtl">
              {content.paragraphsArabic.map((para, i) => (
                <p
                  key={i}
                  className="font-arabic-naskh text-xl sm:text-[1.35rem] leading-[2.25] text-slate-800 text-justify"
                >
                  {para}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* Key Vocabulary */}
        <div className="pt-2">
          <h4 className="mb-3 text-sm font-bold text-slate-700">Kosakata Penting dalam Bacaan:</h4>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {content.keyVocab.map((v) => (
              <div
                key={v.arabic}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5"
              >
                <span className="text-xs font-medium text-slate-600">{v.indonesian}</span>
                <span className="font-arabic-naskh text-base font-bold text-slate-900" dir="rtl">
                  {v.arabic}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Differentiated Qira'ah Exercise */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {level === 'LOW'
                ? 'Latihan Menjodohkan Pertanyaan & Jawaban'
                : level === 'MIDDLE'
                ? 'Latihan Benar atau Salah (صَحِيحٌ / خَطَأٌ)'
                : 'Latihan Pemahaman Teks Mendalam'}
            </h2>
            <p className="text-xs text-slate-500">
              {level === 'LOW'
                ? 'Klik satu pertanyaan di kolom kanan, lalu klik pasangan jawaban yang tepat di kolom kiri.'
                : level === 'MIDDLE'
                ? 'Tentukan apakah setiap pernyataan sesuai isi bacaan (صَحِيحٌ) atau tidak sesuai (خَطَأٌ).'
                : 'Jawab 5 pertanyaan berikut berdasarkan informasi tersurat, makna konteks, ide pokok, dan kesimpulan teks.'}
            </p>
          </div>
          {progress.exerciseCompleted && (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              <span>Sudah Dikerjakan · Nilai: {progress.score}/100</span>
            </span>
          )}
        </div>

        {/* LEVEL LOW: Matching Exercise */}
        {level === 'LOW' && content.matchPairs && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2" dir="rtl">
              {/* Column 1: Prompts */}
              <div className="space-y-2.5">
                <p className="text-xs font-bold text-slate-500 text-right" dir="ltr">
                  Kolom 1 — Pertanyaan (Klik untuk memilih):
                </p>
                {content.matchPairs.map((pair, idx) => {
                  const chosen = matchedMap[pair.id];
                  const isSelected = selectedPromptId === pair.id;
                  const isRight = submitted && chosen === pair.answerArabic;
                  return (
                    <button
                      key={pair.id}
                      type="button"
                      disabled={submitted}
                      onClick={() => setSelectedPromptId(isSelected ? null : pair.id)}
                      className={`w-full rounded-2xl border p-4 text-right transition ${
                        submitted
                          ? isRight
                            ? 'border-emerald-300 bg-emerald-50'
                            : 'border-rose-300 bg-rose-50'
                          : isSelected
                          ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-200'
                          : 'border-slate-200 bg-white hover:border-sky-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-400 tabular-nums" dir="ltr">
                          #{idx + 1}
                        </span>
                        <span className="font-arabic-naskh text-lg font-bold text-slate-900">
                          {pair.promptArabic}
                        </span>
                      </div>
                      {chosen && (
                        <div className="mt-2 flex items-center justify-between gap-2 border-t border-slate-100 pt-2 text-sm text-sky-800">
                          <Link2 className="h-3.5 w-3.5 shrink-0" />
                          <span className="font-arabic-naskh font-semibold">{chosen}</span>
                        </div>
                      )}
                      {submitted && !isRight && (
                        <p className="mt-1 text-xs text-emerald-700 font-arabic-naskh">
                          Pasangan benar: {pair.answerArabic}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Column 2: Answers */}
              <div className="space-y-2.5">
                <p className="text-xs font-bold text-slate-500 text-right" dir="ltr">
                  Kolom 2 — Pilihan Pasangan Jawaban:
                </p>
                {shuffledMatchAnswers.map((ans) => {
                  const alreadyUsed = Object.values(matchedMap).includes(ans);
                  return (
                    <button
                      key={ans}
                      type="button"
                      disabled={submitted || !selectedPromptId}
                      onClick={() => handlePairSelect(ans)}
                      className={`w-full rounded-2xl border p-4 text-right font-arabic-naskh text-lg transition ${
                        selectedPromptId
                          ? 'border-amber-300 bg-amber-50/70 hover:bg-amber-100 cursor-pointer'
                          : alreadyUsed
                          ? 'border-sky-200 bg-sky-50/50 text-sky-900'
                          : 'border-slate-200 bg-slate-50 text-slate-700'
                      }`}
                    >
                      {ans}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              {!submitted ? (
                <button
                  type="button"
                  onClick={handleSubmitLowMatching}
                  disabled={Object.keys(matchedMap).length < content.matchPairs.length}
                  className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Periksa Pasangan & Simpan</span>
                </button>
              ) : (
                <div className="flex w-full flex-wrap items-center justify-between gap-3">
                  <div className="animate-celebrate-pop inline-flex items-center gap-2 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm font-bold text-emerald-800">
                    <Sparkles className="h-4 w-4 text-amber-500" />
                    <span>
                      Selesai! Skor Menjodohkan:{' '}
                      {Math.round(
                        (content.matchPairs.filter((p) => matchedMap[p.id] === p.answerArabic).length /
                          content.matchPairs.length) *
                          100
                      )}
                      /100
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Acak & Ulangi</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* LEVEL MIDDLE: True/False (صَحِيحٌ / خَطَأٌ) */}
        {level === 'MIDDLE' && content.trueFalseQuestions && (
          <div className="space-y-4">
            {content.trueFalseQuestions.map((q, idx) => {
              const userVal = answers[q.id];
              const isRight =
                submitted && ((q.isTrue && userVal === 'صَحِيحٌ') || (!q.isTrue && userVal === 'خَطَأٌ'));

              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border p-4 space-y-3 ${
                    submitted
                      ? isRight
                        ? 'border-emerald-200 bg-emerald-50/40'
                        : 'border-rose-200 bg-rose-50/40'
                      : 'border-slate-200 bg-slate-50/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-xs font-bold text-slate-500 tabular-nums mt-1">#{idx + 1}</span>
                    <p className="flex-1 text-right font-arabic-naskh text-lg font-bold text-slate-900" dir="rtl">
                      {q.statementArabic}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 justify-end" dir="rtl">
                    {['صَحِيحٌ', 'خَطَأٌ'].map((opt) => {
                      const selected = userVal === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={submitted}
                          onClick={() => handleSetAnswer(q.id, opt)}
                          className={`rounded-xl border px-5 py-2 font-arabic-tajawal text-base font-bold transition ${
                            selected
                              ? 'border-sky-500 bg-sky-100 text-sky-900 ring-2 ring-sky-200'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {opt} ({opt === 'صَحِيحٌ' ? 'Benar' : 'Salah'})
                        </button>
                      );
                    })}
                  </div>

                  {submitted && (
                    <div className="flex items-start gap-2 text-xs text-slate-700 pt-1">
                      {isRight ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                      )}
                      <span>{q.explanationIndonesian}</span>
                    </div>
                  )}
                </div>
              );
            })}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              {!submitted ? (
                <button
                  type="button"
                  onClick={handleSubmitTrueFalse}
                  disabled={content.trueFalseQuestions.some((q) => !(answers[q.id] || '').trim())}
                  className="inline-flex items-center gap-2 rounded-2xl bg-sky-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-sky-700 disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Periksa Jawaban & Lihat Pembahasan</span>
                </button>
              ) : (
                <div className="flex w-full flex-wrap items-center justify-between gap-3">
                  <div className="animate-celebrate-pop inline-flex items-center gap-2 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm font-bold text-emerald-800">
                    <Sparkles className="h-4 w-4 text-amber-500" />
                    <span>
                      Skor Qira’ah:{' '}
                      {Math.round(
                        (content.trueFalseQuestions.filter(
                          (q) =>
                            (q.isTrue && answers[q.id] === 'صَحِيحٌ') ||
                            (!q.isTrue && answers[q.id] === 'خَطَأٌ')
                        ).length /
                          content.trueFalseQuestions.length) *
                          100
                      )}
                      /100
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Ulangi Latihan</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* LEVEL HIGH: Deep Comprehension Questions */}
        {level === 'HIGH' && content.comprehensionQuestions && (
          <div className="space-y-4">
            {content.comprehensionQuestions.map((q, idx) => {
              const userVal = answers[q.id] || '';
              const isRight = submitted && isCompCorrect(q, userVal);

              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border p-5 space-y-3 ${
                    submitted
                      ? isRight
                        ? 'border-emerald-200 bg-emerald-50/40'
                        : 'border-rose-200 bg-rose-50/40'
                      : 'border-slate-200 bg-slate-50/40'
                  }`}
                >
                  <div>
                    <span className="text-xs font-bold text-violet-700 tabular-nums">Soal {idx + 1}</span>
                    <p className="mt-1 font-arabic-naskh text-lg font-bold text-slate-900 text-right" dir="rtl">
                      {q.questionArabic}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">{q.questionIndonesian}</p>
                  </div>

                  {q.type === 'mc' && q.optionsArabic ? (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" dir="rtl">
                      {q.optionsArabic.map((opt) => {
                        const selected = userVal === opt;
                        const isAns = opt === q.correctAnswer;
                        let style = 'border-slate-200 bg-white text-slate-800 hover:border-violet-300';
                        if (submitted) {
                          if (isAns) style = 'border-emerald-400 bg-emerald-100 text-emerald-950 font-bold';
                          else if (selected) style = 'border-rose-400 bg-rose-100 text-rose-900';
                        } else if (selected) {
                          style = 'border-violet-500 bg-violet-100 text-violet-950 font-bold';
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={submitted}
                            onClick={() => handleSetAnswer(q.id, opt)}
                            className={`rounded-xl border px-4 py-3 text-right font-arabic-naskh text-base transition ${style}`}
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
                          onChange={(e) => handleSetAnswer(q.id, e.target.value)}
                          placeholder="اُكْتُبِ الْإِجَابَةَ الْمُخْتَصَرَةَ هُنَا..."
                          className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 font-arabic-naskh text-lg focus:border-violet-400 focus:outline-none"
                        />
                        {!submitted && (
                          <button
                            type="button"
                            onClick={() => setActiveKeyboardQId(activeKeyboardQId === q.id ? null : q.id)}
                            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
                          >
                            {activeKeyboardQId === q.id ? 'Tutup Keyboard' : 'Keyboard Arab'}
                          </button>
                        )}
                      </div>
                      {activeKeyboardQId === q.id && !submitted && (
                        <VirtualArabicKeyboard
                          onInsert={(ch) => handleSetAnswer(q.id, userVal + ch)}
                          onBackspace={() => handleSetAnswer(q.id, userVal.slice(0, -1))}
                        />
                      )}
                    </div>
                  )}

                  {submitted && (
                    <div className="flex items-start gap-2 text-xs text-slate-700">
                      {isRight ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <span>{q.explanationIndonesian}</span>
                        {!isRight && (
                          <p className="mt-1 font-arabic-naskh text-sm text-emerald-800" dir="rtl">
                            الْإِجَابَةُ الصَّحِيحَةُ: {q.correctAnswer}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              {!submitted ? (
                <button
                  type="button"
                  onClick={handleSubmitComprehension}
                  disabled={content.comprehensionQuestions.some((q) => !(answers[q.id] || '').trim())}
                  className="inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-violet-700 disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Periksa & Simpan Nilai Qira’ah</span>
                </button>
              ) : (
                <div className="flex w-full flex-wrap items-center justify-between gap-3">
                  <div className="animate-celebrate-pop inline-flex items-center gap-2 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm font-bold text-emerald-800">
                    <Sparkles className="h-4 w-4 text-amber-500" />
                    <span>
                      Skor Qira’ah:{' '}
                      {Math.round(
                        (content.comprehensionQuestions.filter((q) => isCompCorrect(q, answers[q.id] || ''))
                          .length /
                          content.comprehensionQuestions.length) *
                          100
                      )}
                      /100
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Ulangi Latihan</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
