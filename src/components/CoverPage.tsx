import React from 'react';
import { ArrowRight, BookOpen, Compass, Sparkles, Star } from 'lucide-react';
import { CoverStudentsIllustration } from './Illustrations';

interface CoverPageProps {
  onStart: () => void;
  isLoggedIn: boolean;
}

export const CoverPage: React.FC<CoverPageProps> = ({ onStart, isLoggedIn }) => {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#EFF8FF] via-[#FFFDF8] to-[#F5F3FF]">
      {/* Decorative gentle top ribbon */}
      <div className="relative overflow-hidden flex-1 flex flex-col justify-center">
        {/* Subtle floating pastel clouds & stars background */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-10 left-8 h-40 w-40 rounded-full bg-sky-200/35 blur-2xl" />
          <div className="absolute top-24 right-12 h-48 w-48 rounded-full bg-emerald-200/30 blur-2xl" />
          <div className="absolute bottom-16 left-1/3 h-44 w-44 rounded-full bg-amber-200/30 blur-2xl" />
        </div>

        <main className="relative mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left / Title Column */}
            <div className="lg:col-span-6 text-center lg:text-right order-2 lg:order-1">
              {/* Small decorative motif line (unboxed, zero-pill) */}
              <div className="mb-4 flex items-center justify-center lg:justify-end gap-2 text-xs font-semibold tracking-wide text-sky-700">
                <Star className="h-4 w-4 fill-amber-400 text-amber-500 animate-twinkle" />
                <span>E-LKPD Interaktif Bahasa Arab Kelas VII MTs</span>
                <BookOpen className="h-4 w-4 text-emerald-600" />
              </div>

              {/* Exact 4-line Arabic Cover Title with 4 harmonious fonts & sizes */}
              <div className="space-y-3 sm:space-y-4" dir="rtl">
                <h1 className="font-arabic-cairo text-5xl sm:text-6xl lg:text-[4.25rem] font-black tracking-tight text-sky-900 leading-[1.35] drop-shadow-xs">
                  هَيَّا نَتَعَلَّمُ!
                </h1>

                <p className="font-arabic-amiri text-2xl sm:text-3xl font-bold text-violet-800 leading-relaxed">
                  الْكِتَابُ الإِضَافِيُّ الإِلِكْتُرُونِيُّ
                </p>

                <p className="font-arabic-tajawal text-xl sm:text-2xl font-bold text-emerald-700 leading-relaxed">
                  لِتَعْلِيمِ اللُّغَةِ الْعَرَبِيَّةِ
                </p>

                <p className="font-arabic-naskh text-lg sm:text-xl font-semibold text-amber-800 leading-relaxed">
                  لِلصَّفِّ السَّابِعِ بِالْمَدْرَسَةِ الْمُتَوَسِّطَةِ
                </p>
              </div>

              <p className="mt-5 text-sm sm:text-base leading-relaxed text-slate-600 max-w-xl mx-auto lg:ml-auto lg:mr-0">
                Belajar Bahasa Arab lebih seru dengan pendekatan berdiferensiasi (Low, Middle, High),
                materi 4 maharah lengkap, audio pelafalan jernih, keyboard Arab virtual, dan latihan berbicara bersama AI.
              </p>

              {/* Main CTA Button */}
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-end gap-4">
                <button
                  type="button"
                  onClick={onStart}
                  className="group inline-flex items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-sky-600 via-sky-600 to-emerald-600 px-8 py-4 text-white shadow-lg shadow-sky-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-600/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 active:translate-y-0 whitespace-nowrap"
                >
                  <span className="font-arabic-cairo text-xl font-bold" dir="rtl">
                    مُبَاشَرَةُ التَّعَلُّمِ
                  </span>
                  <span className="h-5 w-px bg-white/40" aria-hidden="true" />
                  <span className="text-sm font-bold tracking-wide uppercase">
                    {isLoggedIn ? 'Lanjut ke Dashboard' : 'Mulai Belajar'}
                  </span>
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </button>
              </div>

              {/* Quiet highlight strip */}
              <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-end gap-x-5 gap-y-2 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  <span>3 DARS Lengkap</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Compass className="h-3.5 w-3.5 text-sky-600" />
                  <span>4 Maharah Interaktif</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>Audio & AI Kalam</span>
              </div>
            </div>

            {/* Right / Animated Cute Cartoon Illustration Column */}
            <div className="lg:col-span-6 order-1 lg:order-2">
              <CoverStudentsIllustration />
            </div>
          </div>
        </main>
      </div>

      {/* Bottom Call-to-Action Banner */}
      <div className="border-t border-sky-100/80 bg-gradient-to-r from-sky-50/90 via-amber-50/60 to-emerald-50/90 py-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center sm:justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Star className="h-5 w-5 fill-amber-400 text-amber-500 animate-twinkle shrink-0" />
            <p className="font-arabic-cairo text-2xl sm:text-3xl font-extrabold text-sky-900" dir="rtl">
              هَيَّا نَبْدَأُ التَّعَلُّمَ!
            </p>
          </div>
          <button
            type="button"
            onClick={onStart}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs transition hover:bg-sky-700 whitespace-nowrap"
          >
            <span>{isLoggedIn ? 'Lanjutkan Belajar' : 'Ayo Mulai Belajar Sekarang'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Elegant Author Footer */}
      <footer className="border-t border-sky-100/90 bg-white/80 backdrop-blur-xs">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
            <div>
              <p className="font-arabic-amiri text-lg font-bold text-sky-900" dir="rtl">
                الْكِتَابُ الإِضَافِيُّ الإِلِكْتُرُونِيُّ
              </p>
              <p className="text-xs text-slate-500">
                Media Pembelajaran Bahasa Arab Kelas VII Madrasah Tsanawiyah
              </p>
            </div>

            <div className="text-xs text-slate-600 sm:text-right">
              <p className="font-semibold text-slate-800 mb-0.5">Author:</p>
              <p className="leading-relaxed">
                Anisah Firdausi Nuzula <span className="mx-1.5 text-slate-300">·</span> Prof. Dr. Muflihah, S. Ag., MA{' '}
                <span className="mx-1.5 text-slate-300">·</span> Dr. H. Taufik, S. Ag., M. Pd. I.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
