import { useEffect, useState } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import { ConfirmLeaveModal } from './components/ConfirmLeaveModal';
import { CoverPage } from './components/CoverPage';
import { DarsWorkspace } from './components/DarsWorkspace';
import { DashboardPage } from './components/DashboardPage';
import { GuruPortal } from './components/GuruPortal';
import { LoginPage } from './components/LoginPage';
import { ProfilePage } from './components/ProfilePage';
import { ResultsPage } from './components/ResultsPage';
import { LEVEL_THEMES } from './data/curriculum';
import type {
  ClassRoom,
  DarsId,
  DarsProgress,
  LevelId,
  MaharahId,
  StudentProgressRecord,
} from './types/elkpd';

type AppView = 'cover' | 'login' | 'dashboard' | 'dars1' | 'dars2' | 'dars3' | 'results' | 'profile';

const LOCAL_RECORD_KEY = 'elkpd_arabic_active_record_v1';

export default function App() {
  const [isGuruRoute, setIsGuruRoute] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.location.pathname.startsWith('/guru') : false
  );
  const [view, setView] = useState<AppView>('cover');
  const [record, setRecord] = useState<StudentProgressRecord | null>(null);
  // Keep studentToken strictly in React memory (never persisted to localStorage)
  const [studentToken, setStudentToken] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [workspaceDirty, setWorkspaceDirty] = useState(false);
  const [pendingView, setPendingView] = useState<AppView | null>(null);

  // Sync /guru route with browser navigation
  useEffect(() => {
    const onPopState = () => {
      setIsGuruRoute(window.location.pathname.startsWith('/guru'));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Restore saved local student session on boot & refresh fresh token + authoritative server state
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_RECORD_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as StudentProgressRecord;
        setRecord(parsed);
        if (parsed?.student?.nama && parsed?.student?.kelas && parsed?.student?.absen) {
          fetch('/api/student/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              nama: parsed.student.nama,
              kelas: parsed.student.kelas,
              absen: parsed.student.absen,
            }),
          })
            .then((r) => (r.ok ? r.json() : null))
            .then((data: { record?: StudentProgressRecord; studentToken?: string } | null) => {
              if (data?.record) {
                setRecord(data.record);
                try {
                  localStorage.setItem(LOCAL_RECORD_KEY, JSON.stringify(data.record));
                } catch {
                  // ignore
                }
              }
              if (data?.studentToken) {
                setStudentToken(data.studentToken);
              }
            })
            .catch(() => {
              // stay resilient offline
            });
        }
      }
    } catch {
      // ignore corrupted storage
    }
  }, []);

  if (isGuruRoute) {
    return (
      <GuruPortal
        onBackToStudentApp={() => {
          window.history.pushState({}, '', '/');
          setIsGuruRoute(false);
        }}
      />
    );
  }

  const syncLocalRecord = (nextRecord: StudentProgressRecord) => {
    setRecord(nextRecord);
    try {
      localStorage.setItem(LOCAL_RECORD_KEY, JSON.stringify(nextRecord));
    } catch {
      // ignore quota error
    }
  };

  const persistRecord = (nextRecord: StudentProgressRecord) => {
    syncLocalRecord(nextRecord);

    if (!studentToken) return;
    fetch('/api/student/progress', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({
        record: nextRecord,
        level: nextRecord.student.assignedLevel,
      }),
    }).catch(() => {
      // LocalStorage retains temporary progress if offline
    });
  };

  const handleSelectLevel = async (level: LevelId) => {
    if (!record || record.student.assignedLevel === level) return;
    const emptyMaharah = () => ({
      materialRead: false,
      exerciseCompleted: false,
      score: 0,
      attempts: 0,
      lastUpdated: new Date().toISOString(),
    });
    const emptyDars = (): DarsProgress => ({
      istima: emptyMaharah(),
      kalam: emptyMaharah(),
      qiraah: emptyMaharah(),
      kitabah: emptyMaharah(),
      evaluationScore: 0,
      evaluationCompleted: false,
    });
    const currentLevel = record.student.assignedLevel;
    const existingByLevel = record.darsByLevel || {
      LOW: { dars1: emptyDars(), dars2: emptyDars(), dars3: emptyDars() },
      MIDDLE: { dars1: emptyDars(), dars2: emptyDars(), dars3: emptyDars() },
      HIGH: { dars1: emptyDars(), dars2: emptyDars(), dars3: emptyDars() },
    };
    const nextByLevel = {
      ...existingByLevel,
      [currentLevel]: record.dars,
    };
    const targetDars = nextByLevel[level] || {
      dars1: emptyDars(),
      dars2: emptyDars(),
      dars3: emptyDars(),
    };
    const optimistic: StudentProgressRecord = {
      ...record,
      student: {
        ...record.student,
        assignedLevel: level,
        levelAssignedByTeacher: false,
      },
      dars: targetDars,
      darsByLevel: {
        ...nextByLevel,
        [level]: targetDars,
      },
    };
    syncLocalRecord(optimistic);

    if (!studentToken) return;
    try {
      const res = await fetch('/api/student/select-level', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${studentToken}`,
        },
        body: JSON.stringify({ level }),
      });
      if (res.ok) {
        const data = (await res.json()) as { record?: StudentProgressRecord };
        if (data.record) {
          syncLocalRecord(data.record);
        }
      }
    } catch {
      // keep optimistic local state
    }
  };

  const handleLogin = async (nama: string, kelas: ClassRoom, absen: string) => {
    const res = await fetch('/api/student/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nama, kelas, absen }),
    });
    const data = (await res.json()) as {
      record?: StudentProgressRecord;
      studentToken?: string;
      error?: string;
    };

    if (!res.ok || !data.record) {
      throw new Error(data.error || 'Gagal memuat sesi siswa.');
    }

    if (data.studentToken) {
      setStudentToken(data.studentToken);
    }
    syncLocalRecord(data.record);
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateDarsProgress = (
    darsId: DarsId,
    updater: (prev: DarsProgress) => DarsProgress,
    historyNote?: { maharah: MaharahId | 'evaluasi'; score: number; summary: string }
  ) => {
    if (!record) return;
    const updatedDars = updater(record.dars[darsId]);
    const nextHistory = historyNote
      ? [
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            timestamp: new Date().toISOString(),
            darsId,
            maharah: historyNote.maharah,
            level: record.student.assignedLevel,
            score: historyNote.score,
            summary: historyNote.summary,
          },
          ...record.history,
        ]
      : record.history;

    const nextDarsMap = {
      ...record.dars,
      [darsId]: updatedDars,
    };
    const nextRecord: StudentProgressRecord = {
      ...record,
      dars: nextDarsMap,
      darsByLevel: record.darsByLevel
        ? {
            ...record.darsByLevel,
            [record.student.assignedLevel]: nextDarsMap,
          }
        : undefined,
      history: nextHistory,
    };
    persistRecord(nextRecord);
  };

  const handleLogout = () => {
    localStorage.removeItem(LOCAL_RECORD_KEY);
    setRecord(null);
    setStudentToken(null);
    setMobileMenuOpen(false);
    setView('cover');
  };

  const handleNavigate = (target: AppView) => {
    setMobileMenuOpen(false);
    if (target !== 'cover' && target !== 'login' && !record) {
      setView('login');
      return;
    }
    if (workspaceDirty && target !== view) {
      setPendingView(target);
      return;
    }
    setWorkspaceDirty(false);
    setView(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (view === 'cover') {
    return (
      <CoverPage
        isLoggedIn={Boolean(record)}
        onStart={() => handleNavigate(record ? 'dashboard' : 'login')}
      />
    );
  }

  if (view === 'login' || !record) {
    return <LoginPage onBack={() => setView('cover')} onLogin={handleLogin} />;
  }

  const navItems: { id: AppView; label: string }[] = [
    { id: 'cover', label: 'Beranda' },
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'dars1', label: 'DARS 1' },
    { id: 'dars2', label: 'DARS 2' },
    { id: 'dars3', label: 'DARS 3' },
    { id: 'results', label: 'Hasil Belajar' },
    { id: 'profile', label: 'Profil' },
  ];

  const levelTheme = LEVEL_THEMES[record.student.assignedLevel];

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF8]">
      {/* Clean Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate('cover')}
            className="font-arabic-cairo text-xl font-black text-sky-900 whitespace-nowrap shrink-0"
            dir="rtl"
          >
            هَيَّا نَتَعَلَّمُ!
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden lg:flex items-center gap-5 text-sm font-semibold text-slate-600">
            {navItems.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
                    active
                      ? `border-sky-600 ${levelTheme.textClass}`
                      : 'border-transparent hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary action (Keluar) + mobile menu toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleLogout}
              className="hidden lg:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Keluar</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Menu navigasi"
              className="lg:hidden rounded-xl border border-slate-200 p-2 text-slate-700"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`block w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold ${
                  view === item.id ? 'bg-sky-50 text-sky-900' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-rose-700 hover:bg-rose-50"
            >
              <LogOut className="h-4 w-4" />
              <span>Keluar</span>
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main key={view} className="flex-1 animate-page-enter">
        {view === 'dashboard' && (
          <DashboardPage
            record={record}
            onSelectLevel={handleSelectLevel}
            onOpenDars={(dId) => handleNavigate(dId)}
            onOpenResults={() => handleNavigate('results')}
          />
        )}

        {(view === 'dars1' || view === 'dars2' || view === 'dars3') && (
          <DarsWorkspace
            key={`${view}-${record.student.assignedLevel}`}
            darsId={view}
            record={record}
            studentToken={studentToken}
            onUpdateProgress={handleUpdateDarsProgress}
            onSyncServerRecord={syncLocalRecord}
            onBackDashboard={() => handleNavigate('dashboard')}
            onUnsavedChange={setWorkspaceDirty}
          />
        )}

        <ConfirmLeaveModal
          open={Boolean(pendingView)}
          onCancel={() => setPendingView(null)}
          onConfirm={() => {
            const target = pendingView;
            setPendingView(null);
            setWorkspaceDirty(false);
            if (target) {
              setView(target);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
        />

        {view === 'results' && (
          <ResultsPage
            record={record}
            studentToken={studentToken}
            onOpenDars={(dId) => handleNavigate(dId)}
          />
        )}

        {view === 'profile' && (
          <ProfilePage
            record={record}
            onSelectLevel={handleSelectLevel}
            onLogout={handleLogout}
          />
        )}
      </main>

      {/* Subtle Author Footer with Bottom Callout */}
      <footer className="border-t border-slate-200/70 bg-white/90 py-5 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-6xl px-4 space-y-3">
          <div className="flex items-center justify-center border-b border-slate-100 pb-3">
            <span className="font-arabic-cairo text-xl sm:text-2xl font-extrabold text-sky-800" dir="rtl">
              هَيَّا نَبْدَأُ التَّعَلُّمَ!
            </span>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
            <span className="font-arabic-amiri text-sm font-bold text-sky-900" dir="rtl">
              الْكِتَابُ الإِضَافِيُّ الإِلِكْتُرُونِيُّ — لِلصَّفِّ السَّابِعِ بِالْمَدْرَسَةِ الْمُتَوَسِّطَةِ
            </span>
            <span>
              Author: Anisah Firdausi Nuzula · Prof. Dr. Muflihah, S. Ag., MA · Dr. H. Taufik, S. Ag., M. Pd. I.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
