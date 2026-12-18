import React from 'react';
import {
  AlarmClock,
  Award,
  Backpack,
  BookOpen,
  Building2,
  Compass,
  Eraser,
  FlaskConical,
  Globe2,
  GraduationCap,
  HeartHandshake,
  Home,
  Laptop,
  Library,
  MapPin,
  Moon,
  PenLine,
  Ruler,
  Scale,
  School,
  Sparkles,
  Sun,
  UserCheck,
  Utensils,
} from 'lucide-react';

/**
 * Cute 2D animated cartoon illustration of two Indonesian Muslim MTs students
 * learning Arabic together: girl in neat pastel hijab & muslimah uniform,
 * boy in white baju koko & black peci, holding open Arabic books, with blinking eyes,
 * gently bobbing books, pencils, ruler, drifting clouds, twinkling stars, and hijaiyah letters.
 */
export const CoverStudentsIllustration: React.FC = () => {
  return (
    <div className="relative mx-auto w-full max-w-[540px] select-none">
      <svg
        viewBox="0 0 600 440"
        className="h-auto w-full drop-shadow-sm"
        role="img"
        aria-label="Ilustrasi kartun dua siswa Muslim MTs belajar bahasa Arab"
      >
        <defs>
          <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="65%" stopColor="#F0FDF4" />
            <stop offset="100%" stopColor="#FFF7ED" />
          </linearGradient>
          <linearGradient id="mintCloth" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6EE7B7" />
            <stop offset="100%" stopColor="#34D399" />
          </linearGradient>
          <linearGradient id="hijabGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#C4B5FD" />
            <stop offset="100%" stopColor="#A78BFA" />
          </linearGradient>
        </defs>

        {/* Rounded Sky Backdrop */}
        <rect x="20" y="18" width="560" height="404" rx="38" fill="url(#skyGrad)" stroke="#BAE6FD" strokeWidth="2.5" />

        {/* Drifting Clouds */}
        <g className="animate-cloud-drift">
          <path
            d="M72 95c0-13 11-24 24-24 4 0 8 1 11 3 5-12 17-20 31-20 19 0 34 15 34 34 0 2 0 5-1 7h6c10 0 18 8 18 18s-8 18-18 18H74c-11 0-20-9-20-20 0-9 7-16 18-16z"
            fill="#FFFFFF"
            opacity="0.92"
          />
        </g>
        <g className="animate-cloud-drift-reverse">
          <path
            d="M410 82c0-11 9-20 20-20 3 0 7 1 10 3 4-10 15-18 27-18 16 0 29 13 29 29 0 2 0 4-1 6h5c9 0 16 7 16 16s-7 16-16 16h-88c-10 0-18-8-18-18 0-8 7-14 16-14z"
            fill="#FFFFFF"
            opacity="0.9"
          />
        </g>

        {/* Twinkling Stars */}
        <g className="animate-twinkle" style={{ transformOrigin: '105px 175px' }}>
          <path d="M105 160l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" fill="#FBBF24" />
        </g>
        <g className="animate-twinkle" style={{ transformOrigin: '502px 168px', animationDelay: '1.1s' }}>
          <path d="M502 155l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#FBBF24" />
        </g>
        <g className="animate-twinkle" style={{ transformOrigin: '305px 68px', animationDelay: '0.6s' }}>
          <path d="M305 56l3.5 9 9 3.5-9 3.5-3.5 9-3.5-9-9-3.5 9-3.5z" fill="#F59E0B" />
        </g>

        {/* Floating Hijaiyah Letters */}
        <g className="animate-float-slow" style={{ animationDelay: '0.2s' }}>
          <circle cx="136" cy="128" r="21" fill="#FEF3C7" stroke="#FCD34D" strokeWidth="2" />
          <text x="136" y="136" textAnchor="middle" fill="#B45309" fontSize="22" fontWeight="bold" fontFamily="Amiri, serif">
            أ
          </text>
        </g>
        <g className="animate-float-slow" style={{ animationDelay: '1.3s' }}>
          <circle cx="462" cy="130" r="21" fill="#EDE9FE" stroke="#C4B5FD" strokeWidth="2" />
          <text x="462" y="137" textAnchor="middle" fill="#6D28D9" fontSize="22" fontWeight="bold" fontFamily="Amiri, serif">
            ب
          </text>
        </g>
        <g className="animate-float-slow" style={{ animationDelay: '0.8s' }}>
          <circle cx="300" cy="112" r="20" fill="#D1FAE5" stroke="#6EE7B7" strokeWidth="2" />
          <text x="300" y="119" textAnchor="middle" fill="#047857" fontSize="20" fontWeight="bold" fontFamily="Amiri, serif">
            ج
          </text>
        </g>

        {/* Study Desk / Meadow Ground */}
        <ellipse cx="300" cy="392" rx="235" ry="26" fill="#BBF7D0" opacity="0.65" />
        <rect x="78" y="346" width="444" height="44" rx="18" fill="#FDE68A" stroke="#F59E0B" strokeWidth="2" />
        <rect x="92" y="354" width="416" height="10" rx="5" fill="#FEF3C7" opacity="0.7" />

        {/* === LEFT CHARACTER: BOY IN BAJU KOKO & PECI === */}
        <g transform="translate(132, 136)">
          {/* Body / White Baju Koko */}
          <path
            d="M36 138c0-22 18-36 44-36s44 14 44 36v74H36v-74z"
            fill="#FFFFFF"
            stroke="#94A3B8"
            strokeWidth="2.5"
          />
          {/* Baju Koko Collar & Buttons */}
          <path d="M64 102h32v14H64z" fill="#BAE6FD" stroke="#7DD3FC" strokeWidth="1.5" />
          <line x1="80" y1="116" x2="80" y2="165" stroke="#7DD3FC" strokeWidth="2" />
          <circle cx="80" cy="126" r="2.3" fill="#0284C7" />
          <circle cx="80" cy="139" r="2.3" fill="#0284C7" />
          <circle cx="80" cy="152" r="2.3" fill="#0284C7" />

          {/* Ears */}
          <circle cx="40" cy="70" r="8" fill="#FDBA74" />
          <circle cx="120" cy="70" r="8" fill="#FDBA74" />

          {/* Head */}
          <circle cx="80" cy="68" r="40" fill="#FED7AA" stroke="#FB923C" strokeWidth="2" />
          {/* Hair fringe */}
          <path d="M44 52c8-16 64-16 72 0-12-6-60-6-72 0z" fill="#334155" />
          {/* Black Peci */}
          <path d="M44 45c2-18 14-27 36-27s34 9 36 27c-18 5-54 5-72 0z" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <path d="M52 27c14-4 42-4 56 0" stroke="#475569" strokeWidth="2" fill="none" />

          {/* Blinking Eyes */}
          <g className="animate-blink">
            <ellipse cx="64" cy="67" rx="4.5" ry="5.5" fill="#1E293B" />
            <circle cx="65.5" cy="65" r="1.6" fill="#FFFFFF" />
            <ellipse cx="96" cy="67" rx="4.5" ry="5.5" fill="#1E293B" />
            <circle cx="97.5" cy="65" r="1.6" fill="#FFFFFF" />
          </g>
          {/* Rosy Cheeks & Happy Smile */}
          <ellipse cx="53" cy="78" rx="6" ry="3.5" fill="#FDA4AF" opacity="0.65" />
          <ellipse cx="107" cy="78" rx="6" ry="3.5" fill="#FDA4AF" opacity="0.65" />
          <path d="M68 81c4 7 20 7 24 0" fill="none" stroke="#9A3412" strokeWidth="2.6" strokeLinecap="round" />

          {/* Hands holding Arabic Book */}
          <g className="animate-book-bob">
            <rect x="26" y="148" width="108" height="58" rx="8" fill="#38BDF8" stroke="#0284C7" strokeWidth="2.5" />
            <rect x="33" y="153" width="45" height="48" rx="4" fill="#FFFBEB" />
            <rect x="82" y="153" width="45" height="48" rx="4" fill="#FFFBEB" />
            <line x1="80" y1="150" x2="80" y2="204" stroke="#0284C7" strokeWidth="2.5" />
            <text x="55" y="182" textAnchor="middle" fill="#0369A1" fontSize="14" fontWeight="bold" fontFamily="Amiri, serif">
              عَرَبِيٌّ
            </text>
            <line x1="90" y1="168" x2="118" y2="168" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="90" y1="178" x2="118" y2="178" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="90" y1="188" x2="110" y2="188" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
            {/* Cute fingers */}
            <circle cx="30" cy="176" r="8" fill="#FED7AA" stroke="#FB923C" strokeWidth="1.5" />
            <circle cx="130" cy="176" r="8" fill="#FED7AA" stroke="#FB923C" strokeWidth="1.5" />
          </g>
        </g>

        {/* === RIGHT CHARACTER: GIRL IN HIJAB & MUSLIMAH UNIFORM === */}
        <g transform="translate(310, 134)">
          {/* Muslimah Tunic */}
          <path
            d="M34 140c0-22 18-36 46-36s46 14 46 36v74H34v-74z"
            fill="url(#mintCloth)"
            stroke="#10B981"
            strokeWidth="2.5"
          />

          {/* Hijab Outer Drape */}
          <path
            d="M30 78c0-34 22-56 50-56s50 22 50 56v42c0 16-22 24-50 24s-50-8-50-24V78z"
            fill="url(#hijabGrad)"
            stroke="#7C3AED"
            strokeWidth="2.2"
          />
          {/* Inner Hijab Headband */}
          <ellipse cx="80" cy="70" rx="35" ry="37" fill="#EDE9FE" />
          {/* Face */}
          <circle cx="80" cy="72" r="32" fill="#FED7AA" stroke="#FB923C" strokeWidth="1.8" />
          {/* Cute Hijab Bow Pin */}
          <circle cx="110" cy="108" r="5" fill="#FDE047" stroke="#EAB308" strokeWidth="1.5" />

          {/* Blinking Eyes with Cute Lashes */}
          <g className="animate-blink-delayed">
            <ellipse cx="67" cy="71" rx="4.3" ry="5.3" fill="#1E293B" />
            <circle cx="68.5" cy="69" r="1.5" fill="#FFFFFF" />
            <ellipse cx="93" cy="71" rx="4.3" ry="5.3" fill="#1E293B" />
            <circle cx="94.5" cy="69" r="1.5" fill="#FFFFFF" />
          </g>
          {/* Cheeks & Smile */}
          <ellipse cx="57" cy="80" rx="5.5" ry="3.2" fill="#FDA4AF" opacity="0.7" />
          <ellipse cx="103" cy="80" rx="5.5" ry="3.2" fill="#FDA4AF" opacity="0.7" />
          <path d="M70 84c4 6 16 6 20 0" fill="none" stroke="#9A3412" strokeWidth="2.5" strokeLinecap="round" />

          {/* Open Arabic Book in Hands */}
          <g className="animate-book-bob" style={{ animationDelay: '0.7s' }}>
            <rect x="26" y="150" width="108" height="58" rx="8" fill="#F472B6" stroke="#DB2777" strokeWidth="2.5" />
            <rect x="33" y="155" width="45" height="48" rx="4" fill="#FFFBEB" />
            <rect x="82" y="155" width="45" height="48" rx="4" fill="#FFFBEB" />
            <line x1="80" y1="152" x2="80" y2="206" stroke="#DB2777" strokeWidth="2.5" />
            <text x="104" y="184" textAnchor="middle" fill="#9D174D" fontSize="14" fontWeight="bold" fontFamily="Amiri, serif">
              اِقْرَأْ
            </text>
            <line x1="40" y1="170" x2="68" y2="170" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="40" y1="180" x2="68" y2="180" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="40" y1="190" x2="60" y2="190" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="30" cy="178" r="8" fill="#FED7AA" stroke="#FB923C" strokeWidth="1.5" />
            <circle cx="130" cy="178" r="8" fill="#FED7AA" stroke="#FB923C" strokeWidth="1.5" />
          </g>
        </g>

        {/* Stationery on Desk: Pencil, Ruler, Open Book */}
        <g transform="translate(88, 326)">
          <g className="animate-float-slow" style={{ animationDelay: '0.5s' }}>
            {/* Ruler */}
            <rect x="0" y="10" width="66" height="14" rx="4" fill="#FBBF24" stroke="#D97706" strokeWidth="1.8" transform="rotate(-12)" />
            <line x1="12" y1="10" x2="12" y2="16" stroke="#92400E" strokeWidth="1.5" transform="rotate(-12)" />
            <line x1="24" y1="10" x2="24" y2="18" stroke="#92400E" strokeWidth="1.5" transform="rotate(-12)" />
            <line x1="36" y1="10" x2="36" y2="16" stroke="#92400E" strokeWidth="1.5" transform="rotate(-12)" />
            <line x1="48" y1="10" x2="48" y2="18" stroke="#92400E" strokeWidth="1.5" transform="rotate(-12)" />
          </g>
        </g>

        {/* Cute Pencil on Right Side of Desk */}
        <g transform="translate(458, 320) rotate(14)">
          <g className="animate-pencil-float">
            <rect x="0" y="6" width="46" height="12" rx="2" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.6" />
            <polygon points="46,6 60,12 46,18" fill="#FDE68A" stroke="#D97706" strokeWidth="1.4" />
            <polygon points="55,10 60,12 55,14" fill="#1E293B" />
            <rect x="-8" y="6" width="9" height="12" rx="3" fill="#FDA4AF" stroke="#E11D48" strokeWidth="1.4" />
          </g>
        </g>
      </svg>
    </div>
  );
};

