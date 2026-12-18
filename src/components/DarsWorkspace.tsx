import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cloud,
  Sparkles,
  Star,
} from 'lucide-react';
import { DARS_MAP, LEVEL_THEMES, MAHARAH_META } from '../data/curriculum';
import type {
  DarsId,
  DarsProgress,
  EvaluationSubmissionRecord,
  MaharahId,
  StudentProgressRecord,
} from '../types/elkpd';
import { ArabicAudioPlayer } from './ArabicAudioPlayer';
import { ConfirmLeaveModal } from './ConfirmLeaveModal';
import { EvaluationSection } from './EvaluationSection';
import { IstimaSection } from './maharah/IstimaSection';
import { KalamSection } from './maharah/KalamSection';
import { KitabahSection } from './maharah/KitabahSection';
import { QiraahSection } from './maharah/QiraahSection';

type WorkspaceTab = MaharahId | 'evaluasi';

interface DarsWorkspaceProps {
  darsId: DarsId;
  record: StudentProgressRecord;
  studentToken: string | null;
  onUpdateProgress: (
    darsId: DarsId,
    updater: (prev: DarsProgress) => DarsProgress,
    historyNote?: { maharah: MaharahId | 'evaluasi'; score: number; summary: string }
  ) => void;
  onSyncServerRecord: (updatedRecord: StudentProgressRecord) => void;
  onBackDashboard: () => void;
  onUnsavedChange?: (dirty: boolean) => void;
}

const TAB_ORDER: WorkspaceTab[] = ['istima', 'kalam', 'qiraah', 'kitabah', 'evaluasi'];

