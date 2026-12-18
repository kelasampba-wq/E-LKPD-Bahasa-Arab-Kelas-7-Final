import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BarChart3,
  Check,
  CheckCircle2,
  ClipboardCheck,
  CloudCheck,
  CloudOff,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  KeyRound,
  Loader2,
  LogOut,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Table2,
  Users,
  X,
} from 'lucide-react';
import { CLASSROOMS, LEVEL_THEMES } from '../data/curriculum';
import type {
  AccumulatedEvaluationSummary,
  DarsId,
  EvaluationSubmissionRecord,
  LevelId,
  StudentProfile,
  TeacherConfig,
} from '../types/elkpd';

interface GuruPortalProps {
  onBackToStudentApp: () => void;
}

interface DraftSummary {
  studentId: string;
  studentName: string;
  studentClass: string;
  attendanceNumber: string;
  darsId: DarsId;
  darsLabel: string;
  level: LevelId;
  updatedAt: string;
}

interface GuruDashboardPayload {
  teacherConfig: TeacherConfig;
  usingDefaultPassword: boolean;
  students: StudentProfile[];
  completedEvaluations: EvaluationSubmissionRecord[];
  accumulatedSummaries?: AccumulatedEvaluationSummary[];
  drafts: DraftSummary[];
  spreadsheetStatus: {
    endpoint: string;
    connected: boolean;
    httpStatus?: number;
    message: string;
    checkedAt: string;
    spreadsheetRows?: Record<string, unknown>[];
  };
}

