import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface ConfirmLeaveModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmLeaveModal: React.FC<ConfirmLeaveModalProps> = ({ open, onCancel, onConfirm }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-3xl border border-amber-200 bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Jawaban Belum Disimpan</h3>
            <p className="text-xs text-slate-500">Konfirmasi perpindahan halaman</p>
          </div>
        </div>
        <p className="mb-6 text-sm leading-relaxed text-slate-600">
          Kamu masih memiliki jawaban latihan yang belum dikirim atau disimpan. Apakah kamu yakin ingin meninggalkan bagian ini?
        </p>
        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Tetap di Sini
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-700"
          >
            Ya, Pindah Halaman
          </button>
        </div>
      </div>
    </div>
  );
};
