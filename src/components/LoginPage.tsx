import React, { useState } from 'react';
import { ArrowLeft, BookOpenCheck, Loader2, Sparkles, UserCheck } from 'lucide-react';
import { CLASSROOMS } from '../data/curriculum';
import type { ClassRoom } from '../types/elkpd';

interface LoginPageProps {
  onBack: () => void;
  onLogin: (nama: string, kelas: ClassRoom, absen: string) => Promise<void>;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onBack, onLogin }) => {
  const [nama, setNama] = useState('');
  const [kelas, setKelas] = useState<ClassRoom | ''>('');
  const [absen, setAbsen] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!nama.trim()) {
      setError('Silakan masukkan nama lengkapmu terlebih dahulu.');
      return;
    }
    if (!kelas) {
      setError('Silakan pilih kelasmu (VII A – VII I).');
      return;
    }
    if (!absen.trim() || Number(absen) <= 0) {
      setError('Silakan masukkan nomor absen yang valid.');
      return;
    }

    setSubmitting(true);
    try {
      await onLogin(nama.trim(), kelas, absen.trim());
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal masuk ke sesi belajar.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#EFF8FF] via-[#FFFDF8] to-[#ECFDF5] flex flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-lg">
        <button
          type="button"
          onClick={onBack}
          className="mb-5 inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-white/80 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Beranda</span>
        </button>

        <div className="rounded-3xl border border-sky-100 bg-white p-6 sm:p-8 shadow-lg shadow-sky-900/5">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
              <UserCheck className="h-7 w-7" />
            </div>
            <p className="font-arabic-cairo text-2xl font-bold text-sky-800" dir="rtl">
              مَرْحَبًا بِكُمْ فِي الْفَصْلِ
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">Masuk Siswa Kelas VII MTs</h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Isi identitasmu untuk menyimpan progres dan hasil belajar secara otomatis tanpa perlu akun Google.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="nama" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Nama Lengkap Siswa
              </label>
              <input
                id="nama"
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Ahmad Fauzan"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-900 transition focus:border-sky-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-100"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="kelas" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Kelas
                </label>
                <select
                  id="kelas"
                  value={kelas}
                  onChange={(e) => setKelas(e.target.value as ClassRoom)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-900 transition focus:border-sky-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-100"
                >
                  <option value="">-- Pilih Kelas --</option>
                  {CLASSROOMS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="absen" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Nomor Absen
                </label>
                <input
                  id="absen"
                  type="number"
                  min={1}
                  max={60}
                  value={absen}
                  onChange={(e) => setAbsen(e.target.value)}
                  placeholder="Contoh: 12"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm tabular-nums text-slate-900 transition focus:border-sky-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-100"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-600 to-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-sky-600/20 transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Menyiapkan Ruang Belajar...</span>
                </>
              ) : (
                <>
                  <BookOpenCheck className="h-4 w-4" />
                  <span>Masuk ke Dashboard Belajar</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            <span>Identitas yang sama akan memuat kembali progres belajarmu.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