export const DarsWorkspace: React.FC<DarsWorkspaceProps> = ({
  darsId,
  record,
  studentToken,
  onUpdateProgress,
  onSyncServerRecord,
  onBackDashboard,
  onUnsavedChange,
}) => {
  const darsDef = DARS_MAP[darsId];
  const level = record.student.assignedLevel;
  const levelTheme = LEVEL_THEMES[level];
  const levelContent = darsDef.levels[level];
  const darsProgress = record.dars[darsId];

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('istima');
  const [isDirty, setIsDirtyState] = useState(false);
  const [pendingNav, setPendingNav] = useState<(() => void) | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const setIsDirty = (val: boolean) => {
    setIsDirtyState(val);
    onUnsavedChange?.(val);
  };

  React.useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  const showToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 4000);
  };

  const guardNavigation = (action: () => void) => {
    if (isDirty) {
      setPendingNav(() => action);
    } else {
      action();
    }
  };

  const handleTabChange = (nextTab: WorkspaceTab) => {
    if (nextTab === activeTab) return;
    guardNavigation(() => {
      setIsDirty(false);
      setActiveTab(nextTab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const currentIdx = TAB_ORDER.indexOf(activeTab);

  const handleMarkRead = (m: MaharahId) => {
    onUpdateProgress(darsId, (prev) => ({
      ...prev,
      [m]: {
        ...prev[m],
        materialRead: true,
        lastUpdated: new Date().toISOString(),
      },
    }));
    showToast(`Materi ${MAHARAH_META[m].indonesian} ditandai sudah dipelajari!`);
  };

  const handleSubmitExercise = (m: MaharahId, score: number, answers: Record<string, string>) => {
    onUpdateProgress(
      darsId,
      (prev) => ({
        ...prev,
        [m]: {
          materialRead: true,
          exerciseCompleted: true,
          score: Math.max(prev[m].score || 0, score),
          attempts: (prev[m].attempts || 0) + 1,
          lastUpdated: new Date().toISOString(),
          answers,
        },
      }),
      {
        maharah: m,
        score,
        summary: `Menyelesaikan ${MAHARAH_META[m].indonesian} (${darsDef.titleIndonesian})`,
      }
    );
    showToast(`Alhamdulillah! Latihan ${MAHARAH_META[m].indonesian} tersimpan (Skor: ${score}/100).`);
  };

  const handleEvaluationCompleted = (
    evaluation: EvaluationSubmissionRecord,
    updatedStudentRecord?: StudentProgressRecord
  ) => {
    setIsDirty(false);
    if (updatedStudentRecord) {
      onSyncServerRecord(updatedStudentRecord);
    } else {
      onUpdateProgress(darsId, (prev) => ({
        ...prev,
        evaluationCompleted: true,
        evaluationScore: evaluation.scores.finalScore,
      }));
    }
    showToast(
      `Evaluasi ${darsDef.titleIndonesian} selesai! Nilai Akhir: ${evaluation.scores.finalScore}/100.`
    );
  };

  const completedSteps =
    (['istima', 'kalam', 'qiraah', 'kitabah'] as MaharahId[]).filter(
      (k) => darsProgress[k].exerciseCompleted
    ).length + (darsProgress.evaluationCompleted ? 1 : 0);
  const darsPercent = Math.round((completedSteps / 5) * 100);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      <ConfirmLeaveModal
        open={Boolean(pendingNav)}
        onCancel={() => setPendingNav(null)}
        onConfirm={() => {
          const fn = pendingNav;
          setPendingNav(null);
          setIsDirty(false);
          fn?.();
        }}
      />

      {/* Success Toast */}
      {successToast && (
        <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 rounded-2xl border border-emerald-300 bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg">
          <Sparkles className="h-4 w-4 text-amber-300 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Top DARS Header */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => guardNavigation(onBackDashboard)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Dashboard</span>
          </button>

          <div className="flex items-center gap-3 text-xs">
            <span className={`font-bold ${levelTheme.textClass}`}>
              {levelTheme.nameIndonesian} · {levelTheme.nameArabic}
            </span>
            <span aria-hidden="true" className="text-slate-300">
              |
            </span>
            <span className="font-semibold text-slate-600 tabular-nums">
              Progres DARS: {darsPercent}% ({completedSteps}/5)
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="font-arabic-tajawal text-sm font-bold text-sky-700" dir="rtl">
              {darsDef.numberArabic}
            </p>
            <h1 className="font-arabic-cairo text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5" dir="rtl">
              {darsDef.titleArabic}
            </h1>
            <p className="text-base font-bold text-slate-800 mt-1">{darsDef.titleIndonesian}</p>
            <p className="text-xs text-slate-500 mt-0.5">{levelContent.summaryIndonesian}</p>
          </div>

          <div className="w-full md:w-64 shrink-0">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-500 ${levelTheme.progressBarClass}`}
                style={{ width: `${darsPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* 4 Maharah + Evaluasi Stepper Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          {TAB_ORDER.map((tabId, idx) => {
            const isActive = activeTab === tabId;
            const isDone =
              tabId === 'evaluasi'
                ? darsProgress.evaluationCompleted
                : darsProgress[tabId].exerciseCompleted;

            const titleAr = tabId === 'evaluasi' ? 'التَّقْيِيمُ' : MAHARAH_META[tabId].arabic;
            const titleId =
              tabId === 'evaluasi'
                ? 'Evaluasi & Penutup'
                : `${idx + 1}. ${tabId.charAt(0).toUpperCase() + tabId.slice(1)}`;

            return (
              <button
                key={tabId}
                type="button"
                onClick={() => handleTabChange(tabId)}
                className={`flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-left transition whitespace-nowrap ${
                  isActive
                    ? `${levelTheme.buttonClass} border-transparent shadow-xs`
                    : isDone
                    ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100/70'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {isDone && (
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-emerald-600'}`}
                  />
                )}
                <div>
                  <span className="block text-xs font-bold leading-tight">{titleId}</span>
                  <span
                    className="block font-arabic-tajawal text-[11px] opacity-85 leading-tight mt-0.5"
                    dir="rtl"
                  >
                    {titleAr}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Maharah Content */}
      <div key={activeTab} className="animate-page-enter">
        {activeTab === 'istima' && (
        <IstimaSection
          level={level}
          content={levelContent.istima}
          progress={darsProgress.istima}
          onMarkRead={() => handleMarkRead('istima')}
          onSubmitExercise={(score, ans) => handleSubmitExercise('istima', score, ans)}
          onDirtyChange={setIsDirty}
        />
      )}

      {activeTab === 'kalam' && (
        <KalamSection
          darsTitle={`${darsDef.titleArabic} (${darsDef.titleIndonesian})`}
          studentName={record.student.nama}
          level={level}
          content={levelContent.kalam}
          progress={darsProgress.kalam}
          onMarkRead={() => handleMarkRead('kalam')}
          onSubmitExercise={(score, ans) => handleSubmitExercise('kalam', score, ans)}
          onDirtyChange={setIsDirty}
        />
      )}

      {activeTab === 'qiraah' && (
        <QiraahSection
          level={level}
          bannerImage={darsDef.bannerImage}
          content={levelContent.qiraah}
          progress={darsProgress.qiraah}
          onMarkRead={() => handleMarkRead('qiraah')}
          onSubmitExercise={(score, ans) => handleSubmitExercise('qiraah', score, ans)}
          onDirtyChange={setIsDirty}
        />
      )}

      {activeTab === 'kitabah' && (
        <KitabahSection
          darsTitle={`${darsDef.titleArabic} (${darsDef.titleIndonesian})`}
          level={level}
          bannerImage={darsDef.bannerImage}
          content={levelContent.kitabah}
          progress={darsProgress.kitabah}
          onMarkRead={() => handleMarkRead('kitabah')}
          onSubmitExercise={(score, ans) => handleSubmitExercise('kitabah', score, ans)}
          onDirtyChange={setIsDirty}
        />
      )}

      {/* Evaluasi & Mahfudzat Penutup DARS */}
      {activeTab === 'evaluasi' && (
        <div className="space-y-8">
          <EvaluationSection
            darsId={darsId}
            darsTitleIndonesian={darsDef.titleIndonesian}
            level={level}
            studentId={record.student.id}
            studentToken={studentToken}
            onEvaluationCompleted={handleEvaluationCompleted}
            onDirtyChange={setIsDirty}
          />

          {/* Decorative Mahfudzat Card at the end of DARS (not scored, purely motivational) */}
          <section
            aria-label="Mahfudzat Motivasi"
            className="relative overflow-hidden rounded-3xl border border-amber-200 bg-gradient-to-br from-[#FFFBEB] via-[#FFF7ED] to-[#F5F3FF] p-7 sm:p-9 shadow-sm"
          >
            {/* Gentle decorative clouds, stars, and book */}
            <div className="pointer-events-none absolute top-4 left-6 text-sky-300/70 animate-cloud-drift">
              <Cloud className="h-12 w-12 fill-white" />
            </div>
            <div className="pointer-events-none absolute bottom-4 right-8 text-amber-400/80 animate-twinkle">
              <Star className="h-8 w-8 fill-amber-300" />
            </div>
            <div className="pointer-events-none absolute top-6 right-10 text-violet-400/70 animate-float-slow">
              <BookOpen className="h-9 w-9" />
            </div>

            <div className="relative mx-auto max-w-2xl text-center space-y-3">
              <p className="text-xs font-bold uppercase tracking-widest text-amber-700">
                Mahfudzat & Mutiara Hikmah — Penutup {darsDef.titleIndonesian}
              </p>

              <p
                className="font-arabic-amiri text-4xl sm:text-5xl font-bold text-sky-950 leading-[1.6] py-2"
                dir="rtl"
              >
                {darsDef.mahfudzat.arabic}
              </p>

              <p className="text-xs italic text-slate-500">{darsDef.mahfudzat.transliteration}</p>

              <p className="text-base sm:text-lg font-bold text-slate-800">
                “{darsDef.mahfudzat.indonesian}”
              </p>

              <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">
                {darsDef.mahfudzat.reflectionIndonesian}
              </p>

              <div className="pt-2 flex justify-center">
                <ArabicAudioPlayer text={darsDef.mahfudzat.arabic} label="Dengarkan Mahfudzat" compact />
              </div>
            </div>
          </section>
        </div>
      )}
      </div>

      {/* Back / Next Navigation Bar between Maharah steps */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4">
        <button
          type="button"
          onClick={() => {
            if (currentIdx > 0) {
              handleTabChange(TAB_ORDER[currentIdx - 1]);
            } else {
              guardNavigation(onBackDashboard);
            }
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{currentIdx > 0 ? 'Kembali ke Bagian Sebelumnya' : 'Kembali ke Dashboard'}</span>
        </button>

        {currentIdx < TAB_ORDER.length - 1 ? (
          <button
            type="button"
            onClick={() => handleTabChange(TAB_ORDER[currentIdx + 1])}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition ${levelTheme.buttonClass}`}
          >
            <span>
              Lanjut ke{' '}
              {TAB_ORDER[currentIdx + 1] === 'evaluasi'
                ? 'Evaluasi & Penutup'
                : MAHARAH_META[TAB_ORDER[currentIdx + 1] as MaharahId].indonesian}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => guardNavigation(onBackDashboard)}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Selesai & Kembali ke Dashboard</span>
          </button>
        )}
      </div>
    </div>
  );
};
