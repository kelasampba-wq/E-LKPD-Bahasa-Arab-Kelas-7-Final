import type { DarsId, DarsLevelEvaluationSpec, LevelId } from '../types/elkpd';

export const EVAL_SPECS: Record<DarsId, Record<LevelId, DarsLevelEvaluationSpec>> = {
  dars1: {
    LOW: {
      darsId: 'dars1',
      level: 'LOW',
      istima: [
        {
          id: 'ev-d1-l-i1',
          audioScriptArabic: 'السَّلَامُ عَلَيْكُمْ، اِسْمِي زَيْدٌ',
          optionsArabic: ['اِسْمِي زَيْدٌ', 'اِسْمِي حَسَنٌ', 'أَنَا مِنْ بَانْدُونْج', 'أَنَا طَالِبَةٌ'],
        },
        {
          id: 'ev-d1-l-i2',
          audioScriptArabic: 'أَنَا طَالِبَةٌ فِي الْفَصْلِ السَّابِعِ',
          optionsArabic: ['فِي الْفَصْلِ السَّابِعِ', 'فِي الْفَصْلِ الثَّامِنِ', 'فِي الْمَكْتَبَةِ', 'مِنْ جَاكَرْتَا'],
        },
        {
          id: 'ev-d1-l-i3',
          audioScriptArabic: 'أَنَا مِنْ مَدِينَةِ سُورَابَايَا',
          optionsArabic: ['مِنْ سُورَابَايَا', 'مِنْ سَمَارَانْج', 'مِنْ مَالَانْج', 'مِنْ يُوغْيَاكَرْتَا'],
        },
        {
          id: 'ev-d1-l-i4',
          audioScriptArabic: 'أَسْكُنُ فِي شَارِعِ مَلَاتِي',
          optionsArabic: ['شَارِعُ مَلَاتِي', 'شَارِعُ مَاوَر', 'الْمَدْرَسَةُ الْمُتَوَسِّطَةُ', 'صَبَاحُ الْخَيْرِ'],
        },
        {
          id: 'ev-d1-l-i5',
          audioScriptArabic: 'صَدِيقِي اسْمُهُ يُوسُفُ',
          optionsArabic: ['يُوسُفُ', 'إِبْرَاهِيمُ', 'عُمَرُ', 'طَارِقٌ'],
        },
      ],
      qiraah: {
        titleArabic: 'تَعَارُفُ أَحْمَدَ وَصَدِيقِهِ',
        paragraphsArabic: [
          'السَّلَامُ عَلَيْكُمْ. اِسْمِي أَحْمَدُ، وَأَنَا طَالِبٌ جَدِيدٌ فِي الْفَصْلِ السَّابِعِ مِنَ الْمَدْرَسَةِ الْمُتَوَسِّطَةِ.',
          'أَنَا مِنْ مَدِينَةِ بَانْدُونْج، وَأَسْكُنُ الْآنَ فِي شَارِعِ أَحْمَد يَانِي. لِي صَدِيقٌ جَدِيدٌ اسْمُهُ سَلْمَانُ، هُوَ مِنْ مَالَانْج.',
        ],
        questions: [
          {
            id: 'ev-d1-l-q1',
            questionArabic: 'مَا اسْمُ الطَّالِبِ الْجَدِيدِ؟',
            questionIndonesian: 'Siapa nama siswa baru dalam teks?',
            optionsArabic: ['أَحْمَدُ', 'سَلْمَانُ', 'يُوسُفُ', 'حَسَنٌ'],
          },
          {
            id: 'ev-d1-l-q2',
            questionArabic: 'فِي أَيِّ فَصْلٍ يَدْرُسُ أَحْمَدُ؟',
            questionIndonesian: 'Di kelas berapa Ahmad belajar?',
            optionsArabic: ['الْفَصْلُ السَّابِعُ', 'الْفَصْلُ الثَّامِنُ', 'الْفَصْلُ التَّاسِعُ', 'الْفَصْلُ السَّادِسُ'],
          },
          {
            id: 'ev-d1-l-q3',
            questionArabic: 'مِنْ أَيْنَ أَحْمَدُ؟',
            questionIndonesian: 'Dari mana asal Ahmad?',
            optionsArabic: ['مِنْ بَانْدُونْج', 'مِنْ مَالَانْج', 'مِنْ سُورَابَايَا', 'مِنْ جَاكَرْتَا'],
          },
          {
            id: 'ev-d1-l-q4',
            questionArabic: 'أَيْنَ يَسْكُنُ أَحْمَدُ الْآنَ؟',
            questionIndonesian: 'Di mana Ahmad tinggal sekarang?',
            optionsArabic: ['فِي شَارِعِ أَحْمَد يَانِي', 'فِي شَارِعِ مَلَاتِي', 'فِي شَارِعِ مَرْدِيكَا', 'فِي شَارِعِ سُودِيرْمَان'],
          },
          {
            id: 'ev-d1-l-q5',
            questionArabic: 'مِنْ أَيْنَ صَدِيقُهُ سَلْمَانُ؟',
            questionIndonesian: 'Dari mana asal temannya yang bernama Salman?',
            optionsArabic: ['مِنْ مَالَانْج', 'مِنْ بَانْدُونْج', 'مِنْ بُوغُور', 'مِنْ سُولُو'],
          },
        ],
      },
      kalam: [
        {
          id: 'ev-d1-l-k1',
          promptArabic: 'السَّلَامُ عَلَيْكُمْ! مَا اسْمُكَ وَفِي أَيِّ فَصْلٍ تَدْرُسُ؟',
          instructionIndonesian: 'Jawablah pertanyaan ini dalam bahasa Arab dengan menyebutkan salam balasan, namamu, dan kelasmu (kelas VII).',
          expectedContext: 'Perkenalan diri dasar DARS 1 Level LOW: salam, nama, dan kelas VII.',
        },
        {
          id: 'ev-d1-l-k2',
          promptArabic: 'مِنْ أَيْنَ أَنْتَ وَأَيْنَ تَسْكُنُ؟',
          instructionIndonesian: 'Ucapkan dalam bahasa Arab asal daerahmu dan tempat tinggalmu sekarang.',
          expectedContext: 'Menyebutkan asal kota (أَنَا مِنْ ...) dan tempat tinggal (أَسْكُنُ فِي ...).',
        },
      ],
      kitabah: [
        {
          id: 'ev-d1-l-w1',
          instructionIndonesian: 'Tulislah satu kalimat perkenalan diri sederhana dalam bahasa Arab yang menyebutkan namamu dan statusmu sebagai siswa/siswi kelas VII!',
          promptArabic: 'اُكْتُبْ جُمْلَةً تَعْرِيفِيَّةً عَنْ نَفْسِكَ.',
          expectedContext: 'Kalimat perkenalan sederhana menggunakan اِسْمِي / أَنَا طَالِبٌ أَوْ طَالِبَةٌ / الْفَصْلُ السَّابِعُ.',
        },
        {
          id: 'ev-d1-l-w2',
          instructionIndonesian: 'Tulislah satu kalimat bahasa Arab yang memperkenalkan nama temanmu dan asal kotanya!',
          promptArabic: 'عَرِّفْ صَدِيقَكَ وَمَدِينَتَهُ.',
          expectedContext: 'Memperkenalkan teman (هٰذَا صَدِيقِي / هٰذِهِ صَدِيقَتِي ...) dan asal daerah (مِنْ ...).',
        },
      ],
    },
    MIDDLE: {
      darsId: 'dars1',
      level: 'MIDDLE',
      istima: [
        {
          id: 'ev-d1-m-i1',
          audioScriptArabic: 'السَّلَامُ عَلَيْكُمْ، اِسْمِي إِبْرَاهِيمُ مَنْصُورٌ، وَأَدْرُسُ فِي الصَّفِّ السَّابِعِ ب.',
          optionsArabic: ['الصَّفُّ السَّابِعُ ب', 'الصَّفُّ السَّابِعُ أ', 'الصَّفُّ الثَّامِنُ ب', 'الصَّفُّ السَّابِعُ ج'],
        },
        {
          id: 'ev-d1-m-i2',
          audioScriptArabic: 'أَنَا مِنْ مَدِينَةِ يُوغْيَاكَرْتَا، وَلٰكِنَّ عُنْوَانَ بَيْتِي الْآنَ فِي شَارِعِ مَرْدِيكَا رَقْمُ ثَمَانِيَةٍ.',
          optionsArabic: ['رَقْمُ ثَمَانِيَةٍ', 'رَقْمُ عَشَرَةٍ', 'رَقْمُ خَمْسَةٍ', 'رَقْمُ سَبْعَةٍ'],
        },
        {
          id: 'ev-d1-m-i3',
          audioScriptArabic: 'بَيْتِي قَرِيبٌ جِدًّا مِنَ الْمَدْرَسَةِ الْمُتَوَسِّطَةِ، فَأَمْشِي إِلَيْهَا كُلَّ صَبَاحٍ.',
          optionsArabic: ['يَمْشِي عَلَى الْأَقْدَامِ', 'يَرْكَبُ السَّيَّارَةَ', 'يَرْكَبُ الْحَافِلَةَ', 'يَرْكَبُ الدَّرَّاجَةَ'],
        },
        {
          id: 'ev-d1-m-i4',
          audioScriptArabic: 'صَبَاحُ الْخَيْرِ يَا نَادِيَةُ، هَلْ أَنْتِ طَالِبَةٌ جَدِيدَةٌ؟ نَعَمْ، اِسْمِي نَادِيَةُ وَأَنَا مِنْ بُوغُور.',
          optionsArabic: ['نَادِيَةُ مِنْ بُوغُور', 'نَادِيَةُ مِنْ بَاتُو', 'لَيْلَى مِنْ بُوغُور', 'رَشِيدَةُ مِنْ مَالَانْج'],
        },
        {
          id: 'ev-d1-m-i5',
          audioScriptArabic: 'أُحِبُّ اللُّغَةَ الْعَرَبِيَّةَ لِأَنَّهَا لُغَةٌ جَمِيلَةٌ وَمُفِيدَةٌ.',
          optionsArabic: ['لُغَةٌ جَمِيلَةٌ وَمُفِيدَةٌ', 'لُغَةٌ صَعْبَةٌ جِدًّا', 'مَدْرَسَةٌ حُكُومِيَّةٌ', 'عُنْوَانٌ جَدِيدٌ'],
        },
      ],
      qiraah: {
        titleArabic: 'طَالِبٌ جَدِيدٌ فِي مَدْرَسَةِ نُورِ الْهُدَى',
        paragraphsArabic: [
          'اِسْمِي رَيْحَانُ، أَنَا طَالِبٌ فِي الصَّفِّ السَّابِعِ مِنَ الْمَدْرَسَةِ الْمُتَوَسِّطَةِ الْإِسْلَامِيَّةِ "نُورُ الْهُدَى". جِئْتُ مِنْ مَدِينَةِ سَمَارَانْج، وَأَسْكُنُ الْآنَ مَعَ عَمِّي فِي شَارِعِ الدُّكْتُور سُوتُومُو رَقْمُ سِتَّةٍ.',
          'بَيْتُ عَمِّي بَعِيدٌ عَنِ الْمَدْرَسَةِ، لِذٰلِكَ أَذْهَبُ إِلَى الْمَدْرَسَةِ بِالدَّرَّاجَةِ كُلَّ يَوْمٍ. فِي الْفَصْلِ، تَعَرَّفْتُ عَلَى صَدِيقٍ طَيِّبٍ اسْمُهُ فَرْحَانُ.',
        ],
        questions: [
          {
            id: 'ev-d1-m-q1',
            questionArabic: 'يَدْرُسُ رَيْحَانُ فِي الصَّفِّ الثَّامِنِ.',
            questionIndonesian: 'Tentukan Benar (صَحِيحٌ) atau Salah (خَطَأٌ) berdasarkan bacaan:',
            optionsArabic: ['صَحِيحٌ', 'خَطَأٌ'],
          },
          {
            id: 'ev-d1-m-q2',
            questionArabic: 'يَسْكُنُ رَيْحَانُ الْآنَ مَعَ عَمِّهِ فِي شَارِعِ الدُّكْتُور سُوتُومُو.',
            questionIndonesian: 'Tentukan Benar (صَحِيحٌ) atau Salah (خَطَأٌ) berdasarkan bacaan:',
            optionsArabic: ['صَحِيحٌ', 'خَطَأٌ'],
          },
          {
            id: 'ev-d1-m-q3',
            questionArabic: 'بَيْتُ عَمِّ رَيْحَانَ قَرِيبٌ جِدًّا مِنَ الْمَدْرَسَةِ.',
            questionIndonesian: 'Tentukan Benar (صَحِيحٌ) atau Salah (خَطَأٌ) berdasarkan bacaan:',
            optionsArabic: ['صَحِيحٌ', 'خَطَأٌ'],
          },
          {
            id: 'ev-d1-m-q4',
            questionArabic: 'يَذْهَبُ رَيْحَانُ إِلَى الْمَدْرَسَةِ بِالدَّرَّاجَةِ.',
            questionIndonesian: 'Tentukan Benar (صَحِيحٌ) atau Salah (خَطَأٌ) berdasarkan bacaan:',
            optionsArabic: ['صَحِيحٌ', 'خَطَأٌ'],
          },
          {
            id: 'ev-d1-m-q5',
            questionArabic: 'اِسْمُ صَدِيقِ رَيْحَانَ فِي الْفَصْلِ هُوَ فَرْحَانُ.',
            questionIndonesian: 'Tentukan Benar (صَحِيحٌ) atau Salah (خَطَأٌ) berdasarkan bacaan:',
            optionsArabic: ['صَحِيحٌ', 'خَطَأٌ'],
          },
        ],
      },
      kalam: [
        {
          id: 'ev-d1-m-k1',
          promptArabic: 'أَهْلًا وَسَهْلًا! عَرِّفْ نَفْسَكَ: مَا اسْمُكَ الْكَامِلُ، وَمَا عُنْوَانُ بَيْتِكَ، وَفِي أَيِّ صَفٍّ تَدْرُسُ؟',
          instructionIndonesian: 'Berbicaralah dalam bahasa Arab untuk memperkenalkan nama lengkap, alamat rumah, dan kelasmu.',
          expectedContext: 'Perkenalan lengkap Level MIDDLE: nama lengkap, alamat jalan/nomor, dan kelas VII MTs.',
        },
        {
          id: 'ev-d1-m-k2',
          promptArabic: 'هَلْ بَيْتُكَ قَرِيبٌ أَمْ بَعِيدٌ عَنِ الْمَدْرَسَةِ؟ وَكَيْفَ تَذْهَبُ إِلَيْهَا؟',
          instructionIndonesian: 'Jawablah pertanyaan tentang jarak rumah ke sekolah dan kendaraan/cara berangkat ke sekolah dalam bahasa Arab.',
          expectedContext: 'Menggunakan قَرِيبٌ مِنْ / بَعِيدٌ عَنْ dan cara berangkat sekolah (مَشْيًا / بِالدَّرَّاجَةِ / بِالسَّيَّارَةِ).',
        },
      ],
      kitabah: [
        {
          id: 'ev-d1-m-w1',
          instructionIndonesian: 'Tulislah 2–3 kalimat bahasa Arab yang menjelaskan identitas lengkapmu dan alamat tempat tinggalmu dengan benar!',
          promptArabic: 'اُكْتُبْ عَنْ هُوِيَّتِكَ وَعُنْوَانِ بَيْتِكَ.',
          expectedContext: 'Menulis identitas diri (nama, kelas VII, madrasah) dan alamat lengkap dengan kaidah tepat.',
        },
        {
          id: 'ev-d1-m-w2',
          instructionIndonesian: 'Tulislah 2 kalimat bahasa Arab yang memperkenalkan salah satu teman sekelasmu (nama, asal daerah, dan sifatnya)!',
          promptArabic: 'اُكْتُبْ جُمْلَتَيْنِ عَنْ صَدِيقِكَ فِي الْفَصْلِ.',
          expectedContext: 'Kalimat deskripsi teman menggunakan dhamir هُوَ / هِيَ dan kata sifat yang selaras.',
        },
      ],
    },
    HIGH: {
      darsId: 'dars1',
      level: 'HIGH',
      istima: [
        {
          id: 'ev-d1-h-i1',
          audioScriptArabic: 'تَخَرَّجَ حَمْزَةُ فِي الْمَدْرَسَةِ الِابْتِدَائِيَّةِ الْإِسْلَامِيَّةِ بِمَدِينَةِ مَاكَاسَّار، ثُمَّ انْتَقَلَ إِلَى مَدِينَةِ سُولُو.',
          optionsArabic: [
            'تَخَرَّجَ فِي مَاكَاسَّار ثُمَّ انْتَقَلَ إِلَى سُولُو',
            'تَخَرَّجَ فِي سُولُو ثُمَّ انْتَقَلَ إِلَى مَاكَاسَّار',
            'تَخَرَّجَ فِي بَالِيمْبَانْج ثُمَّ بَقِيَ فِيهَا',
            'لَمْ يَنْتَقِلْ مِنْ مَدِينَتِهِ',
          ],
        },
        {
          id: 'ev-d1-h-i2',
          audioScriptArabic: 'فِي نَادِي اللُّغَةِ الْعَرَبِيَّةِ، عَرَّفَتْ مَرْيَمُ نَفْسَهَا وَذَكَرَتْ أَنَّ هَوَايَتَهَا الْخَطُّ الْعَرَبِيُّ وَقِرَاءَةُ الْقِصَصِ.',
          optionsArabic: [
            'الْخَطُّ الْعَرَبِيُّ وَقِرَاءَةُ الْقِصَصِ',
            'كُرَةُ الْقَدَمِ وَالسِّبَاحَةُ',
            'الطَّبْخُ وَالْخِيَاطَةُ',
            'الرِّيَاضِيَّاتُ فَقَطْ',
          ],
        },
        {
          id: 'ev-d1-h-i3',
          audioScriptArabic: 'شَجَّعَ الْأُسْتَاذُ كَمَالٌ الطُّلَّابَ الْجُدُدَ عَلَى التَّحَدُّثِ بِالْعَرَبِيَّةِ يَوْمِيًّا لِتَقْوِيَةِ مَهَارَاتِهِمْ.',
          optionsArabic: [
            'لِتَقْوِيَةِ مَهَارَاتِهِمُ اللُّغَوِيَّةِ',
            'لِأَنَّ الِامْتِحَانَ غَدًا صَبَاحًا',
            'لِكَيْ يَحْصُلُوا عَلَى عُطْلَةٍ',
            'لِتَرْكِ النَّادِي اللُّغَوِيِّ',
          ],
        },
        {
          id: 'ev-d1-h-i4',
          audioScriptArabic: 'تَسْكُنُ حَلِيمَةُ مَعَ أُسْرَتِهَا قَرِيبًا مِنَ الْمَكْتَبَةِ الْمَرْكَزِيَّةِ، وَتَذْهَبُ مَعَ أُخْتِهَا إِلَى الْمَدْرَسَةِ.',
          optionsArabic: [
            'قَرِيبًا مِنَ الْمَكْتَبَةِ الْمَرْكَزِيَّةِ',
            'بَعِيدًا عَنِ الْمَدِينَةِ',
            'أَمَامَ السُّوقِ الْكَبِيرِ',
            'فِي قَرْيَةٍ أُخْرَى',
          ],
        },
        {
          id: 'ev-d1-h-i5',
          audioScriptArabic: 'أَتَمَنَّى أَنْ أُتْقِنَ اللُّغَةَ الْعَرَبِيَّةَ لِفَهْمِ الْقُرْآنِ الْكَرِيمِ وَالتَّوَاصُلِ مَعَ طُلَّابِ الْعَالَمِ الْإِسْلَامِيِّ.',
          optionsArabic: [
            'فَهْمُ الْقُرْآنِ وَالتَّوَاصُلُ مَعَ طُلَّابِ الْعَالَمِ',
            'السَّفَرُ إِلَى الْجِبَالِ فَقَطْ',
            'الْبَقَاءُ فِي الْبَيْتِ دُونَ دِرَاسَةٍ',
            'تَعَلُّمُ الرَّسْمِ فَقَطْ',
          ],
        },
      ],
      qiraah: {
        titleArabic: 'انْضِمَامُ خَالِدٍ إِلَى بِيئَةِ الْمَدْرَسَةِ الْجَدِيدَةِ',
        paragraphsArabic: [
          'انْتَقَلَ خَالِدٌ مِنْ مَدْرَسَتِهِ الِابْتِدَائِيَّةِ فِي مَدِينَةِ مَادِيُون إِلَى الْمَدْرَسَةِ الْمُتَوَسِّطَةِ الْإِسْلَامِيَّةِ فِي سُورَابَايَا. فِي الْأُسْبُوعِ الْأَوَّلِ، كَانَ خَالِدٌ خَجُولًا قَلِيلًا لِأَنَّهُ لَمْ يَعْرِفْ أَحَدًا فِي الصَّفِّ السَّابِعِ.',
          'بَادَرَ الْأُسْتَاذُ طَارِقٌ بِتَقْدِيمِ خَالِدٍ لِزُمَلَائِهِ، فَذَكَرَ خَالِدٌ أَصْلَهُ وَعُنْوَانَهُ وَشَغَفَهُ بِتَعَلُّمِ اللُّغَةِ الْعَرَبِيَّةِ وَالْخَطِّ الْعَرَبِيِّ. سُرْعَانَ مَا رَحَّبَ بِهِ زُمَلَاؤُهُ وَدَعَوْهُ إِلَى الِانْضِمَامِ لِنَادِي اللُّغَةِ الْعَرَبِيَّةِ، فَشَعَرَ خَالِدٌ بِالِارْتِيَاحِ وَالثِّقَةِ.',
        ],
        questions: [
          {
            id: 'ev-d1-h-q1',
            questionArabic: 'لِمَاذَا شَعَرَ خَالِدٌ بِالْخَجَلِ فِي الْأُسْبُوعِ الْأَوَّلِ؟',
            questionIndonesian: 'Mengapa Khalid merasa malu pada pekan pertama?',
            optionsArabic: [
              'لِأَنَّهُ لَمْ يَعْرِفْ أَحَدًا فِي الصَّفِّ السَّابِعِ بَعْدُ',
              'لِأَنَّهُ نَسِيَ كُتُبَهُ فِي الْمَدِينَةِ الْقَدِيمَةِ',
              'لِأَنَّ الْأُسْتَاذَ طَارِقًا لَمْ يَحْضُرْ',
              'لِأَنَّهُ لَا يُحِبُّ اللُّغَةَ الْعَرَبِيَّةَ',
            ],
          },
          {
            id: 'ev-d1-h-q2',
            questionArabic: 'مَا مَعْنَى كَلِمَةِ "بَادَرَ" فِي السِّيَاقِ التَّالِي: "بَادَرَ الْأُسْتَاذُ طَارِقٌ بِتَقْدِيمِ خَالِدٍ"؟',
            questionIndonesian: 'Apa makna kata "بَادَرَ" sesuai konteks kalimat tersebut?',
            optionsArabic: [
              'Mengambil inisiatif / segera memulai',
              'Menolak dengan sopan',
              'Menunda hingga bulan depan',
              'Menulis di papan pengumuman',
            ],
          },
          {
            id: 'ev-d1-h-q3',
            questionArabic: 'مَا الْفِكْرَةُ الرَّئِيسِيَّةُ لِلنَّصِّ؟',
            questionIndonesian: 'Apa gagasan utama teks di atas?',
            optionsArabic: [
              'تَكَيُّفُ خَالِدٍ مَعَ الْمَدْرَسَةِ الْجَدِيدَةِ بِمُسَاعَدَةِ الْأُسْتَاذِ وَالزُّمَلَاءِ',
              'تَارِيخُ إِنْشَاءِ مَدِينَةِ مَادِيُون وَسُورَابَايَا',
              'كَيْفِيَّةُ تَنْظِيمِ مَكْتَبَةِ الْمَدْرَسَةِ',
              'أَسْعَارُ الْأَدَوَاتِ الْمَدْرَسِيَّةِ',
            ],
          },
          {
            id: 'ev-d1-h-q4',
            questionArabic: 'مَاذَا دَعَا الزُّمَلَاءُ خَالِدًا أَنْ يَفْعَلَ؟',
            questionIndonesian: 'Apa yang diajak oleh teman-teman sekelas kepada Khalid?',
            optionsArabic: [
              'الِانْضِمَامُ إِلَى نَادِي اللُّغَةِ الْعَرَبِيَّةِ',
              'الْعَوْدَةُ إِلَى مَدِينَةِ مَادِيُون',
              'لَعِبُ كُرَةِ السَّلَّةِ بَعْدَ الظُّهْرِ',
              'تَغْيِيرُ فَصْلِهِ إِلَى الصَّفِّ الثَّامِنِ',
            ],
          },
          {
            id: 'ev-d1-h-q5',
            questionArabic: 'مَاذَا نَسْتَنْتِجُ مِنْ دَوْرِ الزُّمَلَاءِ فِي النَّصِّ؟',
            questionIndonesian: 'Apa kesimpulan mengenai sikap teman-teman sekelas terhadap siswa baru?',
            optionsArabic: [
              'التَّرْحِيبُ وَاللُّطْفُ يُسَاعِدَانِ الطَّالِبَ الْجَدِيدَ عَلَى الثِّقَةِ وَالِارْتِيَاحِ',
              'الطُّلَّابُ الْجُدُدُ يَجِبُ أَنْ يَبْقَوْا بِمُفْرَدِهِمْ',
              'الشَّغَفُ بِالْعَرَبِيَّةِ لَا يَحْتَاجُ إِلَى نَادٍ لُغَوِيٍّ',
              'الْخَجَلُ يَسْتَمِرُّ طُولَ الْعَامِ الدِّرَاسِيِّ',
            ],
          },
        ],
      },
      kalam: [
        {
          id: 'ev-d1-h-k1',
          promptArabic: 'عَرِّفْ نَفْسَكَ تَعْرِيفًا مُتَكَامِلًا فِي نَادِي اللُّغَةِ الْعَرَبِيَّةِ، مُشِيرًا إِلَى مَدْرَسَتِكَ السَّابِقَةِ وَأَسْرَتِكَ وَهَوَايَتِكَ.',
          instructionIndonesian: 'Berbicaralah dalam bahasa Arab secara runtut untuk memperkenalkan diri secara lengkap (identitas, sekolah asal, keluarga/tempat tinggal, dan hobi).',
          expectedContext: 'Perkenalan komprehensif Level HIGH dengan variasi struktur dan kosakata kaya.',
        },
        {
          id: 'ev-d1-h-k2',
          promptArabic: 'لِمَاذَا تَهْتَمُّ بِتَعَلُّمِ اللُّغَةِ الْعَرَبِيَّةِ، وَكَيْفَ تَتَعَاوَنُ مَعَ زُمَلَائِكَ الْجُدُدِ فِي الْفَصْلِ السَّابِعِ؟',
          instructionIndonesian: 'Jelaskan secara lisan dalam bahasa Arab motivasimu belajar bahasa Arab serta cara menjalin persahabatan di kelas VII.',
          expectedContext: 'Alasan belajar bahasa Arab (لِأَنَّ / لِـ + fi’il manshub) dan sikap kerja sama dengan teman.',
        },
      ],
      kitabah: [
        {
          id: 'ev-d1-h-w1',
          instructionIndonesian: 'Tulislah sebuah paragraf singkat (minimal 18 kata Arab) yang menceritakan profil lengkap dirimu serta transisi belajarmu dari MI/SD ke MTs kelas VII!',
          promptArabic: 'اُكْتُبْ فِقْرَةً عَنْ هُوِيَّتِكَ وَتَجْرِبَتِكَ فِي الْيَوْمِ الْأَوَّلِ بِالْمَدْرَسَةِ الْمُتَوَسِّطَةِ.',
          expectedContext: 'Paragraf utuh dengan mubtada-khabar, fi’il madhi/mudhari, dan huruf jar yang tepat.',
        },
        {
          id: 'ev-d1-h-w2',
          instructionIndonesian: 'Tulislah paragraf pendek (3 kalimat Arab) tentang teman akrabmu di madrasah dan tujuan kalian belajar bahasa Arab bersama!',
          promptArabic: 'اُكْتُبْ فِقْرَةً قَصِيرَةً عَنْ صَدِيقِكَ وَأَهْدَافِكُمَا فِي التَّعَلُّمِ.',
          expectedContext: 'Paragraf kohesif menggunakan dhamir muttashil/munfashil dan kaidah nahwu-sharaf tepat.',
        },
      ],
    },
  },
  dars2: {
    LOW: {
      darsId: 'dars2',
      level: 'LOW',
      istima: [
        {
          id: 'ev-d2-l-i1',
          audioScriptArabic: 'هٰذَا كِتَابٌ وَهٰذَا قَلَمٌ',
          optionsArabic: ['كِتَابٌ وَقَلَمٌ', 'حَقِيبَةٌ وَمِسْطَرَةٌ', 'مِمْحَاةٌ وَدَفْتَرٌ', 'مَكْتَبَةٌ وَفَصْلٌ'],
        },
        {
          id: 'ev-d2-l-i2',
          audioScriptArabic: 'الْمِسْطَرَةُ وَالْمِمْحَاةُ فِي الْمِقْلَمَةِ',
          optionsArabic: ['فِي الْمِقْلَمَةِ', 'عَلَى السَّبُّورَةِ', 'فِي الْمَسْجِدِ', 'أَمَامَ الْفَصْلِ'],
        },
        {
          id: 'ev-d2-l-i3',
          audioScriptArabic: 'عِنْدِي حَقِيبَةٌ جَدِيدَةٌ',
          optionsArabic: ['حَقِيبَةٌ جَدِيدَةٌ', 'سَبُّورَةٌ كَبِيرَةٌ', 'مَكْتَبَةٌ نَظِيفَةٌ', 'قَلَمُ الرَّصَاصِ'],
        },
        {
          id: 'ev-d2-l-i4',
          audioScriptArabic: 'نَقْرَأُ الْكُتُبَ فِي الْمَكْتَبَةِ',
          optionsArabic: ['فِي الْمَكْتَبَةِ', 'فِي الْمَلْعَبِ', 'فِي الْحَمَّامِ', 'فِي الْمَقْصَفِ'],
        },
        {
          id: 'ev-d2-l-i5',
          audioScriptArabic: 'هٰذَا قَلَمُ الرَّصَاصِ',
          optionsArabic: ['قَلَمُ الرَّصَاصِ', 'دَفْتَرُ الرَّسْمِ', 'مِمْحَاةٌ بَيْضَاءُ', 'مَكْتَبُ الْمُدَرِّسِ'],
        },
      ],
      qiraah: {
        titleArabic: 'فِي حَقِيبَتِي وَمَدْرَسَتِي',
        paragraphsArabic: [
          'هٰذِهِ حَقِيبَتِي. فِي الْحَقِيبَةِ كِتَابٌ وَدَفْتَرٌ وَمِقْلَمَةٌ. فِي الْمِقْلَمَةِ قَلَمٌ وَقَلَمُ الرَّصَاصِ وَمِمْحَاةٌ وَمِسْطَرَةٌ.',
          'مَدْرَسَتِي نَظِيفَةٌ. فِيهَا فَصْلٌ جَمِيلٌ وَمَكْتَبَةٌ كَبِيرَةٌ وَمَسْجِدٌ.',
        ],
        questions: [
          {
            id: 'ev-d2-l-q1',
            questionArabic: 'مَاذَا فِي الْحَقِيبَةِ؟',
            questionIndonesian: 'Apa yang ada di dalam tas menurut teks?',
            optionsArabic: ['كِتَابٌ وَدَفْتَرٌ وَمِقْلَمَةٌ', 'مَسْجِدٌ وَمَكْتَبَةٌ', 'سَبُّورَةٌ وَكُرْسِيٌّ', 'حَاسُوبٌ وَطَبَاشِيرُ'],
          },
          {
            id: 'ev-d2-l-q2',
            questionArabic: 'أَيْنَ الْقَلَمُ وَالْمِمْحَاةُ وَالْمِسْطَرَةُ؟',
            questionIndonesian: 'Di mana letak pena, penghapus, dan penggaris?',
            optionsArabic: ['فِي الْمِقْلَمَةِ', 'فِي الْمَكْتَبَةِ', 'عَلَى الْجِدَارِ', 'فِي الْمَسْجِدِ'],
          },
          {
            id: 'ev-d2-l-q3',
            questionArabic: 'كَيْفَ الْمَدْرَسَةُ فِي النَّصِّ؟',
            questionIndonesian: 'Bagaimana keadaan sekolah pada teks?',
            optionsArabic: ['نَظِيفَةٌ', 'صَغِيرَةٌ', 'بَعِيدَةٌ', 'قَدِيمَةٌ'],
          },
          {
            id: 'ev-d2-l-q4',
            questionArabic: 'كَيْفَ الْمَكْتَبَةُ فِي الْمَدْرَسَةِ؟',
            questionIndonesian: 'Bagaimana keadaan perpustakaan di sekolah?',
            optionsArabic: ['مَكْتَبَةٌ كَبِيرَةٌ', 'مَكْتَبَةٌ ضَيِّقَةٌ', 'مَكْتَبَةٌ مُغْلَقَةٌ', 'لَا تُوجَدُ مَكْتَبَةٌ'],
          },
          {
            id: 'ev-d2-l-q5',
            questionArabic: 'أَيُّ مِرْفَقٍ عِبَادَةٍ مَذْكُورٌ فِي النَّصِّ؟',
            questionIndonesian: 'Fasilitas ibadah apa yang disebutkan dalam teks?',
            optionsArabic: ['مَسْجِدٌ', 'مَلْعَبٌ', 'مَعْمَلٌ', 'مَقْصَفٌ'],
          },
        ],
      },
      kalam: [
        {
          id: 'ev-d2-l-k1',
          promptArabic: 'مَاذَا فِي حَقِيبَتِكَ الْمَدْرَسِيَّةِ الْيَوْمَ؟',
          instructionIndonesian: 'Sebutkan dalam bahasa Arab minimal 3 peralatan sekolah yang ada di dalam tasmu.',
          expectedContext: 'Menyebutkan kosakata alat sekolah: كِتَابٌ، قَلَمٌ، دَفْتَرٌ، مِسْطَرَةٌ، مِمْحَاةٌ.',
        },
        {
          id: 'ev-d2-l-k2',
          promptArabic: 'مَا الْمَرَافِقُ الْمَوْجُودَةُ فِي مَدْرَسَتِكَ، وَأَيْنَ تَقْرَأُ الْكُتُبَ؟',
          instructionIndonesian: 'Sebutkan fasilitas sekolahmu dalam bahasa Arab dan jelaskan di mana kamu membaca buku.',
          expectedContext: 'Menyebutkan فَصْلٌ / مَكْتَبَةٌ / مَسْجِدٌ dan أَقْرَأُ فِي الْمَكْتَبَةِ.',
        },
      ],
      kitabah: [
        {
          id: 'ev-d2-l-w1',
          instructionIndonesian: 'Tulislah satu kalimat bahasa Arab menggunakan هٰذَا dan هٰذِهِ untuk dua benda peralatan sekolah!',
          promptArabic: 'اُكْتُبْ جُمْلَةً بِاسْتِعْمَالِ (هٰذَا) وَ (هٰذِهِ).',
          expectedContext: 'Penggunaan mudzakkar (هٰذَا كِتَابٌ / قَلَمٌ) dan muannats (هٰذِهِ مِسْطَرَةٌ / مِمْحَاةٌ / حَقِيبَةٌ).',
        },
        {
          id: 'ev-d2-l-w2',
          instructionIndonesian: 'Tulislah satu kalimat bahasa Arab tentang fasilitas yang ada di sekolahmu (misal kelas, perpustakaan, atau masjid)!',
          promptArabic: 'اُكْتُبْ جُمْلَةً عَنْ مَرَافِقِ مَدْرَسَتِكَ.',
          expectedContext: 'Kalimat sederhana menggunakan فِي مَدْرَسَتِي فَصْلٌ وَمَكْتَبَةٌ...',
        },
      ],
    },
    MIDDLE: {
      darsId: 'dars2',
      level: 'MIDDLE',
      istima: [
        {
          id: 'ev-d2-m-i1',
          audioScriptArabic: 'تَقَعُ غُرْفَةُ الْمُدِيرِ فِي الدَّوْرِ الْأَوَّلِ أَمَامَ السَّاحَةِ الْمَدْرَسِيَّةِ.',
          optionsArabic: ['فِي الدَّوْرِ الْأَوَّلِ', 'فِي الدَّوْرِ الثَّانِي', 'فِي الدَّوْرِ الثَّالِثِ', 'خَلْفَ الْمَلْعَبِ'],
        },
        {
          id: 'ev-d2-m-i2',
          audioScriptArabic: 'يُجْرِي الطُّلَّابُ التَّجَارِبَ الْعِلْمِيَّةَ فِي مَعْمَلِ الْعُلُومِ بِجَانِبِ الْمَكْتَبَةِ.',
          optionsArabic: ['فِي مَعْمَلِ الْعُلُومِ', 'فِي مَعْمَلِ الْحَاسُوبِ', 'فِي الْمَقْصَفِ', 'فِي غُرْفَةِ الْأَسَاتِذَةِ'],
        },
        {
          id: 'ev-d2-m-i3',
          audioScriptArabic: 'فِي حَقِيبَةِ زَيْنَبَ قَامُوسٌ عَرَبِيٌّ وَمِسْطَرَةٌ بَيْضَاءُ وَثَلَاثَةُ أَقْلَامٍ.',
          optionsArabic: ['قَامُوسٌ وَمِسْطَرَةٌ وَأَقْلَامٌ', 'حَاسُوبٌ وَسَبُّورَةٌ', 'خَرِيطَةٌ وَسَاعَةٌ', 'مِقْلَمَةٌ فَارِغَةٌ'],
        },
        {
          id: 'ev-d2-m-i4',
          audioScriptArabic: 'السَّبُّورَةُ الْبَيْضَاءُ مُعَلَّقَةٌ أَمَامَ الْفَصْلِ، وَمَكْتَبُ الْمُدَرِّسِ بِجَانِبِهَا.',
          optionsArabic: ['أَمَامَ الْفَصْلِ', 'خَلْفَ الْفَصْلِ', 'تَحْتَ الْمَكْتَبِ', 'فِي الْمَكْتَبَةِ'],
        },
        {
          id: 'ev-d2-m-i5',
          audioScriptArabic: 'نَسْتَعِيرُ الْكُتُبَ الدِّرَاسِيَّةَ وَالْمَجَلَّاتِ مِنَ الْمَكْتَبَةِ ثُمَّ نَقْرَأُ بِهُدُوءٍ.',
          optionsArabic: ['بِهُدُوءٍ', 'بِصَوْتٍ مُرْتَفِعٍ', 'فِي السَّاحَةِ', 'بِسُرْعَةٍ شَدِيدَةٍ'],
        },
      ],
      qiraah: {
        titleArabic: 'فَصْلُنَا وَمَرَافِقُ الْمَدْرَسَةِ',
        paragraphsArabic: [
          'مَدْرَسَتُنَا كَبِيرَةٌ وَجَمِيلَةٌ. فِي فَصْلِنَا سَبُّورَةٌ بَيْضَاءُ، وَخَرِيطَةٌ، وَثَلَاثُونَ مَكْتَبًا وَكُرْسِيًّا. يُحَافِظُ الطُّلَّابُ عَلَى أَدَوَاتِهِمُ الْمَدْرَسِيَّةِ وَيَضَعُونَهَا فِي الْحَقِيبَةِ بِتَرْتِيبٍ.',
          'بِجَانِبِ الْفَصْلِ تَقَعُ الْمَكْتَبَةُ وَمَعْمَلُ الْحَاسُوبِ، أَمَّا مَعْمَلُ الْعُلُومِ فَيَقَعُ فَوْقَ الْمَكْتَبَةِ فِي الدَّوْرِ الثَّانِي.',
        ],
        questions: [
          {
            id: 'ev-d2-m-q1',
            questionArabic: 'فِي الْفَصْلِ سَبُّورَةٌ بَيْضَاءُ وَخَرِيطَةٌ.',
            questionIndonesian: 'Tentukan Benar (صَحِيحٌ) atau Salah (خَطَأٌ):',
            optionsArabic: ['صَحِيحٌ', 'خَطَأٌ'],
          },
          {
            id: 'ev-d2-m-q2',
            questionArabic: 'عَدَدُ الْمَكَاتِبِ فِي الْفَصْلِ عِشْرُونَ مَكْتَبًا فَقَطْ.',
            questionIndonesian: 'Tentukan Benar (صَحِيحٌ) atau Salah (خَطَأٌ):',
            optionsArabic: ['صَحِيحٌ', 'خَطَأٌ'],
          },
          {
            id: 'ev-d2-m-q3',
            questionArabic: 'تَقَعُ الْمَكْتَبَةُ وَمَعْمَلُ الْحَاسُوبِ بِجَانِبِ الْفَصْلِ.',
            questionIndonesian: 'Tentukan Benar (صَحِيحٌ) atau Salah (خَطَأٌ):',
            optionsArabic: ['صَحِيحٌ', 'خَطَأٌ'],
          },
          {
            id: 'ev-d2-m-q4',
            questionArabic: 'يَقَعُ مَعْمَلُ الْعُلُومِ فِي الدَّوْرِ الْأَوَّلِ تَحْتَ الْمَكْتَبَةِ.',
            questionIndonesian: 'Tentukan Benar (صَحِيحٌ) atau Salah (خَطَأٌ):',
            optionsArabic: ['صَحِيحٌ', 'خَطَأٌ'],
          },
          {
            id: 'ev-d2-m-q5',
            questionArabic: 'يَضَعُ الطُّلَّابُ أَدَوَاتِهِمْ فِي الْحَقِيبَةِ بِتَرْتِيبٍ.',
            questionIndonesian: 'Tentukan Benar (صَحِيحٌ) atau Salah (خَطَأٌ):',
            optionsArabic: ['صَحِيحٌ', 'خَطَأٌ'],
          },
        ],
      },
      kalam: [
        {
          id: 'ev-d2-m-k1',
          promptArabic: 'صِفْ لِي أَهَمَّ الْأَشْيَاءِ الْمَوْجُودَةِ دَاخِلَ فَصْلِكَ وَأَمَاكِنَهَا (أَمَامَ / عَلَى / بِجَانِبِ).',
          instructionIndonesian: 'Jelaskan secara lisan dalam bahasa Arab benda-benda di dalam kelasmu beserta letaknya menggunakan kata keterangan tempat.',
          expectedContext: 'Menyebutkan benda kelas (سَبُّورَةٌ، مَكْتَبٌ، كُرْسِيٌّ، خَرِيطَةٌ) dan zharaf makan (أَمَامَ، عَلَى، بِجَانِبِ).',
        },
        {
          id: 'ev-d2-m-k2',
          promptArabic: 'أَيُّ مِرْفَقٍ فِي الْمَدْرَسَةِ تُفَضِّلُ زِيَارَتَهُ (الْمَكْتَبَةُ أَمِ الْمَعْمَلُ)؟ وَلِمَاذَا؟',
          instructionIndonesian: 'Sebutkan fasilitas madrasah yang paling sering kamu kunjungi dan alasannya dalam bahasa Arab.',
          expectedContext: 'Menyebutkan fasilitas pilihan (الْمَكْتَبَةُ / مَعْمَلُ الْعُلُومِ / مَعْمَلُ الْحَاسُوبِ) dan alasan aktivitas di sana.',
        },
      ],
      kitabah: [
        {
          id: 'ev-d2-m-w1',
          instructionIndonesian: 'Tulislah 2–3 kalimat bahasa Arab yang mendeskripsikan peralatan sekolah di dalam tasmu beserta warnanya!',
          promptArabic: 'اُكْتُبْ عَنِ الْأَدَوَاتِ الْمَدْرَسِيَّةِ فِي حَقِيبَتِكَ.',
          expectedContext: 'Kalimat menggunakan فِي حَقِيبَتِي + peralatan sekolah + kata sifat warna/kondisi yang selaras.',
        },
        {
          id: 'ev-d2-m-w2',
          instructionIndonesian: 'Tulislah 2 kalimat bahasa Arab tentang letak dua fasilitas di madrasahmu menggunakan أَمَامَ, بِجَانِبِ, atau فَوْقَ!',
          promptArabic: 'صِفْ مَوْقِعَ مِرْفَقَيْنِ فِي مَدْرَسَتِكَ.',
          expectedContext: 'Penggunaan zharaf makan dengan idhafah/jar yang benar (misal الْمَكْتَبَةُ بِجَانِبِ الْفَصْلِ).',
        },
      ],
    },
    HIGH: {
      darsId: 'dars2',
      level: 'HIGH',
      istima: [
        {
          id: 'ev-d2-h-i1',
          audioScriptArabic: 'نَظَّمَتِ الْمَدْرَسَةُ مُسَابَقَةَ الْفَصْلِ النَّظِيفِ، فَبَدَأَ طُلَّابُ الصَّفِّ السَّابِعِ بِتَرْتِيبِ الْمَكَاتِبِ وَتَزْيِينِ لَوْحَةِ الْإِعْلَانَاتِ.',
          optionsArabic: [
            'تَرْتِيبُ الْمَكَاتِبِ وَتَزْيِينُ لَوْحَةِ الْإِعْلَانَاتِ',
            'إِغْلَاقُ الْمَكْتَبَةِ الرَّقْمِيَّةِ',
            'شِرَاءُ أَجْهِزَةِ الْحَاسُوبِ الْجَدِيدَةِ',
            'لَعِبُ الرِّيَاضَةِ فِي السَّاحَةِ',
          ],
        },
        {
          id: 'ev-d2-h-i2',
          audioScriptArabic: 'سَاعَدَ أَمِينُ الْمَكْتَبَةِ الطُّلَّابَ فِي تَزْوِيدِ رُكْنِ الْقِرَاءَةِ بِالْقَوَامِيسِ الْعَرَبِيَّةِ وَالْمَجَلَّاتِ الْعِلْمِيَّةِ.',
          optionsArabic: [
            'أَمِينُ الْمَكْتَبَةِ',
            'حَارِسُ الْمَدْرَسَةِ',
            'بَائِعُ الْمَقْصَفِ',
            'مُدَرِّسُ الرِّيَاضَةِ',
          ],
        },
        {
          id: 'ev-d2-h-i3',
          audioScriptArabic: 'فَازَ الصَّفُّ السَّابِعُ بِالْمَرْكَزِ الْأَوَّلِ بَعْدَ زِيَارَةِ لَجْنَةِ التَّقْيِيمِ لِجَمِيعِ الْفُصُولِ.',
          optionsArabic: [
            'الْمَرْكَزُ الْأَوَّلُ',
            'الْمَرْكَزُ الثَّانِي',
            'الْمَرْكَزُ الثَّالِثُ',
            'لَمْ يَفُزْ بِأَيِّ مَرْكَزٍ',
          ],
        },
        {
          id: 'ev-d2-h-i4',
          audioScriptArabic: 'تُعَدُّ الْمَرَافِقُ الْمَدْرَسِيَّةُ مُسَاعِدًا رَئِيسِيًّا لِلطُّلَّابِ، لِذٰلِكَ يَجِبُ صِيَانَتُهَا وَعَدَمُ الْكِتَابَةِ عَلَى الْجُدْرَانِ.',
          optionsArabic: [
            'صِيَانَتُهَا وَعَدَمُ الْكِتَابَةِ عَلَى الْجُدْرَانِ',
            'تَرْكُهَا بِدُونِ تَنْظِيفٍ',
            'نَقْلُ الْمَكَاتِبِ إِلَى الْخَارِجِ',
            'مَنْعُ الطُّلَّابِ مِنَ الدُّخُولِ',
          ],
        },
        {
          id: 'ev-d2-h-i5',
          audioScriptArabic: 'إِنَّ تَعَاوُنَ الطُّلَّابِ فِي الْعِنَايَةِ بِأَدَوَاتِ التَّعَلُّمِ يَخْلُقُ بِيئَةً دِرَاسِيَّةً مُرِيحَةً لِلْجَمِيعِ.',
          optionsArabic: [
            'خَلْقُ بِيئَةٍ دِرَاسِيَّةٍ مُرِيحَةٍ لِلْجَمِيعِ',
            'زِيَادَةُ عَدَدِ الِامْتِحَانَاتِ',
            'تَقْلِيلُ عَدَدِ الْكُتُبِ فِي الرُّفُوفِ',
            'تَأْخِيرُ مَوْعِدِ الدِّرَاسَةِ',
          ],
        },
      ],
      qiraah: {
        titleArabic: 'دَوْرُ الْمَكْتَبَةِ الرَّقْمِيَّةِ وَالْأَدَوَاتِ فِي النَّجَاحِ',
        paragraphsArabic: [
          'لَمْ تَعُدِ الْمَكْتَبَةُ الْمَدْرَسِيَّةُ مَكَانًا لِتَخْزِينِ الْكُتُبِ فَحَسْبُ، بَلْ أَصْبَحَتْ مَرْكَزًا حَيَوِيًّا لِلْبَحْثِ وَالْإِبْدَاعِ. تَحْتَوِي مَكْتَبَتُنَا عَلَى رُفُوفِ الْمَرَاجِعِ الْمَطْبُوعَةِ وَقِسْمٍ لِلْحَوَاسِيبِ الْمُتَّصِلَةِ بِالشَّبَكَةِ.',
          'كَمَا يَحْرِصُ الطُّلَّابُ عَلَى اسْتِخْدَامِ أَدَوَاتِهِمُ الْمَدْرَسِيَّةِ بِمَسْؤُولِيَّةٍ؛ فَيُدَوِّنُونَ الْمُلَاحَظَاتِ فِي الدَّفَاتِرِ وَيَرْجِعُونَ إِلَى الْقَوَامِيسِ عِنْدَ مُوَاجَهَةِ مُفْرَدَاتٍ صَعْبَةٍ. إِنَّ حُسْنَ اسْتِثْمَارِ هٰذِهِ الْمَرَافِقِ يَرْفَعُ مُسْتَوَى التَّحْصِيلِ الْعِلْمِيِّ.',
        ],
        questions: [
          {
            id: 'ev-d2-h-q1',
            questionArabic: 'كَيْفَ تَطَوَّرَ دَوْرُ الْمَكْتَبَةِ الْمَدْرَسِيَّةِ حَسَبَ النَّصِّ؟',
            questionIndonesian: 'Bagaimana perkembangan peran perpustakaan sekolah menurut teks?',
            optionsArabic: [
              'أَصْبَحَتْ مَرْكَزًا حَيَوِيًّا لِلْبَحْثِ وَالْإِبْدَاعِ',
              'أُغْلِقَتْ لِقِلَّةِ الْكُتُبِ الْمَطْبُوعَةِ',
              'تَحَوَّلَتْ إِلَى مَقْصَفٍ لِلطُّلَّابِ',
              'تَقْتَصِرُ عَلَى تَخْزِينِ الْحَقَائِبِ فَقَطْ',
            ],
          },
          {
            id: 'ev-d2-h-q2',
            questionArabic: 'مَا مَعْنَى كَلِمَةِ "يُدَوِّنُونَ" فِي جُمْلَةِ "فَيُدَوِّنُونَ الْمُلَاحَظَاتِ فِي الدَّفَاتِرِ"؟',
            questionIndonesian: 'Apa makna kata "يُدَوِّنُونَ" sesuai konteks kalimat tersebut?',
            optionsArabic: [
              'Mencatat / menuliskan',
              'Menghapus dengan penghapus',
              'Membuang ke luar kelas',
              'Melipat kertas buku',
            ],
          },
          {
            id: 'ev-d2-h-q3',
            questionArabic: 'مَتَى يَرْجِعُ الطُّلَّابُ إِلَى الْقَوَامِيسِ حَسَبَ الْفِقْرَةِ الثَّانِيَةِ؟',
            questionIndonesian: 'Kapan para siswa merujuk ke kamus berdasarkan paragraf kedua?',
            optionsArabic: [
              'عِنْدَ مُوَاجَهَةِ مُفْرَدَاتٍ صَعْبَةٍ',
              'قَبْلَ دُخُولِ الْمَسْجِدِ فَقَطْ',
              'أَثْنَاءَ اللُّعْبِ فِي السَّاحَةِ',
              'فِي نِهَايَةِ الْعُطْلَةِ السَّنَوِيَّةِ',
            ],
          },
          {
            id: 'ev-d2-h-q4',
            questionArabic: 'مَا الْفِكْرَةُ الرَّئِيسِيَّةُ لِلنَّصِّ كُلِّهِ؟',
            questionIndonesian: 'Apa ide pokok keseluruhan teks?',
            optionsArabic: [
              'أَهَمِّيَّةُ اسْتِثْمَارِ الْمَكْتَبَةِ وَالْأَدَوَاتِ الْمَدْرَسِيَّةِ لِرَفْعِ التَّحْصِيلِ الْعِلْمِيِّ',
              'طَرِيقَةُ تَصْنِيعِ الْأَقْلَامِ وَالدَّفَاتِرِ',
              'أَسْمَاءُ الْمُدَرِّسِينَ فِي قِسْمِ الْحَاسُوبِ',
              'تَكْلِفَةُ بِنَاءِ الْمَرَافِقِ الْجَدِيدَةِ',
            ],
          },
          {
            id: 'ev-d2-h-q5',
            questionArabic: 'مَاذَا نَسْتَنْتِجُ عَنِ الْعَلَاقَةِ بَيْنَ اسْتِخْدَامِ الْمَرَافِقِ وَالتَّفَوُّقِ الدِّرَاسِيِّ؟',
            questionIndonesian: 'Apa kesimpulan tentang hubungan pemanfaatan fasilitas dengan prestasi belajar?',
            optionsArabic: [
              'الِاسْتِفَادَةُ الْمَسْؤُولَةُ مِنَ الْمَرَافِقِ وَالْأَدَوَاتِ تُسْهِمُ فِي رَفْعِ التَّحْصِيلِ الْعِلْمِيِّ',
              'لَا تُوجَدُ عَلَاقَةٌ بَيْنَ الْمَكْتَبَةِ وَنَتَائِجِ التَّعَلُّمِ',
              'الْحَوَاسِيبُ تَمْنَعُ الطُّلَّابَ مِنَ الْقِرَاءَةِ',
              'الدَّفَاتِرُ لَا تُفِيدُ فِي تَدْوِينِ الْمُلَاحَظَاتِ',
            ],
          },
        ],
      },
      kalam: [
        {
          id: 'ev-d2-h-k1',
          promptArabic: 'تَحَدَّثْ عَنْ أَهَمِّيَّةِ الْمَكْتَبَةِ وَمَعْمَلِ اللُّغَةِ أَوِ الْحَاسُوبِ فِي دَعْمِ تَعَلُّمِكَ بِالصَّفِّ السَّابِعِ.',
          instructionIndonesian: 'Jelaskan secara lisan dalam bahasa Arab peran penting perpustakaan dan laboratorium dalam mendukung belajarmu.',
          expectedContext: 'Uraian runtut dengan struktur kompleks dan kosakata Level HIGH (رُفُوفٌ، مَرَاجِعُ، بَحْثٌ، مَعْمَلٌ).',
        },
        {
          id: 'ev-d2-h-k2',
          promptArabic: 'مَا اقْتِرَاحُكَ لِلْمُحَافَظَةِ عَلَى نَظَافَةِ الْأَدَوَاتِ وَالْمَرَافِقِ الْمَدْرَسِيَّةِ وَتَطْوِيرِهَا؟',
          instructionIndonesian: 'Berikan usulan dan solusi konkret dalam bahasa Arab untuk menjaga serta mengembangkan fasilitas sekolah.',
          expectedContext: 'Penggunaan ungkapan usulan (أَقْتَرِحُ / يَجِبُ عَلَيْنَا / الْمُحَافَظَةُ عَلَى صِيَانَةِ...).',
        },
      ],
      kitabah: [
        {
          id: 'ev-d2-h-w1',
          instructionIndonesian: 'Tulislah satu paragraf deskriptif (minimal 18 kata Arab) tentang fasilitas unggulan di madrasahmu dan manfaatnya bagi siswa!',
          promptArabic: 'اُكْتُبْ فِقْرَةً تَصِفُ فِيهَا مَرَافِقَ مَدْرَسَتِكَ وَفَوَائِدَهَا.',
          expectedContext: 'Paragraf deskriptif menggunakan jamak taksir (كُتُبٌ، مَكَاتِبُ، مَرَافِقُ) dan na’at-man’ut yang tepat.',
        },
        {
          id: 'ev-d2-h-w2',
          instructionIndonesian: 'Tulislah paragraf pendek (3 kalimat Arab) tentang bagaimana caramu merawat perlengkapan belajar serta fasilitas umum di kelas VII!',
          promptArabic: 'اُكْتُبْ عَنْ طَرِيقَتِكَ فِي صِيَانَةِ الْأَدَوَاتِ وَالْمَرَافِقِ.',
          expectedContext: 'Paragraf argumentatif/reflektif dengan kaidah nahwu-sharaf yang akurat.',
        },
      ],
    },
  },
  dars3: {
    LOW: {
      darsId: 'dars3',
      level: 'LOW',
      istima: [
        {
          id: 'ev-d3-l-i1',
          audioScriptArabic: 'أَسْتَيْقِظُ مِنَ النَّوْمِ صَبَاحًا',
          optionsArabic: ['أَسْتَيْقِظُ صَبَاحًا', 'أَنَامُ لَيْلًا', 'أَدْرُسُ ظُهْرًا', 'أَتَنَاوَلُ الْفَطُورَ'],
        },
        {
          id: 'ev-d3-l-i2',
          audioScriptArabic: 'أُصَلِّي الصُّبْحَ ثُمَّ أَسْتَحِمُّ',
          optionsArabic: ['أُصَلِّي ثُمَّ أَسْتَحِمُّ', 'أَنَامُ ثُمَّ أَلْعَبُ', 'أَذْهَبُ ثُمَّ أَرْجِعُ', 'أَكْتُبُ ثُمَّ أَقْرَأُ'],
        },
        {
          id: 'ev-d3-l-i3',
          audioScriptArabic: 'أَتَنَاوَلُ الْفَطُورَ مَعَ أُسْرَتِي',
          optionsArabic: ['مَعَ أُسْرَتِي', 'فِي الْمَسْجِدِ', 'فِي الْمَكْتَبَةِ', 'مَعَ الْمُدِيرِ'],
        },
        {
          id: 'ev-d3-l-i4',
          audioScriptArabic: 'أَذْهَبُ إِلَى الْمَدْرَسَةِ فِي السَّاعَةِ السَّادِسَةِ',
          optionsArabic: ['السَّاعَةُ السَّادِسَةُ', 'السَّاعَةُ التَّاسِعَةُ', 'السَّاعَةُ الثَّانِيَةُ', 'السَّاعَةُ الْعَاشِرَةُ'],
        },
        {
          id: 'ev-d3-l-i5',
          audioScriptArabic: 'أُذَاكِرُ دُرُوسِي ثُمَّ أَنَامُ فِي اللَّيْلِ',
          optionsArabic: ['أُذَاكِرُ ثُمَّ أَنَامُ', 'أَسْتَيْقِظُ ثُمَّ أَسْتَحِمُّ', 'أَذْهَبُ ثُمَّ أَفْطِرُ', 'أَلْعَبُ فِي الصَّبَاحِ'],
        },
      ],
      qiraah: {
        titleArabic: 'يَوْمِيَّاتُ سَلْمَى',
        paragraphsArabic: [
          'تَسْتَيْقِظُ سَلْمَى مِنَ النَّوْمِ فِي السَّاعَةِ الرَّابِعَةِ وَالنِّصْفِ صَبَاحًا. تُصَلِّي الصُّبْحَ، ثُمَّ تَسْتَحِمُّ وَتَتَنَاوَلُ الْفَطُورَ فِي السَّاعَةِ السَّادِسَةِ.',
          'تَذْهَبُ سَلْمَى إِلَى الْمَدْرَسَةِ وَتَدْرُسُ فِي الْفَصْلِ. وَفِي اللَّيْلِ، تَقْرَأُ الْكِتَابَ ثُمَّ تَنَامُ مُبَكِّرًا.',
        ],
        questions: [
          {
            id: 'ev-d3-l-q1',
            questionArabic: 'مَتَى تَسْتَيْقِظُ سَلْمَى مِنَ النَّوْمِ؟',
            questionIndonesian: 'Kapan Salma bangun tidur?',
            optionsArabic: [
              'فِي السَّاعَةِ الرَّابِعَةِ وَالنِّصْفِ صَبَاحًا',
              'فِي السَّاعَةِ السَّابِعَةِ صَبَاحًا',
              'فِي السَّاعَةِ الثَّانِيَةِ ظُهْرًا',
              'فِي السَّاعَةِ التَّاسِعَةِ لَيْلًا',
            ],
          },
          {
            id: 'ev-d3-l-q2',
            questionArabic: 'مَاذَا تَفْعَلُ سَلْمَى قَبْلَ أَنْ تَسْتَحِمَّ؟',
            questionIndonesian: 'Apa yang dilakukan Salma sebelum mandi?',
            optionsArabic: ['تُصَلِّي الصُّبْحَ', 'تَنَامُ', 'تَذْهَبُ إِلَى الْمَدْرَسَةِ', 'تَلْعَبُ'],
          },
          {
            id: 'ev-d3-l-q3',
            questionArabic: 'فِي أَيِّ سَاعَةٍ تَتَنَاوَلُ سَلْمَى الْفَطُورَ؟',
            questionIndonesian: 'Pada pukul berapa Salma sarapan pagi?',
            optionsArabic: ['السَّاعَةُ السَّادِسَةُ', 'السَّاعَةُ الْخَامِسَةُ', 'السَّاعَةُ السَّابِعَةُ', 'السَّاعَةُ الرَّابِعَةُ'],
          },
          {
            id: 'ev-d3-l-q4',
            questionArabic: 'أَيْنَ تَدْرُسُ سَلْمَى؟',
            questionIndonesian: 'Di mana Salma belajar?',
            optionsArabic: ['فِي الْفَصْلِ', 'فِي الْمَطْبَخِ', 'فِي السُّوقِ', 'فِي الْحَدِيقَةِ'],
          },
          {
            id: 'ev-d3-l-q5',
            questionArabic: 'مَاذَا تَفْعَلُ سَلْمَى فِي اللَّيْلِ قَبْلَ النَّوْمِ؟',
            questionIndonesian: 'Apa yang dilakukan Salma pada malam hari sebelum tidur?',
            optionsArabic: ['تَقْرَأُ الْكِتَابَ', 'تَتَنَاوَلُ الْفَطُورَ', 'تَسْتَيْقِظُ مُبَكِّرًا', 'تَذْهَبُ إِلَى الْمَدْرَسَةِ'],
          },
        ],
      },
      kalam: [
        {
          id: 'ev-d3-l-k1',
          promptArabic: 'مَتَى تَسْتَيْقِظُ مِنَ النَّوْمِ، وَمَاذَا تَفْعَلُ فِي الصَّبَاحِ قَبْلَ الْمَدْرَسَةِ؟',
          instructionIndonesian: 'Ceritakan dalam bahasa Arab jam bangun tidurmu dan aktivitas pagimu sebelum berangkat sekolah.',
          expectedContext: 'Menyebutkan jam bangun (أَسْتَيْقِظُ فِي السَّاعَةِ...) dan aktivitas pagi (أُصَلِّي، أَسْتَحِمُّ، أَتَنَاوَلُ الْفَطُورَ).',
        },
        {
          id: 'ev-d3-l-k2',
          promptArabic: 'مَاذَا تَفْعَلُ فِي الْمَسَاءِ أَوْ فِي اللَّيْلِ قَبْلَ أَنْ تَنَامَ؟',
          instructionIndonesian: 'Ucapkan dalam bahasa Arab kegiatanmu pada malam hari sebelum tidur.',
          expectedContext: 'Menyebutkan aktivitas malam (أُذَاكِرُ دُرُوسِي / أَقْرَأُ الْكِتَابَ / أَنَامُ فِي اللَّيْلِ).',
        },
      ],
      kitabah: [
        {
          id: 'ev-d3-l-w1',
          instructionIndonesian: 'Tulislah satu kalimat bahasa Arab tentang aktivitasmu pada pagi hari!',
          promptArabic: 'اُكْتُبْ جُمْلَةً عَنْ نَشَاطِكَ فِي الصَّبَاحِ.',
          expectedContext: 'Kalimat aktif dengan dhamir أَنَا (أَسْتَيْقِظُ / أَتَنَاوَلُ الْفَطُورَ / أَذْهَبُ إِلَى الْمَدْرَسَةِ صَبَاحًا).',
        },
        {
          id: 'ev-d3-l-w2',
          instructionIndonesian: 'Tulislah satu kalimat bahasa Arab tentang aktivitas belajar atau tidur pada malam hari!',
          promptArabic: 'اُكْتُبْ جُمْلَةً عَنْ عَمَلِكَ فِي اللَّيْلِ.',
          expectedContext: 'Kalimat tentang belajar atau tidur malam (أَدْرُسُ / أُذَاكِرُ / أَنَامُ فِي اللَّيْلِ).',
        },
      ],
    },
    MIDDLE: {
      darsId: 'dars3',
      level: 'MIDDLE',
      istima: [
        {
          id: 'ev-d3-m-i1',
          audioScriptArabic: 'تَسْتَيْقِظُ زَهْرَاءُ فِي الرَّابِعَةِ وَالنِّصْفِ، وَبَعْدَ صَلَاةِ الصُّبْحِ تُسَاعِدُ أُمَّهَا فِي تَرْتِيبِ الْغُرْفَةِ.',
          optionsArabic: [
            'تُسَاعِدُ أُمَّهَا فِي تَرْتِيبِ الْغُرْفَةِ',
            'تَنَامُ حَتَّى السَّابِعَةِ',
            'تَلْعَبُ كُرَةَ الرِّيشَةِ',
            'تَخْرُجُ إِلَى السُّوقِ',
          ],
        },
        {
          id: 'ev-d3-m-i2',
          audioScriptArabic: 'فِي السَّاعَةِ السَّادِسَةِ وَالرُّبْعِ، تَرْكَبُ زَهْرَاءُ الدَّرَّاجَةَ إِلَى الْمَدْرَسَةِ.',
          optionsArabic: [
            'السَّادِسَةُ وَالرُّبْعُ بِالدَّرَّاجَةِ',
            'السَّادِسَةُ وَالنِّصْفُ بِالْحَافِلَةِ',
            'السَّابِعَةُ تَمَامًا مَشْيًا',
            'السَّادِسَةُ إِلَّا الرُّبْعَ بِالسَّيَّارَةِ',
          ],
        },
        {
          id: 'ev-d3-m-i3',
          audioScriptArabic: 'يَرْجِعُ رِضْوَانُ مِنَ الْمَدْرَسَةِ فِي السَّاعَةِ الثَّانِيَةِ إِلَّا الرُّبْعِ ظُهْرًا.',
          optionsArabic: [
            'الثَّانِيَةُ إِلَّا الرُّبْعَ ظُهْرًا',
            'الثَّانِيَةُ وَالرُّبْعُ ظُهْرًا',
            'الثَّانِيَةُ وَالنِّصْفُ ظُهْرًا',
            'الْوَاحِدَةُ إِلَّا الرُّبْعَ ظُهْرًا',
          ],
        },
        {
          id: 'ev-d3-m-i4',
          audioScriptArabic: 'بَعْدَ الْعَوْدَةِ إِلَى الْبَيْتِ، يَتَغَدَّى رِضْوَانُ ثُمَّ يَسْتَرِيحُ قَلِيلًا قَبْلَ صَلَاةِ الْعَصْرِ.',
          optionsArabic: [
            'يَتَغَدَّى ثُمَّ يَسْتَرِيحُ',
            'يَتَنَاوَلُ الْفَطُورَ ثُمَّ يَنَامُ',
            'يَكْتُبُ الْوَاجِبَ ثُمَّ يَذْهَبُ',
            'يَسْتَحِمُّ ثُمَّ يَرْكَبُ الدَّرَّاجَةَ',
          ],
        },
        {
          id: 'ev-d3-m-i5',
          audioScriptArabic: 'فِي الْمَسَاءِ بَعْدَ الْمَغْرِبِ، يُرَاجِعُ الطُّلَّابُ دُرُوسَهُمْ وَيَكْتُبُونَ الْوَاجِبَ الْمَنْزِلِيَّ.',
          optionsArabic: [
            'بَعْدَ صَلَاةِ الْمَغْرِبِ',
            'قَبْلَ صَلَاةِ الصُّبْحِ',
            'فِي السَّاعَةِ الْعَاشِرَةِ صَبَاحًا',
            'عِنْدَ الظُّهْرِ',
          ],
        },
      ],
      qiraah: {
        titleArabic: 'بَرْنَامَجُ فَرِيدٍ الْيَوْمِيُّ',
        paragraphsArabic: [
          'يَسْتَيْقِظُ فَرِيدٌ كُلَّ صَبَاحٍ فِي السَّاعَةِ الْخَامِسَةِ إِلَّا الرُّبْعِ، فَيُصَلِّي الصُّبْحَ جَمَاعَةً مَعَ أُسْرَتِهِ. فِي السَّاعَةِ السَّادِسَةِ وَالرُّبْعِ يَتَنَاوَلُ الْفَطُورَ وَيَنْطَلِقُ إِلَى الْمَدْرَسَةِ.',
          'بَعْدَ الدِّرَاسَةِ، يَرْجِعُ فَرِيدٌ إِلَى الْبَيْتِ فِي السَّاعَةِ الثَّانِيَةِ ظُهْرًا. يَتَغَدَّى وَيَلْعَبُ كُرَةَ الرِّيشَةِ بَعْدَ الْعَصْرِ، وَفِي التَّاسِعَةِ وَالنِّصْفِ لَيْلًا يَنَامُ بَعْدَ تَجْهِيزِ حَقِيبَتِهِ.',
        ],
        questions: [
          {
            id: 'ev-d3-m-q1',
            questionArabic: 'يُصَلِّي فَرِيدٌ الصُّبْحَ جَمَاعَةً مَعَ أُسْرَتِهِ.',
            questionIndonesian: 'Tentukan Benar (صَحِيحٌ) atau Salah (خَطَأٌ):',
            optionsArabic: ['صَحِيحٌ', 'خَطَأٌ'],
          },
          {
            id: 'ev-d3-m-q2',
            questionArabic: 'يَتَنَاوَلُ فَرِيدٌ الْفَطُورَ فِي السَّاعَةِ السَّابِعَةِ وَالنِّصْفِ.',
            questionIndonesian: 'Tentukan Benar (صَحِيحٌ) atau Salah (خَطَأٌ):',
            optionsArabic: ['صَحِيحٌ', 'خَطَأٌ'],
          },
          {
            id: 'ev-d3-m-q3',
            questionArabic: 'يَرْجِعُ فَرِيدٌ مِنَ الْمَدْرَسَةِ فِي السَّاعَةِ الثَّانِيَةِ ظُهْرًا.',
            questionIndonesian: 'Tentukan Benar (صَحِيحٌ) atau Salah (خَطَأٌ):',
            optionsArabic: ['صَحِيحٌ', 'خَطَأٌ'],
          },
          {
            id: 'ev-d3-m-q4',
            questionArabic: 'يَلْعَبُ فَرِيدٌ كُرَةَ الرِّيشَةِ بَعْدَ صَلَاةِ الْعَصْرِ.',
            questionIndonesian: 'Tentukan Benar (صَحِيحٌ) atau Salah (خَطَأٌ):',
            optionsArabic: ['صَحِيحٌ', 'خَطَأٌ'],
          },
          {
            id: 'ev-d3-m-q5',
            questionArabic: 'يَنَامُ فَرِيدٌ قَبْلَ أَنْ يُجَهِّزَ حَقِيبَتَهُ.',
            questionIndonesian: 'Tentukan Benar (صَحِيحٌ) atau Salah (خَطَأٌ):',
            optionsArabic: ['صَحِيحٌ', 'خَطَأٌ'],
          },
        ],
      },
      kalam: [
        {
          id: 'ev-d3-m-k1',
          promptArabic: 'فِي أَيِّ سَاعَةٍ تَذْهَبُ إِلَى الْمَدْرَسَةِ وَمَتَى تَرْجِعُ مِنْهَا؟',
          instructionIndonesian: 'Jawablah dalam bahasa Arab dengan menyebutkan jam berangkat dan jam pulang sekolah (misal وَالرُّبْعِ / وَالنِّصْفِ).',
          expectedContext: 'Penyebutan jam Arab yang benar disertai kata kerja أَذْهَبُ dan أَرْجِعُ.',
        },
        {
          id: 'ev-d3-m-k2',
          promptArabic: 'صِفْ أَعْمَالَكَ بَعْدَ الظُّهْرِ حَتَّى الْمَسَاءِ بِاسْتِخْدَامِ (ثُمَّ / بَعْدَ ذٰلِكَ).',
          instructionIndonesian: 'Ceritakan urutan kegiatanmu mulai sepulang sekolah hingga malam hari dalam bahasa Arab.',
          expectedContext: 'Urutan aktivitas menggunakan kata sambung ثُمَّ / بَعْدَ ذٰلِكَ (مَثَلًا: أَتَغَدَّى، أَسْتَرِيحُ، أَكْتُبُ الْوَاجِبَ).',
        },
      ],
      kitabah: [
        {
          id: 'ev-d3-m-w1',
          instructionIndonesian: 'Tulislah 2–3 kalimat bahasa Arab tentang jadwal kegiatan pagimu dengan menyebutkan jam secara tepat!',
          promptArabic: 'اُكْتُبْ جَدْوَلَكَ الصَّبَاحِيَّ مَعَ ذِكْرِ السَّاعَةِ.',
          expectedContext: 'Kalimat terstruktur memuat waktu jam (فِي السَّاعَةِ...) dan kegiatan pagi berurutan.',
        },
        {
          id: 'ev-d3-m-w2',
          instructionIndonesian: 'Tulislah 2 kalimat bahasa Arab tentang kegiatanmu di sore dan malam hari setelah pulang dari sekolah!',
          promptArabic: 'اُكْتُبْ عَنْ أَنْشِطَتِكَ بَعْدَ الرُّجُوعِ مِنَ الْمَدْرَسَةِ.',
          expectedContext: 'Kalimat menggunakan بَعْدَ الرُّجُوعِ / فِي الْمَسَاءِ / الْوَاجِبُ الْمَنْزِلِيُّ / النَّوْمُ.',
        },
      ],
    },
    HIGH: {
      darsId: 'dars3',
      level: 'HIGH',
      istima: [
        {
          id: 'ev-d3-h-i1',
          audioScriptArabic: 'تَخْتَلِفُ يَوْمِيَّاتُ طَارِقٍ بَيْنَ أَيَّامِ الدِّرَاسَةِ الْمَلِيئَةِ بِالْحِصَصِ وَبَيْنَ يَوْمِ الْعُطْلَةِ.',
          optionsArabic: [
            'فَرْقُ الْجَدْوَلِ بَيْنَ أَيَّامِ الدِّرَاسَةِ وَيَوْمِ الْعُطْلَةِ',
            'تَشَابُهُ كُلِّ الْأَيَّامِ دُونَ تَغْيِيرٍ',
            'إِلْغَاءُ الرِّيَاضَةِ فِي يَوْمِ الْأَحَدِ',
            'تَأْجِيلُ الدُّرُوسِ إِلَى الْعُطْلَةِ',
          ],
        },
        {
          id: 'ev-d3-h-i2',
          audioScriptArabic: 'فِي يَوْمِ الْأَحَدِ، يُمَارِسُ طَارِقٌ الرِّيَاضَةَ أَوَّلًا ثُمَّ يُنَظِّفُ مَكْتَبَتَهُ الشَّخْصِيَّةَ وَيَزُورُ جَدَّيْهِ ظُهْرًا.',
          optionsArabic: [
            'الرِّيَاضَةُ ثُمَّ تَنْظِيفُ الْمَكْتَبَةِ ثُمَّ زِيَارَةُ الْجَدَّيْنِ',
            'زِيَارَةُ الْجَدَّيْنِ ثُمَّ الرِّيَاضَةُ',
            'تَنْظِيفُ الْمَكْتَبَةِ قَبْلَ صَلَاةِ الصُّبْحِ',
            'الدِّرَاسَةُ فِي الْفَصْلِ حَتَّى الْمَسَاءِ',
          ],
        },
        {
          id: 'ev-d3-h-i3',
          audioScriptArabic: 'قَالَتْ حَفْصَةُ إِنَّ السِّرَّ فِي النَّجَاحِ هُوَ كِتَابَةُ جَدْوَلٍ يَوْمِيٍّ وَتَجَنُّبُ تَضْيِيعِ الْوَقْتِ.',
          optionsArabic: [
            'كِتَابَةُ جَدْوَلٍ يَوْمِيٍّ وَتَجَنُّبُ تَضْيِيعِ الْوَقْتِ',
            'قَضَاءُ السَّاعَاتِ فِي الْأَلْعَابِ الْإِلِكْتُرُونِيَّةِ',
            'تَرْكُ الْمُرَاجَعَةِ بَعْدَ الْمَغْرِبِ',
            'النَّوْمُ مُتَأَخِّرًا كُلَّ لَيْلَةٍ',
          ],
        },
        {
          id: 'ev-d3-h-i4',
          audioScriptArabic: 'يَنْقَسِمُ وَقْتُ الطَّالِبِ النَّاجِحِ بَعْدَ الدَّوَامِ إِلَى الرَّاحَةِ وَالْمُذَاكَرَةِ وَمُسَاعَدَةِ الْأُسْرَةِ.',
          optionsArabic: [
            'الرَّاحَةُ وَالْمُذَاكَرَةُ وَمُسَاعَدَةُ الْأُسْرَةِ',
            'اللَّعِبُ فَقَطْ دُونَ رَاحَةٍ',
            'السَّفَرُ كُلَّ مَسَاءٍ',
            'النَّوْمُ مِنَ الظُّهْرِ حَتَّى الصَّبَاحِ',
          ],
        },
        {
          id: 'ev-d3-h-i5',
          audioScriptArabic: 'وَبِهٰذَا التَّوَازُنِ بَيْنَ الْعِبَادَةِ وَالدِّرَاسَةِ وَالرَّاحَةِ، يَشْعُرُ الطَّالِبُ بِالنَّشَاطِ وَالسَّعَادَةِ.',
          optionsArabic: [
            'التَّوَازُنُ يُحَقِّقُ النَّشَاطَ وَالسَّعَادَةَ',
            'التَّوَازُنُ يُسَبِّبُ ضِيقَ الْوَقْتِ',
            'الْعِبَادَةُ تَمْنَعُ التَّفَوُّقَ',
            'الرَّاحَةُ غَيْرُ ضَرُورِيَّةٍ لِلطَّالِبِ',
          ],
        },
      ],
      qiraah: {
        titleArabic: 'فَنُّ التَّوَازُنِ فِي يَوْمِيَّاتِ الطَّالِبِ',
        paragraphsArabic: [
          'يُدْرِكُ الطَّالِبُ الْوَاعِي أَنَّ السَّاعَاتِ الْأَرْبَعَ وَالْعِشْرِينَ كَافِيَةٌ إِذَا أَحْسَنَ تَنْظِيمَهَا. فَهُوَ يَبْدَأُ فَجْرَهُ بِالصَّلَاةِ وَالدُّعَاءِ، ثُمَّ يَغْتَنِمُ سَاعَاتِ الصَّبَاحِ النَّقِيَّةِ فِي طَلَبِ الْعِلْمِ بِالْمَدْرَسَةِ.',
          'وَعِنْدَ عَوْدَتِهِ، لَا يَسْتَسْلِمُ لِلْكَسَلِ، بَلْ يُوَازِنُ بَيْنَ اسْتِرَاحَةِ الْجِسْمِ، وَمُسَاعَدَةِ وَالِدَيْهِ، وَتَخْصِيصِ وَقْتٍ ثَابِتٍ لِلْمُذَاكَرَةِ. إِنَّ مَنْ يَتَحَكَّمُ فِي وَقْتِهِ الْيَوْمَ، يَبْنِي مُسْتَقْبَلَهُ غَدًا بِإِذْنِ اللهِ.',
        ],
        questions: [
          {
            id: 'ev-d3-h-q1',
            questionArabic: 'بِمَاذَا يَبْدَأُ الطَّالِبُ الْوَاعِي يَوْمَهُ فِي النَّصِّ؟',
            questionIndonesian: 'Dengan apa siswa yang sadar waktu memulai harinya dalam teks?',
            optionsArabic: [
              'بِالصَّلَاةِ وَالدُّعَاءِ عِنْدَ الْفَجْرِ',
              'بِمُشَاهَدَةِ الْبَرَامِجِ التِّلْفِزْيُونِيَّةِ',
              'بِتَأْجِيلِ وَاجِبَاتِهِ لِلْغَدِ',
              'بِالنَّوْمِ حَتَّى الظُّهْرِ',
            ],
          },
          {
            id: 'ev-d3-h-q2',
            questionArabic: 'مَا مَعْنَى كَلِمَةِ "يَغْتَنِمُ" فِي جُمْلَةِ "يَغْتَنِمُ سَاعَاتِ الصَّبَاحِ النَّقِيَّةِ"؟',
            questionIndonesian: 'Apa makna kata "يَغْتَنِمُ" sesuai konteks kalimat tersebut?',
            optionsArabic: [
              'Memanfaatkan sebaik-baiknya',
              'Menyia-nyiakan',
              'Melupakan dengan sengaja',
              'Menghentikan sementara',
            ],
          },
          {
            id: 'ev-d3-h-q3',
            questionArabic: 'مَا الْأُمُورُ الَّتِي يُوَازِنُ بَيْنَهَا الطَّالِبُ بَعْدَ عَوْدَتِهِ مِنَ الْمَدْرَسَةِ؟',
            questionIndonesian: 'Hal apa saja yang diseimbangkan siswa sepulang sekolah?',
            optionsArabic: [
              'اِسْتِرَاحَةُ الْجِسْمِ، وَمُسَاعَدَةُ الْوَالِدَيْنِ، وَوَقْتُ الْمُذَاكَرَةِ',
              'اللَّعِبُ الْمُتَوَاصِلُ وَالنَّوْمُ الطَّوِيلُ فَقَطْ',
              'السَّفَرُ وَالتَّسَوُّقُ يَوْمِيًّا',
              'الْبَقَاءُ فِي الْمَعْمَلِ طُولَ اللَّيْلِ',
            ],
          },
          {
            id: 'ev-d3-h-q4',
            questionArabic: 'مَا الْفِكْرَةُ الرَّئِيسِيَّةُ لِلنَّصِّ؟',
            questionIndonesian: 'Apa ide pokok bacaan tersebut?',
            optionsArabic: [
              'أَهَمِّيَّةُ تَنْظِيمِ الْوَقْتِ وَالتَّوَازُنِ فِي الْحَيَاةِ الْيَوْمِيَّةِ لِلطَّالِبِ',
              'وَصْفُ أَدَوَاتِ الْمَكْتَبَةِ الْمَدْرَسِيَّةِ',
              'كَيْفِيَّةُ التَّعَارُفِ فِي الْفَصْلِ السَّابِعِ',
              'عَدَدُ الْحِصَصِ فِي يَوْمِ الْعُطْلَةِ',
            ],
          },
          {
            id: 'ev-d3-h-q5',
            questionArabic: 'مَاذَا نَسْتَنْتِجُ مِنْ خَاتِمَةِ النَّصِّ؟',
            questionIndonesian: 'Apa kesimpulan dari kalimat penutup bacaan?',
            optionsArabic: [
              'الْاِنْضِبَاطُ وَإِدَارَةُ الْوَقْتِ هُمَا أَسَاسُ بِنَاءِ الْمُسْتَقْبَلِ النَّاجِحِ',
              'السَّاعَاتُ الْأَرْبَعُ وَالْعِشْرُونَ لَا تَكْفِي أَبَدًا',
              'الْكَسَلُ يُسَاعِدُ عَلَى رَاحَةِ الْعَقْلِ',
              'الْمُذَاكَرَةُ تَكُونُ فِي يَوْمِ الْأَحَدِ فَقَطْ',
            ],
          },
        ],
      },
      kalam: [
        {
          id: 'ev-d3-h-k1',
          promptArabic: 'تَحَدَّثْ بِطَلَاقَةٍ عَنْ فَرْقِ جَدْوَلِكَ الْيَوْمِيِّ بَيْنَ أَيَّامِ الدِّرَاسَةِ وَيَوْمِ الْعُطْلَةِ.',
          instructionIndonesian: 'Ceritakan secara lisan dalam bahasa Arab perbedaan rutinitasmu saat hari sekolah dan hari libur.',
          expectedContext: 'Perbandingan runtut menggunakan فِي أَيَّامِ الدِّرَاسَةِ ... أَمَّا فِي يَوْمِ الْعُطْلَةِ ...',
        },
        {
          id: 'ev-d3-h-k2',
          promptArabic: 'مَا نَصِيحَتُكَ لِزَمِيلِكَ الَّذِي يَشْكُو مِنْ تَأْجِيلِ وَاجِبَاتِهِ وَتَضْيِيعِ وَقْتِهِ؟',
          instructionIndonesian: 'Berikan nasihat dan strategi pengaturan waktu secara lisan dalam bahasa Arab kepada temanmu.',
          expectedContext: 'Memberikan saran memakai أَنْصَحُكَ بِأَنْ / تَجَنَّبْ / خَصِّصْ وَقْتًا لِـ...',
        },
      ],
      kitabah: [
        {
          id: 'ev-d3-h-w1',
          instructionIndonesian: 'Tulislah satu paragraf (minimal 18 kata Arab) menceritakan rutinitas harianmu secara runtut dari subuh hingga malam beserta hikmah disiplin waktu!',
          promptArabic: 'اُكْتُبْ فِقْرَةً مُتَكَامِلَةً عَنْ يَوْمِيَّاتِكَ وَتَنْظِيمِ وَقْتِكَ.',
          expectedContext: 'Paragraf pengalaman harian lengkap dengan variasi fi’il mudhari, keterangan waktu, dan konjungsi.',
        },
        {
          id: 'ev-d3-h-w2',
          instructionIndonesian: 'Tulislah paragraf pendek (3 kalimat Arab) tentang cara menyeimbangkan antara ibadah, belajar di MTs, membantu orang tua, dan istirahat!',
          promptArabic: 'اُكْتُبْ عَنِ التَّوَازُنِ بَيْنَ الدِّرَاسَةِ وَالْعِبَادَةِ وَالرَّاحَةِ.',
          expectedContext: 'Paragraf reflektif menggunakan kaidah nahwu-sharaf yang tepat dan kosakata Level HIGH.',
        },
      ],
    },
  },
};
