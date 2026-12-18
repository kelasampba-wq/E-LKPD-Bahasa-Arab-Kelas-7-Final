import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  GraduationCap,
  History,
  Sparkles,
} from 'lucide-react';
import { DARS_LIST, LEVEL_THEMES, MAHARAH_META } from '../data/curriculum';
import type { DarsId, LevelId, MaharahId, StudentProgressRecord } from '../types/elkpd';
import { SafeEducationalImage } from './SafeEducationalImage';

interface DashboardPageProps {
  record: StudentProgressRecord;
  onSelectLevel: (level: LevelId) => void;
  onOpenDars: (darsId: DarsId) => void;
  onOpenResults: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  record,
  onSelectLevel,
  onOpenDars,
  onOpenResults,
}) => {
  const { student, dars, history } = record;
  const levelTheme = LEVEL_THEMES[student.assignedLevel];

  // Calculate overall progress across 3 Dars * (4 maharah + 1 evaluasi = 5 milestones)
  const calcDarsCompletion = (darsId: DarsId) => {
    const dp = dars[darsId];
    const maharahKeys: MaharahId[] = ['istima', 'kalam', 'qiraah', 'kitabah'];
    const completedCount =
      maharahKeys.filter((k) => dp[k].exerciseCompleted).length + (dp.evaluationCompleted ? 1 : 0);
    return {
      completedCount,
      totalCount: 5,
      percent: Math.round((completedCount / 5) * 100),
    };
  };

  const totalCompleted = (['dars1', 'dars2', 'dars3'] as DarsId[]).reduce(
    (sum, id) => sum + calcDarsCompletion(id).completedCount,
    0
  );
  const overallPercent = Math.round((totalCompleted / 15) * 100);

  // Recommend next Dars to continue
  const nextDarsId: DarsId =
    (['dars1', 'dars2', 'dars3'] as DarsId[]).find((id) => calcDarsCompletion(id).percent < 100) || 'dars1';

  const nextDarsInfo = DARS_LIST.find((d) => d.id === nextDarsId) || DARS_LIST[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 lg:px-8 space-y-8">
      {/* Greeting & Student Banner */}
      <section className="overflow-hidden rounded-3xl border border-sky-100 bg-white shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="font-arabic-cairo text-2xl sm:text-3xl font-extrabold text-sky-800" dir="rtl">
                مَرْحَبًا، أَهْلًا وَسَهْلًا!
              </p>
              <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
                Selamat Belajar, {student.nama}!
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                <span>Kelas {student.kelas}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Nomor Absen {student.absen}</span>
                <span aria-hidden="true">·</span>
                <span className={`font-semibold ${levelTheme.textClass}`}>
                  {levelTheme.nameIndonesian} ({levelTheme.nameArabic})
                </span>
              </div>
            </div>

            {/* Overall Progress Bar & Primary Action */}
            <div className="mt-6 space-y-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-600">
                  <span>Progres Pembelajaran Keseluruhan</span>
                  <span className="tabular-nums text-slate-900">
                    {totalCompleted}/15 Aktivitas ({overallPercent}%)
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${levelTheme.progressBarClass}`}
                    style={{ width: `${overallPercent}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenDars(nextDarsId)}
                  className={`inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold shadow-sm transition ${levelTheme.buttonClass}`}
                >
                  <span>Lanjutkan {nextDarsInfo.titleIndonesian}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenResults}
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <Award className="h-4 w-4 text-amber-500" />
                  <span>Lihat Hasil Belajar</span>
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[200px] bg-sky-50">
            <SafeEducationalImage
              src="/src/assets/images/dashboard_study_banner_1797571174804.jpg"
              alt="Ilustrasi meja belajar bahasa Arab dengan buku terbuka dan awan pastel"
              fallbackLabel="Belajar Bahasa Arab Kelas VII MTs"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Free Differentiated Level Choice (LOW, MIDDLE, HIGH) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-700">
              <Compass className="h-4 w-4" />
              <span>Pilih Tingkat Kemampuan Belajarmu</span>
            </div>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              Pembelajaran Berdiferensiasi (LOW · MIDDLE · HIGH)
            </h2>
            <p className="text-sm text-slate-500">
              Kamu bebas memilih dan berpindah tingkat kemampuan sesuai kesiapan belajarmu. Ketiga level memuat DARS 1, DARS 2, dan DARS 3 secara lengkap.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <GraduationCap className="h-4 w-4 text-amber-500" />
            <span>
              Status Level Aktif:{' '}
              <strong className={levelTheme.textClass}>{student.assignedLevel}</strong> ·{' '}
              <span className="tabular-nums">{overallPercent}% Tuntas</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {(['LOW', 'MIDDLE', 'HIGH'] as LevelId[]).map((lv) => {
            const theme = LEVEL_THEMES[lv];
            const isSelected = student.assignedLevel === lv;
            const lvDarsMap = lv === student.assignedLevel ? dars : record.darsByLevel?.[lv];
            const lvDoneCount = lvDarsMap
              ? (['dars1', 'dars2', 'dars3'] as DarsId[]).reduce((sum, id) => {
                  const dp = lvDarsMap[id];
                  if (!dp) return sum;
                  const mDone = (['istima', 'kalam', 'qiraah', 'kitabah'] as MaharahId[]).filter(
                    (k) => dp[k]?.exerciseCompleted
                  ).length;
                  return sum + mDone + (dp.evaluationCompleted ? 1 : 0);
                }, 0)
              : 0;
            const lvPercent = Math.round((lvDoneCount / 15) * 100);

            return (
              <button
                key={lv}
                type="button"
                onClick={() => onSelectLevel(lv)}
                aria-pressed={isSelected}
                className={`group flex flex-col justify-between rounded-3xl border p-5 text-left transition duration-200 ${
                  isSelected
                    ? `${theme.softBgClass} ${theme.borderClass} ring-2 ring-offset-1 ${
                        lv === 'LOW'
                          ? 'ring-emerald-400'
                          : lv === 'MIDDLE'
                          ? 'ring-sky-400'
                          : 'ring-violet-400'
                      } shadow-sm`
                    : 'border-slate-200 bg-white hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-xs'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider ${theme.textClass}`}
                    >
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          lv === 'LOW'
                            ? 'bg-emerald-500'
                            : lv === 'MIDDLE'
                            ? 'bg-sky-600'
                            : 'bg-violet-600'
                        }`}
                      />
                      <span>{theme.nameIndonesian}</span>
                    </span>
                    {isSelected ? (
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold ${theme.textClass}`}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Dipilih</span>
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-slate-400 group-hover:text-slate-700">
                        Pilih Level
                      </span>
                    )}
                  </div>

                  <p className="font-arabic-cairo text-xl font-bold text-slate-900 text-right" dir="rtl">
                    {theme.nameArabic}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {theme.descriptionIndonesian}
                  </p>
                </div>

                <div className="mt-4 space-y-2 border-t border-slate-200/70 pt-3">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 tabular-nums">
                    <span>Progres Level {lv}</span>
                    <span>{lvDoneCount}/15 ({lvPercent}%)</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${theme.progressBarClass}`}
                      style={{ width: `${lvPercent}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Three DARS Selection */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Pilihan Materi Pembelajaran (3 DARS)</h2>
            <p className="text-sm text-slate-500">
              Setiap DARS memiliki materi, 4 maharah, latihan, evaluasi, dan mahfudzat motivasi.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {DARS_LIST.map((d) => {
            const comp = calcDarsCompletion(d.id);
            const dp = dars[d.id];
            return (
              <div
                key={d.id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs transition duration-200 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  <SafeEducationalImage
                    src={d.bannerImage}
                    alt={d.titleIndonesian}
                    fallbackLabel={d.titleIndonesian}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-103"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-arabic-tajawal font-bold text-sky-700" dir="rtl">
                        {d.numberArabic}
                      </span>
                      <span className="tabular-nums font-semibold">{comp.percent}% Selesai</span>
                    </div>

                    <h3
                      className="mt-1.5 font-arabic-cairo text-xl font-bold text-slate-900 leading-snug"
                      dir="rtl"
                    >
                      {d.titleArabic}
                    </h3>
                    <p className="mt-1 text-base font-bold text-slate-800">{d.titleIndonesian}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">{d.subtitleIndonesian}</p>

                    {/* 4 Maharah mini checklist */}
                    <div className="mt-4 grid grid-cols-2 gap-1.5 text-xs">
                      {(['istima', 'kalam', 'qiraah', 'kitabah'] as MaharahId[]).map((m) => {
                        const done = dp[m].exerciseCompleted;
                        return (
                          <div
                            key={m}
                            className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 ${
                              done ? 'bg-emerald-50 text-emerald-800 font-semibold' : 'bg-slate-50 text-slate-500'
                            }`}
                          >
                            {done ? (
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                            ) : (
                              <BookOpen className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            )}
                            <span className="truncate">{MAHARAH_META[m].id.toUpperCase()}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-5 space-y-3">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${levelTheme.progressBarClass}`}
                        style={{ width: `${comp.percent}%` }}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenDars(d.id)}
                      className={`flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition ${levelTheme.buttonClass}`}
                    >
                      <span>{comp.completedCount > 0 ? 'Lanjutkan DARS' : 'Mulai Belajar'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Activity History */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <History className="h-5 w-5 text-sky-600" />
            <h2 className="text-lg font-bold text-slate-900">Riwayat Pengerjaan Terbaru</h2>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onOpenResults}
              className="text-xs font-semibold text-sky-700 hover:underline"
            >
              Lihat Semua Nilai
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
            <Sparkles className="h-5 w-5 text-amber-500 shrink-0" />
            <span>
              Belum ada aktivitas latihan yang tersimpan. Pilih salah satu DARS di atas untuk memulai!
            </span>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {history.slice(0, 5).map((item) => (
              <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-slate-400 shrink-0" />
                  <div>
                    <p className="font-semibold text-slate-800">{item.summary}</p>
                    <p className="text-xs text-slate-500">
                      {item.darsId.toUpperCase()} · Level {item.level} ·{' '}
                      {new Date(item.timestamp).toLocaleString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
                <span className="font-bold tabular-nums text-emerald-700">Nilai: {item.score}/100</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
