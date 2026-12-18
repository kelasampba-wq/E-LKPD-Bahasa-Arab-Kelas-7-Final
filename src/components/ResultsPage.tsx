import React, { useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  CheckCircle2,
  Clock,
  CloudCheck,
  CloudOff,
  Loader2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { DARS_LIST, LEVEL_THEMES, MAHARAH_META } from '../data/curriculum';
import type {
  AccumulatedEvaluationSummary,
  DarsId,
  EvaluationDraftPayload,
  EvaluationSubmissionRecord,
  LevelId,
  MaharahId,
  StudentProgressRecord,
} from '../types/elkpd';

interface ResultsPageProps {
  record: StudentProgressRecord;
  studentToken: string | null;
  onOpenDars: (darsId: DarsId) => void;
}

const LEVELS: LevelId[] = ['LOW', 'MIDDLE', 'HIGH'];

export const ResultsPage: React.FC<ResultsPageProps> = ({
  record,
  studentToken,
  onOpenDars,
}) => {
  const { student, dars, darsByLevel, history } = record;
  const theme = LEVEL_THEMES[student.assignedLevel];

  const [evaluations, setEvaluations] = useState<EvaluationSubmissionRecord[]>([]);
  const [accumulatedSummaries, setAccumulatedSummaries] = useState<AccumulatedEvaluationSummary[]>([]);
  const [drafts, setDrafts] = useState<EvaluationDraftPayload[]>([]);
  const [selectedLevelFilter, setSelectedLevelFilter] = useState<'ALL' | LevelId>('ALL');
  const [loading, setLoading] = useState(false);
  const [retryingKey, setRetryingKey] = useState<string | null>(null);

  const loadPersonalEvaluations = async () => {
    if (!studentToken) return;
    setLoading(true);
    try {
      const res = await fetch('/api/student/evaluations', {
        headers: { Authorization: `Bearer ${studentToken}` },
      });
      if (res.ok) {
        const data = (await res.json()) as {
          completed?: EvaluationSubmissionRecord[];
          accumulatedSummaries?: AccumulatedEvaluationSummary[];
          drafts?: EvaluationDraftPayload[];
        };
        setEvaluations(data.completed || []);
        setAccumulatedSummaries(data.accumulatedSummaries || []);
        setDrafts(data.drafts || []);
      }
    } catch {
      // keep fallback state
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPersonalEvaluations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentToken]);

  const handleRetrySync = async (lv: LevelId) => {
    if (!studentToken || retryingKey) return;
    setRetryingKey(lv);
    try {
      const res = await fetch('/api/evaluation/retry-sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${studentToken}`,
        },
        body: JSON.stringify({ level: lv }),
      });
      if (res.ok) {
        await loadPersonalEvaluations();
      }
    } finally {
      setRetryingKey(null);
    }
  };

  const getLatestEval = (lv: LevelId, dId: DarsId): EvaluationSubmissionRecord | null => {
    const matches = evaluations
      .filter((e) => e.level === lv && e.darsId === dId)
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
    return matches[0] || null;
  };

  const activeDisplayLevel: LevelId =
    selectedLevelFilter === 'ALL' ? student.assignedLevel : selectedLevelFilter;
  const activeDisplayTheme = LEVEL_THEMES[activeDisplayLevel];

  const activeLevelSummary =
    accumulatedSummaries.find((s) => s.level === activeDisplayLevel) || null;

  const latestByDarsForLevel = (['dars1', 'dars2', 'dars3'] as DarsId[]).reduce(
    (acc, dId) => {
      acc[dId] = getLatestEval(activeDisplayLevel, dId);
      return acc;
    },
    {} as Record<DarsId, EvaluationSubmissionRecord | null>
  );

  const visibleLevels: LevelId[] = selectedLevelFilter === 'ALL' ? LEVELS : [selectedLevelFilter];
  const isolatedRows = visibleLevels.flatMap((lv) =>
    DARS_LIST.map((d) => {
      const ev = getLatestEval(lv, d.id);
      const hasDraft = drafts.some((dr) => dr.level === lv && dr.darsId === d.id);
      return {
        key: `${lv}-${d.id}`,
        level: lv,
        dars: d,
        evaluation: ev,
        hasDraft,
      };
    })
  );

  const completedDarsInView = isolatedRows.filter((r) => Boolean(r.evaluation)).length;
  const totalSlotsForView = isolatedRows.length;

  // Complete accumulated score ONLY when all 3 DARS in activeDisplayLevel are completed
  const completeAccumScoreForActiveLevel =
    activeLevelSummary?.allCompleted && activeLevelSummary.accumulatedFinalScore !== null
      ? activeLevelSummary.accumulatedFinalScore
      : null;

  const chartBars = DARS_LIST.map((d, i) => {
    const ev = latestByDarsForLevel[d.id];
    return {
      label: `DARS ${i + 1}`,
      score: ev ? ev.scores.finalScore : 0,
      completed: Boolean(ev),
    };
  });

  const activeLevelDarsMap = darsByLevel?.[activeDisplayLevel] || dars;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header Banner */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs flex flex-wrap items-center justify-between gap-6">
        <div>
          <p className="font-arabic-cairo text-2xl font-extrabold text-sky-800" dir="rtl">
            نَتَائِجُ التَّعَلُّمِ
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            Hasil Belajar &amp; Evaluasi Siswa
          </h1>
          <div className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 text-xs sm:flex sm:flex-wrap sm:items-center sm:gap-3 text-slate-600">
            <span>
              Nama: <strong className="text-slate-900">{student.nama}</strong>
            </span>
            <span className="hidden sm:inline text-slate-300">·</span>
            <span>
              Kelas: <strong className="text-slate-900">{student.kelas}</strong>
            </span>
            <span className="hidden sm:inline text-slate-300">·</span>
            <span>
              Absen: <strong className="text-slate-900">{student.absen}</strong>
            </span>
            <span className="hidden sm:inline text-slate-300">·</span>
            <span>
              Level Aktif:{' '}
              <strong className={theme.textClass}>
                {student.assignedLevel} ({theme.nameIndonesian})
              </strong>
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-600 mt-2">
            {completedDarsInView > 0
              ? `Progres DARS selesai pada tampilan ini: ${completedDarsInView}/${totalSlotsForView} DARS.`
              : 'Belum menyelesaikan evaluasi pada tampilan level ini.'}
          </p>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-amber-200 bg-amber-50/70 px-5 py-4">
          <Award className="h-8 w-8 text-amber-600 shrink-0" />
          <div>
            <p className="text-xs font-semibold text-amber-900">
              Nilai (Akumulasi Evaluasi) · {activeDisplayLevel}
            </p>
            {completeAccumScoreForActiveLevel !== null ? (
              <p className="text-2xl font-extrabold text-slate-900 tabular-nums">
                {completeAccumScoreForActiveLevel}/100
              </p>
            ) : (
              <p className="text-xs font-bold text-amber-800 mt-1">
                Belum lengkap ({activeLevelSummary?.completedDarsCount || 0}/3 DARS)
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Level Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-600 mr-1">Filter Tingkat Kemampuan:</span>
          <button
            type="button"
            onClick={() => setSelectedLevelFilter('ALL')}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition whitespace-nowrap ${
              selectedLevelFilter === 'ALL'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            Semua Level
          </button>
          {LEVELS.map((lv) => {
            const active = selectedLevelFilter === lv;
            const lvTheme = LEVEL_THEMES[lv];
            return (
              <button
                key={lv}
                type="button"
                onClick={() => setSelectedLevelFilter(lv)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition whitespace-nowrap ${
                  active
                    ? lvTheme.buttonClass
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {lv}
              </button>
            );
          })}
        </div>
        {loading && <Loader2 className="h-4 w-4 animate-spin text-sky-600" />}
      </div>

      {/* 1. Accumulated Level Evaluation Summary (4 Maharah × 25% across 3 DARS, matching Spreadsheet format) */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Rekap Nilai Akumulasi Evaluasi (Format Google Spreadsheet)
          </h2>
          <p className="text-xs text-slate-500">
            Nilai akhir lengkap dihitung dari rata-rata 4 maharah (masing-masing 25%: Istima&apos;, Kalam, Qira&apos;ah, Kitabah) setelah seluruh 3 DARS pada tingkat kemampuan selesai.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-slate-50 text-slate-700 font-bold">
              <tr>
                <th className="px-3.5 py-3 text-left">Nama</th>
                <th className="px-3 py-3 text-left">Kelas</th>
                <th className="px-3 py-3 text-center">Absen</th>
                <th className="px-3 py-3 text-center">Progres 3 DARS</th>
                <th className="px-3 py-3 text-center">Akumulasi 4 Maharah (25% × 4)</th>
                <th className="px-3 py-3 text-center">Nilai (Akumulasi Evaluasi)</th>
                <th className="px-3 py-3 text-left">Keterangan</th>
                <th className="px-3 py-3 text-left">Google Spreadsheet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {visibleLevels.map((lv) => {
                const summary = accumulatedSummaries.find((s) => s.level === lv) || null;
                const lvTheme = LEVEL_THEMES[lv];
                const isComplete = Boolean(summary?.allCompleted);

                return (
                  <tr key={lv} className="hover:bg-slate-50/70">
                    <td className="px-3.5 py-3 font-bold text-slate-900">{student.nama}</td>
                    <td className="px-3 py-3 text-slate-700">{student.kelas}</td>
                    <td className="px-3 py-3 text-center font-semibold text-slate-700 tabular-nums">
                      {student.absen}
                    </td>
                    <td className="px-3 py-3 text-center tabular-nums">
                      <span
                        className={`inline-block rounded-lg px-2 py-0.5 font-bold ${
                          isComplete
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {summary?.completedDarsCount || 0}/3 DARS
                      </span>
                    </td>
                    <td className="px-3 py-3 text-center text-[11px] text-slate-600 tabular-nums">
                      {isComplete && summary ? (
                        <span>
                          Ist: <strong>{summary.istimaAccum}</strong> · Kal:{' '}
                          <strong>{summary.kalamAccum}</strong> · Qir:{' '}
                          <strong>{summary.qiraahAccum}</strong> · Kit:{' '}
                          <strong>{summary.kitabahAccum}</strong>
                        </span>
                      ) : (
                        <span className="text-slate-400">
                          Menunggu seluruh 3 DARS selesai
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-center">
                      {isComplete && summary && summary.accumulatedFinalScore !== null ? (
                        <span className="inline-block rounded-lg bg-sky-50 px-3 py-1 font-black text-sky-900 tabular-nums">
                          {summary.accumulatedFinalScore}
                        </span>
                      ) : (
                        <span className="text-slate-400 font-semibold">Belum lengkap</span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <span className={`font-bold ${lvTheme.textClass}`}>{lv}</span>
                    </td>
                    <td className="px-3 py-3">
                      {!isComplete ? (
                        <span className="text-slate-500">Menunggu 3/3 DARS selesai</span>
                      ) : summary?.spreadsheetSync.state === 'saved' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <CloudCheck className="h-3.5 w-3.5" /> Tersimpan di Spreadsheet
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void handleRetrySync(lv)}
                          disabled={retryingKey === lv}
                          className="inline-flex items-center gap-1 text-rose-700 font-semibold underline"
                        >
                          <RefreshCw
                            className={`h-3 w-3 ${retryingKey === lv ? 'animate-spin' : ''}`}
                          />
                          <span>Belum tersinkron · Kirim Ulang</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Detailed Breakdown per Level & DARS (allowed on Student Results page) */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Rincian Nilai per DARS &amp; per Maharah
          </h2>
          <p className="text-xs text-slate-500">
            Detail nilai masing-masing DARS dan 4 maharah tetap tercatat terpisah pada setiap tingkat kemampuan (LOW, MIDDLE, HIGH).
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-slate-50 text-slate-700 font-bold">
              <tr>
                <th className="px-3.5 py-3 text-left">Level (Keterangan)</th>
                <th className="px-3 py-3 text-left">DARS</th>
                <th className="px-3 py-3 text-center">Istima&apos; (25%)</th>
                <th className="px-3 py-3 text-center">Kalam (25%)</th>
                <th className="px-3 py-3 text-center">Qira&apos;ah (25%)</th>
                <th className="px-3 py-3 text-center">Kitabah (25%)</th>
                <th className="px-3 py-3 text-center">Nilai DARS</th>
                <th className="px-3 py-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {isolatedRows.map((row) => {
                const ev = row.evaluation;
                const lvTheme = LEVEL_THEMES[row.level];
                return (
                  <tr key={row.key} className="hover:bg-slate-50/70">
                    <td className="px-3.5 py-3">
                      <span className={`font-bold ${lvTheme.textClass}`}>{row.level}</span>
                    </td>
                    <td className="px-3 py-3 font-semibold text-slate-800">
                      {row.dars.titleIndonesian}
                    </td>
                    <td className="px-3 py-3 text-center font-bold tabular-nums">
                      {ev ? ev.scores.istima : '-'}
                    </td>
                    <td className="px-3 py-3 text-center font-bold tabular-nums">
                      {ev ? ev.scores.kalam : '-'}
                    </td>
                    <td className="px-3 py-3 text-center font-bold tabular-nums">
                      {ev ? ev.scores.qiraah : '-'}
                    </td>
                    <td className="px-3 py-3 text-center font-bold tabular-nums">
                      {ev ? ev.scores.kitabah : '-'}
                    </td>
                    <td className="px-3 py-3 text-center">
                      {ev ? (
                        <span className="inline-block rounded-lg bg-slate-100 px-2.5 py-1 font-bold text-slate-900 tabular-nums">
                          {ev.scores.finalScore}/100
                        </span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      {ev ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" /> Selesai
                        </span>
                      ) : row.hasDraft ? (
                        <span className="inline-block rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                          Draf Belum Selesai
                        </span>
                      ) : (
                        <span className="text-slate-400">Belum dikerjakan</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Chart & Status for activeDisplayLevel */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BarChart3 className="h-5 w-5 text-sky-600" />
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Grafik Nilai per DARS — Level {activeDisplayLevel}
              </h2>
              <p className="text-xs text-slate-500">
                Menampilkan capaian DARS 1, DARS 2, dan DARS 3 untuk tingkat{' '}
                <span className={`font-semibold ${activeDisplayTheme.textClass}`}>
                  {activeDisplayTheme.nameIndonesian}
                </span>
                .
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 items-center">
          <div className="md:col-span-7 rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
            <svg viewBox="0 0 420 180" className="w-full h-44" role="img" aria-label="Grafik nilai evaluasi DARS">
              {[0, 25, 50, 75, 100].map((tick) => {
                const y = 145 - (tick / 100) * 115;
                return (
                  <g key={tick}>
                    <line x1="40" y1={y} x2="395" y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
                    <text x="10" y={y + 4} fontSize="10" fill="#64748B">
                      {tick}
                    </text>
                  </g>
                );
              })}

              {chartBars.map((bar, i) => {
                const barWidth = 64;
                const x = 75 + i * 110;
                const barH = (bar.score / 100) * 115;
                const y = 145 - barH;
                const fill = bar.completed ? '#0284C7' : '#CBD5E1';
                return (
                  <g key={bar.label}>
                    <rect x={x} y={y} width={barWidth} height={Math.max(barH, 4)} rx="8" fill={fill} />
                    <text
                      x={x + barWidth / 2}
                      y={Math.max(y - 6, 16)}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill="#0F172A"
                    >
                      {bar.completed ? bar.score : '-'}
                    </text>
                    <text
                      x={x + barWidth / 2}
                      y="165"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="600"
                      fill="#334155"
                    >
                      {bar.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="md:col-span-5 space-y-2.5">
            {DARS_LIST.map((d) => {
              const ev = latestByDarsForLevel[d.id];
              const hasDraft = drafts.some(
                (dr) => dr.darsId === d.id && dr.level === activeDisplayLevel
              );
              return (
                <div
                  key={d.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/40 px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-800">{d.titleIndonesian}</p>
                    <p className="text-xs text-slate-500">
                      {ev
                        ? 'Evaluasi DARS selesai.'
                        : hasDraft
                        ? 'Draf tersimpan (Belum selesai).'
                        : 'Belum menyelesaikan evaluasi.'}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-extrabold tabular-nums ${
                      ev ? 'text-emerald-700' : 'text-slate-400'
                    }`}
                  >
                    {ev ? `${ev.scores.finalScore}/100` : '-'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Per DARS Practice & Eval Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {DARS_LIST.map((d) => {
          const dp = activeLevelDarsMap[d.id];
          const ev = latestByDarsForLevel[d.id];
          const hasDraft = drafts.some(
            (dr) => dr.darsId === d.id && dr.level === activeDisplayLevel
          );

          return (
            <div key={d.id} className="rounded-3xl border border-slate-200 bg-white p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-arabic-tajawal text-xs font-bold text-sky-700" dir="rtl">
                      {d.numberArabic}
                    </p>
                    {ev ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" /> Selesai ({activeDisplayLevel})
                      </span>
                    ) : (
                      <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500">
                        {hasDraft ? 'Draf Belum Selesai' : 'Belum dikerjakan'}
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 mt-1">{d.titleIndonesian}</h2>
                </div>

                {/* Official 14-Question Evaluation Scores */}
                <div className="rounded-2xl border border-sky-100 bg-sky-50/50 p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between font-bold text-sky-900">
                    <span>Nilai DARS (14 Soal · {activeDisplayLevel})</span>
                    <span className="text-sm tabular-nums">
                      {ev ? `${ev.scores.finalScore}/100` : 'Belum ada'}
                    </span>
                  </div>
                  {ev ? (
                    <>
                      <div className="grid grid-cols-2 gap-1.5 pt-1">
                        <div className="rounded-lg bg-white px-2.5 py-1.5 flex justify-between">
                          <span className="text-slate-500">Istima&apos;</span>
                          <span className="font-bold text-slate-800 tabular-nums">{ev.scores.istima}</span>
                        </div>
                        <div className="rounded-lg bg-white px-2.5 py-1.5 flex justify-between">
                          <span className="text-slate-500">Qira&apos;ah</span>
                          <span className="font-bold text-slate-800 tabular-nums">{ev.scores.qiraah}</span>
                        </div>
                        <div className="rounded-lg bg-white px-2.5 py-1.5 flex justify-between">
                          <span className="text-slate-500">Kalam</span>
                          <span className="font-bold text-slate-800 tabular-nums">{ev.scores.kalam}</span>
                        </div>
                        <div className="rounded-lg bg-white px-2.5 py-1.5 flex justify-between">
                          <span className="text-slate-500">Kitabah</span>
                          <span className="font-bold text-slate-800 tabular-nums">{ev.scores.kitabah}</span>
                        </div>
                      </div>

                      <div className="pt-1.5 border-t border-sky-100">
                        {ev.spreadsheetSync.state === 'pending_complete' ? (
                          <span className="text-[11px] font-medium text-amber-800">
                            Menunggu seluruh 3 DARS level {activeDisplayLevel} selesai untuk pencatatan akumulasi Spreadsheet.
                          </span>
                        ) : ev.spreadsheetSync.state === 'saved' ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                            <CloudCheck className="h-3.5 w-3.5" /> Akumulasi Tersimpan di Spreadsheet
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-rose-700 font-semibold">
                            <CloudOff className="h-3.5 w-3.5" /> Akumulasi belum masuk Spreadsheet
                          </span>
                        )}
                      </div>
                    </>
                  ) : (
                    <p className="text-slate-500">
                      Masuk ke tab Evaluasi &amp; Penutup pada {d.titleIndonesian} untuk mengerjakan 14 soal evaluasi.
                    </p>
                  )}
                </div>

                {/* Practice Maharah Progress */}
                <div className="divide-y divide-slate-100 text-xs">
                  {(['istima', 'kalam', 'qiraah', 'kitabah'] as MaharahId[]).map((m) => {
                    const mp = dp[m];
                    return (
                      <div key={m} className="flex items-center justify-between py-2">
                        <span className="text-slate-600">
                          Latihan {MAHARAH_META[m].indonesian.split(' ')[1]}
                        </span>
                        {mp.exerciseCompleted ? (
                          <span className="font-bold text-emerald-700 tabular-nums">{mp.score}/100</span>
                        ) : (
                          <span className="text-slate-400">Belum dikerjakan</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenDars(d.id)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                Buka {d.titleIndonesian}
              </button>
            </div>
          );
        })}
      </div>

      {/* Full History */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Riwayat Aktivitas Lengkap Saya</h2>
        {history.length === 0 ? (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Sparkles className="h-4 w-4 text-amber-500" />
            <span>Belum ada riwayat nilai yang tersimpan.</span>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {history.map((h) => (
              <div key={h.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-slate-400" />
                  <div>
                    <p className="font-semibold text-slate-800">{h.summary}</p>
                    <p className="text-xs text-slate-500">
                      {h.darsId.toUpperCase()} · Level {h.level} ·{' '}
                      {new Date(h.timestamp).toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>
                <span className="font-bold text-emerald-700 tabular-nums">{h.score}/100</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