export const MufradatVisualIcon: React.FC<{ iconKey: string }> = ({ iconKey }) => {
  const iconMap: Record<string, { icon: React.ReactNode; bg: string; fg: string }> = {
    greeting: { icon: <HeartHandshake className="h-6 w-6" />, bg: 'bg-sky-100', fg: 'text-sky-700' },
    name: { icon: <UserCheck className="h-6 w-6" />, bg: 'bg-amber-100', fg: 'text-amber-700' },
    student_boy: { icon: <GraduationCap className="h-6 w-6" />, bg: 'bg-emerald-100', fg: 'text-emerald-700' },
    student_girl: { icon: <GraduationCap className="h-6 w-6" />, bg: 'bg-pink-100', fg: 'text-pink-700' },
    origin: { icon: <MapPin className="h-6 w-6" />, bg: 'bg-violet-100', fg: 'text-violet-700' },
    classroom: { icon: <School className="h-6 w-6" />, bg: 'bg-teal-100', fg: 'text-teal-700' },
    school: { icon: <Building2 className="h-6 w-6" />, bg: 'bg-sky-100', fg: 'text-sky-700' },
    address: { icon: <Home className="h-6 w-6" />, bg: 'bg-orange-100', fg: 'text-orange-700' },
    number: { icon: <Compass className="h-6 w-6" />, bg: 'bg-indigo-100', fg: 'text-indigo-700' },
    location: { icon: <MapPin className="h-6 w-6" />, bg: 'bg-emerald-100', fg: 'text-emerald-700' },
    graduation: { icon: <Award className="h-6 w-6" />, bg: 'bg-amber-100', fg: 'text-amber-700' },
    hobby: { icon: <Sparkles className="h-6 w-6" />, bg: 'bg-violet-100', fg: 'text-violet-700' },
    club: { icon: <Globe2 className="h-6 w-6" />, bg: 'bg-sky-100', fg: 'text-sky-700' },
    book: { icon: <BookOpen className="h-6 w-6" />, bg: 'bg-sky-100', fg: 'text-sky-700' },
    pen: { icon: <PenLine className="h-6 w-6" />, bg: 'bg-indigo-100', fg: 'text-indigo-700' },
    eraser: { icon: <Eraser className="h-6 w-6" />, bg: 'bg-rose-100', fg: 'text-rose-700' },
    bag: { icon: <Backpack className="h-6 w-6" />, bg: 'bg-emerald-100', fg: 'text-emerald-700' },
    ruler: { icon: <Ruler className="h-6 w-6" />, bg: 'bg-amber-100', fg: 'text-amber-700' },
    library: { icon: <Library className="h-6 w-6" />, bg: 'bg-violet-100', fg: 'text-violet-700' },
    lab: { icon: <FlaskConical className="h-6 w-6" />, bg: 'bg-cyan-100', fg: 'text-cyan-700' },
    computer: { icon: <Laptop className="h-6 w-6" />, bg: 'bg-blue-100', fg: 'text-blue-700' },
    office: { icon: <Building2 className="h-6 w-6" />, bg: 'bg-slate-100', fg: 'text-slate-700' },
    dictionary: { icon: <BookOpen className="h-6 w-6" />, bg: 'bg-teal-100', fg: 'text-teal-700' },
    organize: { icon: <Sparkles className="h-6 w-6" />, bg: 'bg-emerald-100', fg: 'text-emerald-700' },
    board: { icon: <School className="h-6 w-6" />, bg: 'bg-amber-100', fg: 'text-amber-700' },
    librarian: { icon: <UserCheck className="h-6 w-6" />, bg: 'bg-violet-100', fg: 'text-violet-700' },
    wake: { icon: <Sun className="h-6 w-6" />, bg: 'bg-amber-100', fg: 'text-amber-700' },
    bath: { icon: <Sparkles className="h-6 w-6" />, bg: 'bg-cyan-100', fg: 'text-cyan-700' },
    eat: { icon: <Utensils className="h-6 w-6" />, bg: 'bg-orange-100', fg: 'text-orange-700' },
    go_school: { icon: <Backpack className="h-6 w-6" />, bg: 'bg-emerald-100', fg: 'text-emerald-700' },
    study: { icon: <BookOpen className="h-6 w-6" />, bg: 'bg-sky-100', fg: 'text-sky-700' },
    sleep: { icon: <Moon className="h-6 w-6" />, bg: 'bg-indigo-100', fg: 'text-indigo-700' },
    clock: { icon: <AlarmClock className="h-6 w-6" />, bg: 'bg-rose-100', fg: 'text-rose-700' },
    lunch: { icon: <Utensils className="h-6 w-6" />, bg: 'bg-amber-100', fg: 'text-amber-700' },
    rest: { icon: <Home className="h-6 w-6" />, bg: 'bg-teal-100', fg: 'text-teal-700' },
    homework: { icon: <PenLine className="h-6 w-6" />, bg: 'bg-violet-100', fg: 'text-violet-700' },
    holiday: { icon: <Sun className="h-6 w-6" />, bg: 'bg-amber-100', fg: 'text-amber-700' },
    sport: { icon: <Award className="h-6 w-6" />, bg: 'bg-emerald-100', fg: 'text-emerald-700' },
    balance: { icon: <Scale className="h-6 w-6" />, bg: 'bg-sky-100', fg: 'text-sky-700' },
    discuss: { icon: <HeartHandshake className="h-6 w-6" />, bg: 'bg-violet-100', fg: 'text-violet-700' },
  };

  const entry = iconMap[iconKey] || {
    icon: <BookOpen className="h-6 w-6" />,
    bg: 'bg-sky-100',
    fg: 'text-sky-700',
  };

  return (
    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${entry.bg} ${entry.fg} shrink-0`}>
      {entry.icon}
    </div>
  );
};
