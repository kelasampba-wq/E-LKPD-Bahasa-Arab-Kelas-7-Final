import React from 'react';
import { Compass, GraduationCap, LogOut, UserCircle2 } from 'lucide-react';
import { LEVEL_THEMES } from '../data/curriculum';
import type { LevelId, StudentProgressRecord } from '../types/elkpd';

interface ProfilePageProps {
  record: StudentProgressRecord;
  onSelectLevel: (level: LevelId) => void;
  onLogout: () => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ record, onSelectLevel, onLogout }) => {
  const { student } = record;
  const theme = LEVEL_THEMES[student.assignedLevel];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-sky-100 text-sky-700">
            <UserCircle2 className="h-9 w-9" />
          </div>
          <div>
            <p className="font-arabic-cairo text-lg font-bold text-sky-800" dir="rtl">
              مِلَفُّ الطَّالِبِ
            </p>
            <h1 className="text-2xl font-bold text-slate-900">{student.nama}</h1>
            <p className="text-sm text-slate-500">
              Kelas {student.kelas} · Nomor Absen {student.absen}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-slate-100 pt-5">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs font-semibold text-slate-500">Identitas Sesi Siswa</p>
            <p className="mt-1 text-sm font-bold text-slate-800">{student.nama}</p>
            <p className="text-xs text-slate-500 mt-0.5">
              {student.kelas} · No. Absen {student.absen}
            </p>
          </div>

          <div className={`rounded-2xl border p-4 ${theme.softBgClass} ${theme.borderClass}`}>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Compass className="h-3.5 w-3.5" />
              <span>Tingkat Kemampuan Pilihanmu</span>
            </div>
            <p className={`mt-1 text-base font-extrabold ${theme.textClass}`}>
              {theme.nameIndonesian} ({theme.nameArabic})
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {(['LOW', 'MIDDLE', 'HIGH'] as LevelId[]).map((lv) => {
                const active = student.assignedLevel === lv;
                return (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => onSelectLevel(lv)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                      active
                        ? LEVEL_THEMES[lv].buttonClass
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {lv}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
          >
            <LogOut className="h-4 w-4" />
            <span>Keluar Sesi Siswa</span>
          </button>
        </div>
      </div>

      <div className="rounded-3xl border border-sky-100 bg-sky-50/50 p-5 flex items-start gap-3 text-xs text-slate-600">
        <GraduationCap className="h-5 w-5 text-sky-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Data pembelajaranmu disimpan otomatis menggunakan identitas Nama, Kelas, dan Nomor Absen.
          Masuk kembali dengan data yang sama kapan saja untuk melanjutkan progres dan nilai evaluasimu.
        </p>
      </div>
    </div>
  );
};
