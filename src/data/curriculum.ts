import type { ClassRoom, DarsDefinition, DarsId, LevelId, MaharahId } from '../types/elkpd';
import { dars1Data } from './dars1';
import { dars2Data } from './dars2';
import { dars3Data } from './dars3';

export const CLASSROOMS: ClassRoom[] = [
  'VII A',
  'VII B',
  'VII C',
  'VII D',
  'VII E',
  'VII F',
  'VII G',
  'VII H',
  'VII I',
];

export const DARS_LIST: DarsDefinition[] = [dars1Data, dars2Data, dars3Data];

export const DARS_MAP: Record<DarsId, DarsDefinition> = {
  dars1: dars1Data,
  dars2: dars2Data,
  dars3: dars3Data,
};

export interface LevelTheme {
  id: LevelId;
  nameIndonesian: string;
  nameArabic: string;
  descriptionIndonesian: string;
  accentHex: string;
  softBgClass: string;
  borderClass: string;
  textClass: string;
  buttonClass: string;
  progressBarClass: string;
  ringClass: string;
}

export const LEVEL_THEMES: Record<LevelId, LevelTheme> = {
  LOW: {
    id: 'LOW',
    nameIndonesian: 'Level Low',
    nameArabic: 'الْمُسْتَوَى الْمُنْخَفِضُ',
    descriptionIndonesian: 'Kosakata dasar, harakat lengkap, bimbingan visual & contoh bertahap',
    accentHex: '#10B981',
    softBgClass: 'bg-emerald-50/90',
    borderClass: 'border-emerald-200',
    textClass: 'text-emerald-800',
    buttonClass: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    progressBarClass: 'bg-emerald-500',
    ringClass: 'focus-visible:ring-emerald-400',
  },
  MIDDLE: {
    id: 'MIDDLE',
    nameIndonesian: 'Level Middle',
    nameArabic: 'الْمُسْتَوَى الْمُتَوَسِّطُ',
    descriptionIndonesian: 'Dialog & bacaan bervariasi, pemahaman audio cerita, dan susun kalimat',
    accentHex: '#2563EB',
    softBgClass: 'bg-sky-50/90',
    borderClass: 'border-sky-200',
    textClass: 'text-sky-800',
    buttonClass: 'bg-sky-600 hover:bg-sky-700 text-white',
    progressBarClass: 'bg-sky-500',
    ringClass: 'focus-visible:ring-sky-400',
  },
  HIGH: {
    id: 'HIGH',
    nameIndonesian: 'Level High',
    nameArabic: 'الْمُسْتَوَى الْمُرْتَفِعُ',
    descriptionIndonesian: 'Teks kompleks, analisis kesimpulan, AI komunikatif mandiri, dan paragraf utuh',
    accentHex: '#7C3AED',
    softBgClass: 'bg-violet-50/90',
    borderClass: 'border-violet-200',
    textClass: 'text-violet-800',
    buttonClass: 'bg-violet-600 hover:bg-violet-700 text-white',
    progressBarClass: 'bg-violet-600',
    ringClass: 'focus-visible:ring-violet-400',
  },
};

export const MAHARAH_META: Record<
  MaharahId,
  { id: MaharahId; arabic: string; indonesian: string; subtitle: string }
> = {
  istima: {
    id: 'istima',
    arabic: 'مَهَارَةُ الِاسْتِمَاعِ',
    indonesian: 'Maharah Istima’ (Menyimak)',
    subtitle: 'Mendengarkan pelafalan & memahami informasi lisan',
  },
  kalam: {
    id: 'kalam',
    arabic: 'مَهَارَةُ الْكَلَامِ',
    indonesian: 'Maharah Kalam (Berbicara)',
    subtitle: 'Hiwar dan percakapan dua arah adaptif bersama AI',
  },
  qiraah: {
    id: 'qiraah',
    arabic: 'مَهَارَةُ الْقِرَاءَةِ',
    indonesian: 'Maharah Qira’ah (Membaca)',
    subtitle: 'Membaca teks bahasa Arab dan latihan pemahaman',
  },
  kitabah: {
    id: 'kitabah',
    arabic: 'مَهَارَةُ الْكِتَابَةِ',
    indonesian: 'Maharah Kitabah (Menulis)',
    subtitle: 'Menyalin, menyusun kalimat, dan menulis dengan keyboard Arab',
  },
};