const APPS_SCRIPT_CODE = `function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) ? String(e.parameter.action) : 'status';
  if (action === 'list') {
    try {
      var ss = SpreadsheetApp.getActiveSpreadsheet();
      var sheet = ss.getSheetByName('Rekap Evaluasi');
      var rows = [];
      if (sheet && sheet.getLastRow() > 1) {
        var values = sheet.getRange(2, 1, sheet.getLastRow() - 1, 5).getValues();
        rows = values.map(function(r) {
          return {
            nama: r[0],
            kelas: r[1],
            absen: r[2],
            nilai: r[3],
            keterangan: r[4]
          };
        });
      }
      return ContentService
        .createTextOutput(JSON.stringify({ ok: true, status: 'Connected', service: 'E-LKPD Bahasa Arab Kelas VII', rows: rows }))
        .setMimeType(ContentService.MimeType.JSON);
    } catch (err) {
      return ContentService
        .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
        .setMimeType(ContentService.MimeType.JSON);
    }
  }
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, status: 'Connected', service: 'E-LKPD Bahasa Arab Kelas VII' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var payload = JSON.parse(e.postData.contents);
    if (!payload.completed_all_dars) {
      return ContentService
        .createTextOutput(JSON.stringify({ ok: false, error: 'Seluruh 3 DARS pada level ini belum selesai.' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var nama = String(payload.nama || '').trim();
    var kelas = String(payload.kelas || '').trim();
    var absen = String(payload.absen || '').trim();
    var nilai = Number(payload.nilai_akumulasi || 0);
    var keterangan = String(payload.keterangan || '').trim().toUpperCase();

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('Rekap Evaluasi') || ss.insertSheet('Rekap Evaluasi');
    var expectedHeaders = ['Nama', 'Kelas', 'Absen', 'Nilai (Akumulasi Evaluasi)', 'Keterangan'];

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(expectedHeaders);
    } else {
      sheet.getRange(1, 1, 1, 5).setValues([expectedHeaders]);
      if (sheet.getLastColumn() > 5) {
        sheet.deleteColumns(6, sheet.getLastColumn() - 5);
      }
    }

    var lastRow = sheet.getLastRow();
    var matchRow = -1;
    if (lastRow > 1) {
      var existing = sheet.getRange(2, 1, lastRow - 1, 5).getValues();
      for (var i = 0; i < existing.length; i++) {
        var rowNama = String(existing[i][0] || '').trim().toLowerCase();
        var rowKelas = String(existing[i][1] || '').trim().toLowerCase();
        var rowAbsen = String(existing[i][2] || '').trim().toLowerCase();
        var rowKet = String(existing[i][4] || '').trim().toUpperCase();
        if (
          rowNama === nama.toLowerCase() &&
          rowKelas === kelas.toLowerCase() &&
          rowAbsen === absen.toLowerCase() &&
          rowKet === keterangan
        ) {
          matchRow = i + 2;
          break;
        }
      }
    }

    var rowValues = [nama, kelas, absen, nilai, keterangan];
    if (matchRow !== -1) {
      sheet.getRange(matchRow, 1, 1, 5).setValues([rowValues]);
    } else {
      sheet.appendRow(rowValues);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, status: 'Saved successfully' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;

export const GuruPortal: React.FC<GuruPortalProps> = ({ onBackToStudentApp }) => {
  // Strictly in-memory teacher token — NEVER stored in localStorage/sessionStorage
  const [guruToken, setGuruToken] = useState<string | null>(null);
  const [username, setUsername] = useState('guru');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [dashboard, setDashboard] = useState<GuruDashboardPayload | null>(null);
  const [loadingDash, setLoadingDash] = useState(false);
  const [activeTab, setActiveTab] = useState<'rekap' | 'grafik' | 'pengaturan'>('rekap');
  const [syncing, setSyncing] = useState(false);
  const [syncBannerMsg, setSyncBannerMsg] = useState<string | null>(null);

  // Filters & sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [filterKelas, setFilterKelas] = useState<string>('ALL');
  const [filterDars, setFilterDars] = useState<string>('ALL');
  const [filterLevel, setFilterLevel] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'COMPLETED' | 'IN_PROGRESS'>('ALL');
  const [filterSync, setFilterSync] = useState<'ALL' | 'SAVED' | 'FAILED'>('ALL');
  const [sortOrder, setSortOrder] = useState<'newest' | 'highest' | 'lowest'>('newest');

  const [selectedDetail, setSelectedDetail] = useState<EvaluationSubmissionRecord | null>(null);

  // Teacher settings state
  const [savingLevelId, setSavingLevelId] = useState<string | null>(null);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwFeedback, setPwFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [changingPw, setChangingPw] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  const fetchDashboard = useCallback(async (token: string) => {
    setLoadingDash(true);
    try {
      const res = await fetch('/api/guru/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setGuruToken(null);
        setDashboard(null);
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as GuruDashboardPayload;
        setDashboard(data);
      }
    } finally {
      setLoadingDash(false);
    }
  }, []);

  useEffect(() => {
    if (guruToken) {
      void fetchDashboard(guruToken);
    }
  }, [guruToken, fetchDashboard]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch('/api/guru/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Login guru gagal.');
      }
      setPassword('');
      setGuruToken(data.token);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Gagal masuk ke dashboard guru.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleSyncPending = async (target?: {
    submissionId?: string;
    studentId?: string;
    level?: LevelId;
  }) => {
    if (!guruToken || syncing) return;
    setSyncing(true);
    setSyncBannerMsg(null);
    try {
      const res = await fetch('/api/guru/sync-pending', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${guruToken}`,
        },
        body: JSON.stringify(target || {}),
      });
      const data = (await res.json()) as { message?: string };
      setSyncBannerMsg(data.message || 'Sinkronisasi selesai.');
      await fetchDashboard(guruToken);
    } finally {
      setSyncing(false);
    }
  };

  const handleAssignLevel = async (payload: {
    defaultLevel?: LevelId;
    studentId?: string;
    studentLevel?: LevelId;
  }) => {
    if (!guruToken) return;
    setSavingLevelId(payload.studentId || 'default');
    try {
      const res = await fetch('/api/guru/assign-level', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${guruToken}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        await fetchDashboard(guruToken);
      }
    } finally {
      setSavingLevelId(null);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guruToken) return;
    setPwFeedback(null);
    if (newPw.length < 4) {
      setPwFeedback({ ok: false, text: 'Password baru minimal 4 karakter.' });
      return;
    }
    if (newPw !== confirmPw) {
      setPwFeedback({ ok: false, text: 'Konfirmasi password baru tidak cocok.' });
      return;
    }
    setChangingPw(true);
    try {
      const res = await fetch('/api/guru/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${guruToken}`,
        },
        body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'Gagal mengganti password.');
      setCurrentPw('');
      setNewPw('');
      setConfirmPw('');
      setPwFeedback({ ok: true, text: data.message || 'Password berhasil diperbarui.' });
      await fetchDashboard(guruToken);
    } catch (err) {
      setPwFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'Gagal memperbarui password.',
      });
    } finally {
      setChangingPw(false);
    }
  };

  // Filtered & sorted rows
  const filteredCompleted = useMemo(() => {
    const list = dashboard?.completedEvaluations || [];
    const q = searchQuery.trim().toLowerCase();
    const filtered = list.filter((ev) => {
      if (filterStatus === 'IN_PROGRESS') return false;
      if (filterKelas !== 'ALL' && ev.studentClass !== filterKelas) return false;
      if (filterDars !== 'ALL' && ev.darsId !== filterDars) return false;
      if (filterLevel !== 'ALL' && ev.level !== filterLevel) return false;
      if (filterSync === 'SAVED' && ev.spreadsheetSync.state !== 'saved') return false;
      if (filterSync === 'FAILED' && ev.spreadsheetSync.state === 'saved') return false;
      if (
        q &&
        !ev.studentName.toLowerCase().includes(q) &&
        !ev.attendanceNumber.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return filtered.sort((a, b) => {
      if (sortOrder === 'highest') return b.scores.finalScore - a.scores.finalScore;
      if (sortOrder === 'lowest') return a.scores.finalScore - b.scores.finalScore;
      return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
    });
  }, [dashboard, searchQuery, filterKelas, filterDars, filterLevel, filterStatus, filterSync, sortOrder]);

  const filteredAccumulated = useMemo(() => {
    const list = dashboard?.accumulatedSummaries || [];
    const q = searchQuery.trim().toLowerCase();
    const filtered = list.filter((s) => {
      if (filterKelas !== 'ALL' && s.studentClass !== filterKelas) return false;
      if (filterLevel !== 'ALL' && s.level !== filterLevel) return false;
      if (filterStatus === 'COMPLETED' && !s.allCompleted) return false;
      if (filterStatus === 'IN_PROGRESS' && s.allCompleted) return false;
      if (filterSync === 'SAVED' && s.spreadsheetSync.state !== 'saved') return false;
      if (filterSync === 'FAILED' && (!s.allCompleted || s.spreadsheetSync.state === 'saved')) {
        return false;
      }
      if (
        q &&
        !s.studentName.toLowerCase().includes(q) &&
        !s.attendanceNumber.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return filtered.sort((a, b) => {
      if (sortOrder === 'highest') {
        return (b.accumulatedFinalScore ?? -1) - (a.accumulatedFinalScore ?? -1);
      }
      if (sortOrder === 'lowest') {
        return (a.accumulatedFinalScore ?? 999) - (b.accumulatedFinalScore ?? 999);
      }
      return a.studentName.localeCompare(b.studentName);
    });
  }, [dashboard, searchQuery, filterKelas, filterLevel, filterStatus, filterSync, sortOrder]);

  const filteredDrafts = useMemo(() => {
    if (filterStatus === 'COMPLETED' || filterSync !== 'ALL') return [];
    const list = dashboard?.drafts || [];
    const q = searchQuery.trim().toLowerCase();
    return list.filter((d) => {
      if (filterKelas !== 'ALL' && d.studentClass !== filterKelas) return false;
      if (filterDars !== 'ALL' && d.darsId !== filterDars) return false;
      if (filterLevel !== 'ALL' && d.level !== filterLevel) return false;
      if (
        q &&
        !d.studentName.toLowerCase().includes(q) &&
        !d.attendanceNumber.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [dashboard, searchQuery, filterKelas, filterDars, filterLevel, filterStatus]);

  // Real-data analytics calculations
  const analytics = useMemo(() => {
    const evals = dashboard?.completedEvaluations || [];
    const count = evals.length;
    const avg = (vals: number[]) =>
      vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 100) / 100 : 0;

    const avgFinal = avg(evals.map((e) => e.scores.finalScore));
    const tuntasCount = evals.filter((e) => e.scores.finalScore >= 75).length;
    const tuntasPct = count ? Math.round((tuntasCount / count) * 100) : 0;
    const syncedCount = evals.filter((e) => e.spreadsheetSync.state === 'saved').length;

    const byMaharah = [
      { label: "Istima'", value: avg(evals.map((e) => e.scores.istima)), color: '#0284C7' },
      { label: "Qira'ah", value: avg(evals.map((e) => e.scores.qiraah)), color: '#059669' },
      { label: 'Kalam', value: avg(evals.map((e) => e.scores.kalam)), color: '#7C3AED' },
      { label: 'Kitabah', value: avg(evals.map((e) => e.scores.kitabah)), color: '#D97706' },
      { label: 'Nilai Akhir', value: avgFinal, color: '#0F172A' },
    ];

    const byLevel: { level: LevelId; avg: number; count: number; color: string }[] = [
      {
        level: 'LOW',
        avg: avg(evals.filter((e) => e.level === 'LOW').map((e) => e.scores.finalScore)),
        count: evals.filter((e) => e.level === 'LOW').length,
        color: '#10B981',
      },
      {
        level: 'MIDDLE',
        avg: avg(evals.filter((e) => e.level === 'MIDDLE').map((e) => e.scores.finalScore)),
        count: evals.filter((e) => e.level === 'MIDDLE').length,
        color: '#0284C7',
      },
      {
        level: 'HIGH',
        avg: avg(evals.filter((e) => e.level === 'HIGH').map((e) => e.scores.finalScore)),
        count: evals.filter((e) => e.level === 'HIGH').length,
        color: '#7C3AED',
      },
    ];

    const byDars = (['dars1', 'dars2', 'dars3'] as DarsId[]).map((dId, i) => ({
      label: `DARS ${i + 1}`,
      avg: avg(evals.filter((e) => e.darsId === dId).map((e) => e.scores.finalScore)),
      count: evals.filter((e) => e.darsId === dId).length,
    }));

    const distribution = [
      { label: '0–59', count: evals.filter((e) => e.scores.finalScore < 60).length, color: '#E11D48' },
      {
        label: '60–74',
        count: evals.filter((e) => e.scores.finalScore >= 60 && e.scores.finalScore < 75).length,
        color: '#F59E0B',
      },
      {
        label: '75–84',
        count: evals.filter((e) => e.scores.finalScore >= 75 && e.scores.finalScore < 85).length,
        color: '#0284C7',
      },
      {
        label: '85–100',
        count: evals.filter((e) => e.scores.finalScore >= 85).length,
        color: '#059669',
      },
    ];

    return {
      count,
      avgFinal,
      tuntasPct,
      syncedCount,
      byMaharah,
      byLevel,
      byDars,
      distribution,
    };
  }, [dashboard]);

  // Export UTF-8 BOM CSV for Excel matching exact 5-column Google Spreadsheet format
  const handleExportCsv = () => {
    const header = [
      'Nama',
      'Kelas',
      'Absen',
      'Nilai (Akumulasi Evaluasi)',
      'Keterangan',
    ];

    const escapeCsv = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;

    const completeOnly = filteredAccumulated.filter(
      (s) => s.allCompleted && s.accumulatedFinalScore !== null
    );
    const rows = completeOnly.map((s) =>
      [
        s.studentName,
        s.studentClass,
        s.attendanceNumber,
        s.accumulatedFinalScore ?? '',
        s.level,
      ]
        .map(escapeCsv)
        .join(',')
    );

    const csv = '\uFEFF' + [header.map(escapeCsv).join(','), ...rows].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rekap-evaluasi-spreadsheet-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // === TEACHER LOGIN GATE ===
  if (!guruToken) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F0F7FF] via-[#FFFDF8] to-[#F5F3FF] flex flex-col justify-center px-4 py-10">
        <div className="mx-auto w-full max-w-md space-y-5">
          <button
            type="button"
            onClick={onBackToStudentApp}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Halaman Siswa</span>
          </button>

          <div className="rounded-3xl border border-violet-200 bg-white p-7 shadow-sm space-y-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <p className="font-arabic-cairo text-lg font-bold text-violet-900" dir="rtl">
                  لَوْحَةُ تَحَكُّمِ الْمُعَلِّمِ
                </p>
                <h1 className="text-xl font-bold text-slate-900">Portal Dashboard Guru</h1>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Masuk untuk melihat rekap nilai evaluasi 4 maharah seluruh siswa, grafik analisis kelas, sinkronisasi Google Spreadsheet, serta pengaturan level & akun guru.
            </p>

            <form onSubmit={(e) => void handleLogin(e)} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Username Guru</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violet-400 focus:outline-none"
                  placeholder="guru"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Password Guru</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 pr-10 text-sm focus:border-violet-400 focus:outline-none"
                    placeholder="Masukkan password guru"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {loginError && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-800">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                  <span>{loginError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-violet-600 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-violet-700 disabled:opacity-60"
              >
                {loggingIn ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                <span>Masuk Dashboard Guru</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // === AUTHENTICATED TEACHER DASHBOARD ===
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Detail Inspection Modal */}
      {selectedDetail && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-xl space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Detail Evaluasi — {selectedDetail.studentName} ({selectedDetail.studentClass} · Absen{' '}
                  {selectedDetail.attendanceNumber})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selectedDetail.darsLabel} · Level {selectedDetail.level} ·{' '}
                  {new Date(selectedDetail.submittedAt).toLocaleString('id-ID')} · ID:{' '}
                  <span className="font-mono">{selectedDetail.submissionId}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDetail(null)}
                className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <div className="rounded-xl border border-slate-200 p-3">
                <p className="text-[11px] text-slate-500">Istima&apos;</p>
                <p className="text-xl font-extrabold text-sky-700">{selectedDetail.scores.istima}</p>
              </div>
              <div className="rounded-xl border border-slate-200 p-3">
                <p className="text-[11px] text-slate-500">Qira&apos;ah</p>
                <p className="text-xl font-extrabold text-emerald-700">{selectedDetail.scores.qiraah}</p>
              </div>
              <div className="rounded-xl border border-slate-200 p-3">
                <p className="text-[11px] text-slate-500">Kalam</p>
                <p className="text-xl font-extrabold text-violet-700">{selectedDetail.scores.kalam}</p>
              </div>
              <div className="rounded-xl border border-slate-200 p-3">
                <p className="text-[11px] text-slate-500">Kitabah</p>
                <p className="text-xl font-extrabold text-amber-700">{selectedDetail.scores.kitabah}</p>
              </div>
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-3">
                <p className="text-[11px] font-bold text-amber-900">Nilai Akhir</p>
                <p className="text-2xl font-black text-slate-900">{selectedDetail.scores.finalScore}</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <p className="font-bold text-slate-700">1. Istima&apos; & Qira&apos;ah (10 Soal Objektif)</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {[...selectedDetail.details.istima, ...selectedDetail.details.qiraah].map((item, i) => (
                  <div
                    key={item.questionId}
                    className={`rounded-xl border p-3 ${
                      item.isCorrect ? 'border-emerald-200 bg-emerald-50/40' : 'border-rose-200 bg-rose-50/40'
                    }`}
                  >
                    <div className="flex justify-between font-bold">
                      <span>{i < 5 ? `Istima' #${i + 1}` : `Qira'ah #${i - 4}`}</span>
                      <span>{item.isCorrect ? 'Benar' : 'Salah'}</span>
                    </div>
                    <p className="font-arabic-naskh text-base mt-1" dir="rtl">
                      Jawaban: {item.studentAnswer} (Kunci: {item.correctAnswer})
                    </p>
                  </div>
                ))}
              </div>

              <p className="font-bold text-slate-700 pt-2">2. Kalam (2 Tugas Berbicara)</p>
              {selectedDetail.details.kalam.map((k, idx) => (
                <div key={k.questionId} className="rounded-xl border border-violet-200 bg-violet-50/30 p-3 space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>Kalam #{idx + 1} ({k.method})</span>
                    <span>Skor: {k.score}/100</span>
                  </div>
                  <p className="font-arabic-naskh text-base bg-white rounded-lg p-2" dir="rtl">
                    {k.responseArabic}
                  </p>
                  <p className="text-slate-600">
                    Ketepatan: {k.answerAccuracy} · Kosakata: {k.vocabAccuracy} · Struktur: {k.sentenceStructure}{' '}
                    · Pelafalan: {k.pronunciation} · Lancar: {k.fluency}
                  </p>
                  <p className="text-slate-700">{k.feedbackIndonesian}</p>
                </div>
              ))}

              <p className="font-bold text-slate-700 pt-2">3. Kitabah (2 Tugas Menulis)</p>
              {selectedDetail.details.kitabah.map((k, idx) => (
                <div key={k.questionId} className="rounded-xl border border-amber-200 bg-amber-50/30 p-3 space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>Kitabah #{idx + 1}</span>
                    <span>Skor: {k.score}/100</span>
                  </div>
                  <p className="font-arabic-naskh text-base bg-white rounded-lg p-2" dir="rtl">
                    {k.responseArabic}
                  </p>
                  <p className="text-slate-600">
                    Isi: {k.contentRelevance} · Kosakata: {k.vocabAccuracy} · Struktur: {k.sentenceStructure} · Nahwu:{' '}
                    {k.nahwuSharaf} · Rapi: {k.legibility}
                  </p>
                  <p className="text-slate-700">{k.feedbackIndonesian}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900">
                Dashboard Guru — E-LKPD Bahasa Arab VII MTs
              </h1>
              <p className="text-xs text-slate-500">
                Rekap Evaluasi 4 Maharah, Analisis Grafik, Level Siswa & Google Spreadsheet
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {dashboard?.spreadsheetStatus && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  dashboard.spreadsheetStatus.connected
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-rose-200 bg-rose-50 text-rose-800'
                }`}
              >
                {dashboard.spreadsheetStatus.connected ? (
                  <CloudCheck className="h-3.5 w-3.5" />
                ) : (
                  <CloudOff className="h-3.5 w-3.5" />
                )}
                <span>
                  Spreadsheet:{' '}
                  {dashboard.spreadsheetStatus.connected ? 'Connected' : 'Failed / Belum Aktif'}
                </span>
              </span>
            )}

            <button
              type="button"
              onClick={() => void handleSyncPending()}
              disabled={syncing || loadingDash}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-800 hover:bg-sky-100 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing || loadingDash ? 'animate-spin' : ''}`} />
              <span>Refresh & Sinkronkan</span>
            </button>

            <button
              type="button"
              onClick={onBackToStudentApp}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Halaman Siswa
            </button>

            <button
              type="button"
              onClick={() => {
                setGuruToken(null);
                setDashboard(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        {/* Default Password Reminder */}
        {dashboard?.usingDefaultPassword && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
              <span>
                Anda masih menggunakan password awal guru (<code className="font-bold">123</code>). Disarankan mengganti password di tab Pengaturan Guru.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('pengaturan')}
              className="font-bold text-amber-950 underline"
            >
              Ubah Password Sekarang
            </button>
          </div>
        )}

        {/* Sync Banner Feedback */}
        {syncBannerMsg && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-900">
            <span>{syncBannerMsg}</span>
            <button type="button" onClick={() => setSyncBannerMsg(null)}>
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('rekap')}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition ${
              activeTab === 'rekap'
                ? 'bg-violet-600 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Table2 className="h-4 w-4" />
            <span>Rekap & Data Evaluasi</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('grafik')}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition ${
              activeTab === 'grafik'
                ? 'bg-violet-600 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            <span>Grafik Analisis</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('pengaturan')}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition ${
              activeTab === 'pengaturan'
                ? 'bg-violet-600 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Settings className="h-4 w-4" />
            <span>Pengaturan & Google Spreadsheet</span>
          </button>
        </div>

        {/* Summary KPI Cards */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Users className="h-4 w-4 text-sky-600" />
              <span>Siswa Terdaftar</span>
            </div>
            <p className="mt-1.5 text-2xl font-black text-slate-900 tabular-nums">
              {dashboard?.students.length || 0}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ClipboardCheck className="h-4 w-4 text-emerald-600" />
              <span>Evaluasi Selesai</span>
            </div>
            <p className="mt-1.5 text-2xl font-black text-emerald-700 tabular-nums">
              {analytics.count}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <span>Belum Selesai</span>
            </div>
            <p className="mt-1.5 text-2xl font-black text-amber-700 tabular-nums">
              {dashboard?.drafts.length || 0}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Award className="h-4 w-4 text-violet-600" />
              <span>Rata-rata Akhir</span>
            </div>
            <p className="mt-1.5 text-2xl font-black text-slate-900 tabular-nums">
              {analytics.avgFinal}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Tuntas (&ge;75)</span>
            </div>
            <p className="mt-1.5 text-2xl font-black text-slate-900 tabular-nums">
              {analytics.tuntasPct}%
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <FileSpreadsheet className="h-4 w-4 text-sky-600" />
              <span>Sync Spreadsheet</span>
            </div>
            <p className="mt-1.5 text-2xl font-black text-slate-900 tabular-nums">
              {analytics.syncedCount}/{analytics.count}
            </p>
          </div>
        </section>

        {/* TAB 1: REKAP TABLE & FILTERS */}
        {activeTab === 'rekap' && (
          <div className="space-y-6">
            {/* Primary 5-Column Accumulated Summary matching Google Spreadsheet */}
            <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Rekap Utama Google Spreadsheet (5 Kolom)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Nilai (Akumulasi Evaluasi) dihitung rata-rata 4 maharah (masing-masing 25%) dari seluruh 3 DARS per tingkat kemampuan (LOW / MIDDLE / HIGH) secara terpisah.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <Download className="h-4 w-4" />
                  <span>Unduh CSV 5 Kolom</span>
                </button>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200 text-xs">
                  <thead className="bg-slate-50 text-slate-700 font-bold">
                    <tr>
                      <th className="px-4 py-3 text-left">Nama</th>
                      <th className="px-4 py-3 text-left">Kelas</th>
                      <th className="px-4 py-3 text-right">Absen</th>
                      <th className="px-4 py-3 text-right">Nilai (Akumulasi Evaluasi)</th>
                      <th className="px-4 py-3 text-left">Keterangan</th>
                      <th className="px-4 py-3 text-left">Status &amp; Sync Spreadsheet</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {filteredAccumulated.map((s) => (
                      <tr key={`${s.studentId}-${s.level}`} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-bold text-slate-900">{s.studentName}</td>
                        <td className="px-4 py-3 text-slate-700">{s.studentClass}</td>
                        <td className="px-4 py-3 text-right font-semibold text-slate-700 tabular-nums">
                          {s.attendanceNumber}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {s.allCompleted && s.accumulatedFinalScore !== null ? (
                            <span className="inline-block rounded-lg bg-sky-50 px-2.5 py-1 font-black text-sky-900 tabular-nums">
                              {s.accumulatedFinalScore}
                            </span>
                          ) : (
                            <span className="text-slate-400 font-semibold">
                              Belum lengkap ({s.completedDarsCount}/3 DARS)
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`font-bold ${LEVEL_THEMES[s.level].textClass}`}>
                            {s.level}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {!s.allCompleted ? (
                            <span className="text-amber-800 font-medium">
                              Menunggu {3 - s.completedDarsCount} DARS lagi sebelum dicatat
                            </span>
                          ) : s.spreadsheetSync.state === 'saved' ? (
                            <span className="text-emerald-700 font-semibold">
                              Tersimpan di Google Spreadsheet
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                void handleSyncPending({
                                  studentId: s.studentId,
                                  level: s.level,
                                })
                              }
                              className="text-rose-700 font-semibold underline"
                            >
                              Gagal — Kirim Ulang ke Spreadsheet
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                    {filteredAccumulated.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                          Belum ada rekap akumulasi siswa yang sesuai filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Detailed per-DARS Table & Filters */}
            <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Rincian Evaluasi per DARS (Detail)</h2>
                <p className="text-xs text-slate-500">
                  Klik &quot;Detail&quot; untuk melihat rincian 14 jawaban dan skor 5 kriteria rubrik AI pada tiap DARS.
                </p>
              </div>

              {/* Filters */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
                <div className="lg:col-span-2 relative">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama atau no. absen..."
                    className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs focus:border-violet-400 focus:outline-none"
                  />
                </div>

                <select
                  value={filterKelas}
                  onChange={(e) => setFilterKelas(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white"
                >
                  <option value="ALL">Semua Kelas</option>
                  {CLASSROOMS.map((k) => (
                    <option key={k} value={k}>
                      Kelas {k}
                    </option>
                  ))}
                </select>

                <select
                  value={filterDars}
                  onChange={(e) => setFilterDars(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white"
                >
                  <option value="ALL">Semua DARS</option>
                  <option value="dars1">DARS 1 (Ta&apos;aruf)</option>
                  <option value="dars2">DARS 2 (Alat & Fasilitas)</option>
                  <option value="dars3">DARS 3 (Yaumiyyatuna)</option>
                </select>

                <select
                  value={filterLevel}
                  onChange={(e) => setFilterLevel(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white"
                >
                  <option value="ALL">Semua Level</option>
                  <option value="LOW">LOW</option>
                  <option value="MIDDLE">MIDDLE</option>
                  <option value="HIGH">HIGH</option>
                </select>

                <div className="flex flex-wrap gap-2 lg:col-span-6">
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value as 'ALL' | 'COMPLETED' | 'IN_PROGRESS')}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white"
                  >
                    <option value="ALL">Semua Status Pengerjaan</option>
                    <option value="COMPLETED">Selesai</option>
                    <option value="IN_PROGRESS">Belum Selesai (Draf)</option>
                  </select>
                  <select
                    value={filterSync}
                    onChange={(e) => setFilterSync(e.target.value as 'ALL' | 'SAVED' | 'FAILED')}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white"
                  >
                    <option value="ALL">Semua Status Spreadsheet</option>
                    <option value="SAVED">Tersimpan di Google Spreadsheet</option>
                    <option value="FAILED">Belum Tersinkron / Gagal</option>
                  </select>
                  <select
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value as 'newest' | 'highest' | 'lowest')}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white"
                  >
                    <option value="newest">Urutkan: Terbaru</option>
                    <option value="highest">Nilai Tertinggi</option>
                    <option value="lowest">Nilai Terendah</option>
                  </select>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200 text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-bold">
                    <tr>
                      <th className="px-3.5 py-3 text-left">Siswa</th>
                      <th className="px-3 py-3 text-left">DARS & Level</th>
                      <th className="px-3 py-3 text-center">Istima&apos;</th>
                      <th className="px-3 py-3 text-center">Qira&apos;ah</th>
                      <th className="px-3 py-3 text-center">Kalam</th>
                      <th className="px-3 py-3 text-center">Kitabah</th>
                      <th className="px-3 py-3 text-center">Nilai DARS</th>
                      <th className="px-3 py-3 text-left">Status & Sync</th>
                      <th className="px-3 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {filteredCompleted.map((ev) => (
                      <tr key={ev.submissionId} className="hover:bg-slate-50/70">
                        <td className="px-3.5 py-3">
                          <p className="font-bold text-slate-900">{ev.studentName}</p>
                          <p className="text-[11px] text-slate-500">
                            {ev.studentClass} · Absen {ev.attendanceNumber}
                          </p>
                        </td>
                        <td className="px-3 py-3">
                          <p className="font-semibold text-slate-800">{ev.darsLabel}</p>
                          <span className={`text-[11px] font-bold ${LEVEL_THEMES[ev.level].textClass}`}>
                            Level {ev.level}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-center font-bold tabular-nums">{ev.scores.istima}</td>
                        <td className="px-3 py-3 text-center font-bold tabular-nums">{ev.scores.qiraah}</td>
                        <td className="px-3 py-3 text-center font-bold tabular-nums">{ev.scores.kalam}</td>
                        <td className="px-3 py-3 text-center font-bold tabular-nums">{ev.scores.kitabah}</td>
                        <td className="px-3 py-3 text-center">
                          <span className="inline-block rounded-lg bg-sky-50 px-2.5 py-1 font-black text-sky-900 tabular-nums">
                            {ev.scores.finalScore}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <span className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                            SELESAI
                          </span>
                          <div className="mt-1 flex items-center gap-1 text-[11px]">
                            {ev.spreadsheetSync.state === 'saved' ? (
                              <span className="text-emerald-700 font-semibold">Saved successfully</span>
                            ) : ev.spreadsheetSync.state === 'pending_complete' ? (
                              <span className="text-amber-700 font-medium">Menunggu 3 DARS selesai</span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => void handleSyncPending({ submissionId: ev.submissionId })}
                                className="text-rose-700 font-semibold underline"
                              >
                                Failed — Kirim Ulang
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedDetail(ev)}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            Detail
                          </button>
                        </td>
                      </tr>
                    ))}

                    {filteredDrafts.map((dr) => (
                      <tr key={`${dr.studentId}-${dr.level}-${dr.darsId}`} className="bg-amber-50/20">
                        <td className="px-3.5 py-3">
                          <p className="font-bold text-slate-900">{dr.studentName}</p>
                          <p className="text-[11px] text-slate-500">
                            {dr.studentClass} · Absen {dr.attendanceNumber}
                          </p>
                        </td>
                        <td className="px-3 py-3">
                          <p className="font-semibold text-slate-800">{dr.darsLabel}</p>
                          <span className={`text-[11px] font-bold ${LEVEL_THEMES[dr.level].textClass}`}>
                            Level {dr.level}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-center text-slate-400">-</td>
                        <td className="px-3 py-3 text-center text-slate-400">-</td>
                        <td className="px-3 py-3 text-center text-slate-400">-</td>
                        <td className="px-3 py-3 text-center text-slate-400">-</td>
                        <td className="px-3 py-3 text-center text-slate-400">-</td>
                        <td className="px-3 py-3">
                          <span className="inline-block rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                            BELUM SELESAI
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right text-slate-400">Draf</td>
                      </tr>
                    ))}

                    {filteredCompleted.length === 0 && filteredDrafts.length === 0 && (
                      <tr>
                        <td colSpan={9} className="px-4 py-8 text-center text-slate-500">
                          Belum ada data evaluasi siswa yang sesuai filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: REAL-DATA CHARTS */}
        {activeTab === 'grafik' && (
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Chart 1: Average per Maharah */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-900">Rata-rata Nilai per Maharah</h3>
              <svg viewBox="0 0 460 200" className="w-full h-52">
                {[0, 25, 50, 75, 100].map((t) => {
                  const y = 160 - (t / 100) * 130;
                  return (
                    <g key={t}>
                      <line x1="35" y1={y} x2="440" y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
                      <text x="5" y={y + 4} fontSize="10" fill="#64748B">
                        {t}
                      </text>
                    </g>
                  );
                })}
                {analytics.byMaharah.map((m, idx) => {
                  const x = 55 + idx * 78;
                  const h = (m.value / 100) * 130;
                  const y = 160 - h;
                  return (
                    <g key={m.label}>
                      <rect x={x} y={y} width="46" height={Math.max(h, 4)} rx="8" fill={m.color} />
                      <text x={x + 23} y={Math.max(y - 6, 15)} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
                        {m.value}
                      </text>
                      <text x={x + 23} y="180" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
                        {m.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Chart 2: LOW vs MIDDLE vs HIGH */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-900">Perbandingan Rata-rata Level (LOW / MIDDLE / HIGH)</h3>
              <svg viewBox="0 0 420 200" className="w-full h-52">
                {[0, 25, 50, 75, 100].map((t) => {
                  const y = 160 - (t / 100) * 130;
                  return (
                    <g key={t}>
                      <line x1="35" y1={y} x2="400" y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
                      <text x="5" y={y + 4} fontSize="10" fill="#64748B">
                        {t}
                      </text>
                    </g>
                  );
                })}
                {analytics.byLevel.map((lv, idx) => {
                  const x = 75 + idx * 110;
                  const h = (lv.avg / 100) * 130;
                  const y = 160 - h;
                  return (
                    <g key={lv.level}>
                      <rect x={x} y={y} width="58" height={Math.max(h, 4)} rx="8" fill={lv.color} />
                      <text x={x + 29} y={Math.max(y - 6, 15)} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
                        {lv.avg} ({lv.count})
                      </text>
                      <text x={x + 29} y="180" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
                        {lv.level}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Chart 3: DARS 1 vs DARS 2 vs DARS 3 */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-900">Perbandingan Nilai per DARS</h3>
              <svg viewBox="0 0 420 200" className="w-full h-52">
                {[0, 25, 50, 75, 100].map((t) => {
                  const y = 160 - (t / 100) * 130;
                  return (
                    <g key={t}>
                      <line x1="35" y1={y} x2="400" y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
                      <text x="5" y={y + 4} fontSize="10" fill="#64748B">
                        {t}
                      </text>
                    </g>
                  );
                })}
                {analytics.byDars.map((d, idx) => {
                  const x = 75 + idx * 110;
                  const h = (d.avg / 100) * 130;
                  const y = 160 - h;
                  return (
                    <g key={d.label}>
                      <rect x={x} y={y} width="58" height={Math.max(h, 4)} rx="8" fill="#0EA5E9" />
                      <text x={x + 29} y={Math.max(y - 6, 15)} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
                        {d.avg} ({d.count})
                      </text>
                      <text x={x + 29} y="180" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
                        {d.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Chart 4: Score Distribution */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-900">Distribusi Rentang Nilai Siswa</h3>
              <div className="space-y-3 pt-2">
                {analytics.distribution.map((bucket) => {
                  const pct = analytics.count ? Math.round((bucket.count / analytics.count) * 100) : 0;
                  return (
                    <div key={bucket.label} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-slate-700">
                        <span>Rentang {bucket.label}</span>
                        <span className="tabular-nums">
                          {bucket.count} siswa ({pct}%)
                        </span>
                      </div>
                      <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${pct}%`, backgroundColor: bucket.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* TAB 3: TEACHER SETTINGS + APPS SCRIPT DIAGNOSTIC */}
        {activeTab === 'pengaturan' && (
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Student Level Assignment */}
            <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 space-y-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Referensi Level Siswa</h2>
                <p className="text-xs text-slate-500">
                  Siswa bebas memilih dan mengganti tingkat kemampuan (LOW, MIDDLE, HIGH) di halaman siswa. Pengaturan di bawah menentukan level awal saat siswa baru pertama kali masuk.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-slate-800">Level Awal Siswa Baru</p>
                  <p className="text-[11px] text-slate-500">Siswa tetap dapat beralih antar level kapan saja.</p>
                </div>
                <div className="flex gap-2">
                  {(['LOW', 'MIDDLE', 'HIGH'] as LevelId[]).map((lv) => {
                    const active = dashboard?.teacherConfig.defaultLevel === lv;
                    return (
                      <button
                        key={lv}
                        type="button"
                        disabled={savingLevelId === 'default'}
                        onClick={() => void handleAssignLevel({ defaultLevel: lv })}
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                          active
                            ? LEVEL_THEMES[lv].buttonClass
                            : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {lv}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
                {(dashboard?.students || []).length === 0 ? (
                  <p className="text-xs text-slate-500 py-4">Belum ada siswa yang masuk ke sistem.</p>
                ) : (
                  (dashboard?.students || []).map((st) => (
                    <div key={st.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                      <div>
                        <p className="font-bold text-slate-900">{st.nama}</p>
                        <p className="text-slate-500">
                          {st.kelas} · Absen {st.absen}
                        </p>
                      </div>
                      <div className="flex gap-1.5">
                        {(['LOW', 'MIDDLE', 'HIGH'] as LevelId[]).map((lv) => {
                          const active = st.assignedLevel === lv;
                          return (
                            <button
                              key={lv}
                              type="button"
                              disabled={savingLevelId === st.id}
                              onClick={() =>
                                void handleAssignLevel({ studentId: st.id, studentLevel: lv })
                              }
                              className={`rounded-lg px-2.5 py-1 font-bold transition ${
                                active
                                  ? LEVEL_THEMES[lv].buttonClass
                                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                              }`}
                            >
                              {lv}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Change Password + Google Apps Script Helper */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Ubah Password Dashboard Guru</h2>
                  <p className="text-xs text-slate-500">Username tetap: <code className="font-bold">guru</code></p>
                </div>

                <form onSubmit={(e) => void handleChangePassword(e)} className="space-y-3 text-xs">
                  <input
                    type="password"
                    value={currentPw}
                    onChange={(e) => setCurrentPw(e.target.value)}
                    required
                    placeholder="Password saat ini"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 focus:border-violet-400 focus:outline-none"
                  />
                  <input
                    type="password"
                    value={newPw}
                    onChange={(e) => setNewPw(e.target.value)}
                    required
                    placeholder="Password baru (min. 4 karakter)"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 focus:border-violet-400 focus:outline-none"
                  />
                  <input
                    type="password"
                    value={confirmPw}
                    onChange={(e) => setConfirmPw(e.target.value)}
                    required
                    placeholder="Ulangi password baru"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 focus:border-violet-400 focus:outline-none"
                  />

                  {pwFeedback && (
                    <p className={pwFeedback.ok ? 'text-emerald-700 font-semibold' : 'text-rose-700 font-semibold'}>
                      {pwFeedback.text}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={changingPw}
                    className="w-full rounded-xl bg-violet-600 py-2.5 font-bold text-white hover:bg-violet-700 disabled:opacity-60"
                  >
                    {changingPw ? 'Menyimpan...' : 'Simpan Password Baru'}
                  </button>
                </form>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-slate-900">Diagnostik Google Spreadsheet</h2>
                  <span
                    className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                      dashboard?.spreadsheetStatus.connected
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    HTTP {dashboard?.spreadsheetStatus.httpStatus || '-'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {dashboard?.spreadsheetStatus.message}
                </p>
                {Array.isArray(dashboard?.spreadsheetStatus.spreadsheetRows) && (
                  <p className="text-[11px] font-semibold text-emerald-700">
                    Baris tercatat langsung di Google Spreadsheet: {dashboard.spreadsheetStatus.spreadsheetRows.length} baris
                  </p>
                )}
                <p className="text-[11px] font-mono bg-slate-50 border border-slate-200 rounded-xl p-2 break-all text-slate-600">
                  {dashboard?.spreadsheetStatus.endpoint}
                </p>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-bold text-slate-800">Kode Google Apps Script (Code.gs)</span>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard.writeText(APPS_SCRIPT_CODE);
                      setCopiedScript(true);
                      setTimeout(() => setCopiedScript(false), 2500);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {copiedScript ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedScript ? 'Tersalin!' : 'Salin Kode'}</span>
                  </button>
                </div>
                <pre className="max-h-44 overflow-auto rounded-xl bg-slate-900 p-3 text-[10px] text-slate-100 leading-relaxed">
                  {APPS_SCRIPT_CODE}
                </pre>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
