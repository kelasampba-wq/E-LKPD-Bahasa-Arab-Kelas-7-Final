import React from 'react';
import { Delete, Keyboard, Space } from 'lucide-react';

interface VirtualArabicKeyboardProps {
  onInsert: (char: string) => void;
  onBackspace: () => void;
  onClear?: () => void;
}

const ARABIC_ROWS: string[][] = [
  ['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح', 'ج', 'د'],
  ['ش', 'س', 'ي', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'ك', 'ط', 'ذ'],
  ['ئ', 'ء', 'ؤ', 'ر', 'لا', 'ى', 'ة', 'و', 'ز', 'ظ', 'أ', 'إ'],
];

const HARAKAT_ROW: { char: string; label: string }[] = [
  { char: 'َ', label: 'Fathah' },
  { char: 'ِ', label: 'Kasrah' },
  { char: 'ُ', label: 'Dhammah' },
  { char: 'ْ', label: 'Sukun' },
  { char: 'ّ', label: 'Syaddah' },
  { char: 'ً', label: 'Fathatain' },
  { char: 'ٍ', label: 'Kasratain' },
  { char: 'ٌ', label: 'Dhammatain' },
  { char: 'ٰ', label: 'Alif Khanjariyah' },
  { char: 'آ', label: 'Alif Madd' },
  { char: '،', label: 'Koma' },
  { char: '؟', label: 'Tanya' },
  { char: '.', label: 'Titik' },
];

export const VirtualArabicKeyboard: React.FC<VirtualArabicKeyboardProps> = ({
  onInsert,
  onBackspace,
  onClear,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-[#FAF7F0] p-3 shadow-sm">
      <div className="mb-2 flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
          <Keyboard className="h-4 w-4 text-sky-600" />
          <span>Keyboard Arab Virtual (Huruf Hijaiyah & Harakat)</span>
        </div>
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            className="rounded-lg px-2.5 py-1 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
          >
            Hapus Semua
          </button>
        )}
      </div>

      {/* Harakat & punctuation row */}
      <div className="mb-2 flex flex-wrap justify-center gap-1.5" dir="rtl">
        {HARAKAT_ROW.map((item) => (
          <button
            key={item.label}
            type="button"
            title={item.label}
            onClick={() => onInsert(item.char)}
            className="min-w-[36px] rounded-lg border border-amber-200 bg-amber-50/90 px-2 py-1.5 font-arabic-naskh text-base font-bold text-amber-900 transition hover:bg-amber-100 active:scale-95"
          >
            {item.char.match(/[\u064B-\u0670]/) ? `ـ${item.char}` : item.char}
          </button>
        ))}
      </div>

      {/* Hijaiyah letter rows */}
      <div className="space-y-1.5" dir="rtl">
        {ARABIC_ROWS.map((row, idx) => (
          <div key={idx} className="flex flex-wrap justify-center gap-1.5">
            {row.map((char) => (
              <button
                key={char}
                type="button"
                onClick={() => onInsert(char)}
                className="flex h-10 min-w-[36px] sm:min-w-[40px] items-center justify-center rounded-xl border border-slate-200 bg-white px-2 font-arabic-tajawal text-lg font-bold text-slate-800 shadow-[0_1px_0_0_rgba(15,23,42,0.06)] transition hover:border-sky-300 hover:bg-sky-50 active:scale-95"
              >
                {char}
              </button>
            ))}
          </div>
        ))}
      </div>

      {/* Space & Backspace */}
      <div className="mt-2 flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => onInsert(' ')}
          className="flex h-10 flex-1 max-w-xs items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-98"
        >
          <Space className="h-4 w-4" />
          <span>Spasi (مَسَافَةٌ)</span>
        </button>
        <button
          type="button"
          onClick={onBackspace}
          className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 active:scale-95"
        >
          <Delete className="h-4 w-4" />
          <span>Hapus</span>
        </button>
      </div>
    </div>
  );
};
