import type { DarsId, LevelId } from '../src/types/elkpd';

export interface ObjectiveKeyEntry {
  correctAnswer: string;
  explanationIndonesian: string;
}

export const EVAL_OBJECTIVE_KEYS: Record<
  DarsId,
  Record<LevelId, { istima: Record<string, ObjectiveKeyEntry>; qiraah: Record<string, ObjectiveKeyEntry> }>
> = {
  dars1: {
    LOW: {
      istima: {
        'ev-d1-l-i1': { correctAnswer: 'اِسْمِي زَيْدٌ', explanationIndonesian: 'Audio menyebutkan nama: اِسْمِي زَيْدٌ.' },
        'ev-d1-l-i2': { correctAnswer: 'فِي الْفَصْلِ السَّابِعِ', explanationIndonesian: 'Audio menyebutkan kelas VII (الْفَصْلُ السَّابِعُ).' },
        'ev-d1-l-i3': { correctAnswer: 'مِنْ سُورَابَايَا', explanationIndonesian: 'Audio menyebutkan asal kota Surabaya.' },
        'ev-d1-l-i4': { correctAnswer: 'شَارِعُ مَلَاتِي', explanationIndonesian: 'Audio menyebutkan alamat Jalan Melati.' },
        'ev-d1-l-i5': { correctAnswer: 'يُوسُفُ', explanationIndonesian: 'Audio menyebutkan nama teman Yusuf.' },
      },
      qiraah: {
        'ev-d1-l-q1': { correctAnswer: 'أَحْمَدُ', explanationIndonesian: 'Nama siswa baru dalam teks adalah Ahmad.' },
        'ev-d1-l-q2': { correctAnswer: 'الْفَصْلُ السَّابِعُ', explanationIndonesian: 'Ahmad belajar di kelas VII.' },
        'ev-d1-l-q3': { correctAnswer: 'مِنْ بَانْدُونْج', explanationIndonesian: 'Ahmad berasal dari Bandung.' },
        'ev-d1-l-q4': { correctAnswer: 'فِي شَارِعِ أَحْمَد يَانِي', explanationIndonesian: 'Ahmad tinggal di Jalan Ahmad Yani.' },
        'ev-d1-l-q5': { correctAnswer: 'مِنْ مَالَانْج', explanationIndonesian: 'Temannya Salman berasal dari Malang.' },
      },
    },
    MIDDLE: {
      istima: {
        'ev-d1-m-i1': { correctAnswer: 'الصَّفُّ السَّابِعُ ب', explanationIndonesian: 'Ibrahim belajar di kelas VII B.' },
        'ev-d1-m-i2': { correctAnswer: 'رَقْمُ ثَمَانِيَةٍ', explanationIndonesian: 'Nomor rumah pada alamat baru adalah 8.' },
        'ev-d1-m-i3': { correctAnswer: 'يَمْشِي عَلَى الْأَقْدَامِ', explanationIndonesian: 'Rumahnya dekat sehingga ia berjalan kaki setiap pagi.' },
        'ev-d1-m-i4': { correctAnswer: 'نَادِيَةُ مِنْ بُوغُور', explanationIndonesian: 'Nadia adalah siswi baru dari Bogor.' },
        'ev-d1-m-i5': { correctAnswer: 'لُغَةٌ جَمِيلَةٌ وَمُفِيدَةٌ', explanationIndonesian: 'Ia menyukai bahasa Arab karena indah dan bermanfaat.' },
      },
      qiraah: {
        'ev-d1-m-q1': { correctAnswer: 'خَطَأٌ', explanationIndonesian: 'Salah, Raihan adalah siswa kelas VII (الصَّفِّ السَّابِعِ).' },
        'ev-d1-m-q2': { correctAnswer: 'صَحِيحٌ', explanationIndonesian: 'Benar, Raihan tinggal bersama pamannya di Jl. Dr. Sutomo.' },
        'ev-d1-m-q3': { correctAnswer: 'خَطَأٌ', explanationIndonesian: 'Salah, rumah pamannya jauh (بَعِيدٌ) dari sekolah.' },
        'ev-d1-m-q4': { correctAnswer: 'صَحِيحٌ', explanationIndonesian: 'Benar, ia berangkat naik sepeda (بِالدَّرَّاجَةِ).' },
        'ev-d1-m-q5': { correctAnswer: 'صَحِيحٌ', explanationIndonesian: 'Benar, nama teman baiknya adalah Farhan.' },
      },
    },
    HIGH: {
      istima: {
        'ev-d1-h-i1': { correctAnswer: 'تَخَرَّجَ فِي مَاكَاسَّار ثُمَّ انْتَقَلَ إِلَى سُولُو', explanationIndonesian: 'Hamzah lulus di Makassar lalu pindah ke Solo.' },
        'ev-d1-h-i2': { correctAnswer: 'الْخَطُّ الْعَرَبِيُّ وَقِرَاءَةُ الْقِصَصِ', explanationIndonesian: 'Hobi Maryam adalah kaligrafi Arab dan membaca cerita.' },
        'ev-d1-h-i3': { correctAnswer: 'لِتَقْوِيَةِ مَهَارَاتِهِمُ اللُّغَوِيَّةِ', explanationIndonesian: 'Tujuannya untuk menguatkan keterampilan berbahasa mereka.' },
        'ev-d1-h-i4': { correctAnswer: 'قَرِيبًا مِنَ الْمَكْتَبَةِ الْمَرْكَزِيَّةِ', explanationIndonesian: 'Halimah tinggal dekat perpustakaan pusat.' },
        'ev-d1-h-i5': { correctAnswer: 'فَهْمُ الْقُرْآنِ وَالتَّوَاصُلُ مَعَ طُلَّابِ الْعَالَمِ', explanationIndonesian: 'Tujuannya memahami Al-Qur’an dan berkomunikasi global.' },
      },
      qiraah: {
        'ev-d1-h-q1': { correctAnswer: 'لِأَنَّهُ لَمْ يَعْرِفْ أَحَدًا فِي الصَّفِّ السَّابِعِ بَعْدُ', explanationIndonesian: 'Khalid malu karena belum mengenal siapa pun di kelas VII.' },
        'ev-d1-h-q2': { correctAnswer: 'Mengambil inisiatif / segera memulai', explanationIndonesian: 'بَادَرَ berarti berinisiatif terlebih dahulu.' },
        'ev-d1-h-q3': { correctAnswer: 'تَكَيُّفُ خَالِدٍ مَعَ الْمَدْرَسَةِ الْجَدِيدَةِ بِمُسَاعَدَةِ الْأُسْتَاذِ وَالزُّمَلَاءِ', explanationIndonesian: 'Gagasan utamanya tentang adaptasi Khalid dengan bantuan guru dan teman.' },
        'ev-d1-h-q4': { correctAnswer: 'الِانْضِمَامُ إِلَى نَادِي اللُّغَةِ الْعَرَبِيَّةِ', explanationIndonesian: 'Teman-teman mengajaknya bergabung ke Klub Bahasa Arab.' },
        'ev-d1-h-q5': { correctAnswer: 'التَّرْحِيبُ وَاللُّطْفُ يُسَاعِدَانِ الطَّالِبَ الْجَدِيدَ عَلَى الثِّقَةِ وَالِارْتِيَاحِ', explanationIndonesian: 'Sambutan ramah membuat siswa baru merasa nyaman dan percaya diri.' },
      },
    },
  },
  dars2: {
    LOW: {
      istima: {
        'ev-d2-l-i1': { correctAnswer: 'كِتَابٌ وَقَلَمٌ', explanationIndonesian: 'Audio menyebutkan buku dan pena.' },
        'ev-d2-l-i2': { correctAnswer: 'فِي الْمِقْلَمَةِ', explanationIndonesian: 'Penggaris dan penghapus ada di tempat pensil.' },
        'ev-d2-l-i3': { correctAnswer: 'حَقِيبَةٌ جَدِيدَةٌ', explanationIndonesian: 'Audio menyebutkan tas baru.' },
        'ev-d2-l-i4': { correctAnswer: 'فِي الْمَكْتَبَةِ', explanationIndonesian: 'Kita membaca buku di perpustakaan.' },
        'ev-d2-l-i5': { correctAnswer: 'قَلَمُ الرَّصَاصِ', explanationIndonesian: 'Audio menyebutkan pensil.' },
      },
      qiraah: {
        'ev-d2-l-q1': { correctAnswer: 'كِتَابٌ وَدَفْتَرٌ وَمِقْلَمَةٌ', explanationIndonesian: 'Di dalam tas ada buku, buku tulis, dan tempat pensil.' },
        'ev-d2-l-q2': { correctAnswer: 'فِي الْمِقْلَمَةِ', explanationIndonesian: 'Alat tulis kecil berada di dalam tempat pensil.' },
        'ev-d2-l-q3': { correctAnswer: 'نَظِيفَةٌ', explanationIndonesian: 'Sekolahnya bersih (نَظِيفَةٌ).' },
        'ev-d2-l-q4': { correctAnswer: 'مَكْتَبَةٌ كَبِيرَةٌ', explanationIndonesian: 'Perpustakaannya besar.' },
        'ev-d2-l-q5': { correctAnswer: 'مَسْجِدٌ', explanationIndonesian: 'Fasilitas ibadah yang disebut adalah masjid.' },
      },
    },
    MIDDLE: {
      istima: {
        'ev-d2-m-i1': { correctAnswer: 'فِي الدَّوْرِ الْأَوَّلِ', explanationIndonesian: 'Ruang kepala sekolah berada di lantai satu.' },
        'ev-d2-m-i2': { correctAnswer: 'فِي مَعْمَلِ الْعُلُومِ', explanationIndonesian: 'Percobaan ilmiah dilakukan di laboratorium IPA.' },
        'ev-d2-m-i3': { correctAnswer: 'قَامُوسٌ وَمِسْطَرَةٌ وَأَقْلَامٌ', explanationIndonesian: 'Di tas Zainab ada kamus Arab, penggaris putih, dan tiga pena.' },
        'ev-d2-m-i4': { correctAnswer: 'أَمَامَ الْفَصْلِ', explanationIndonesian: 'Papan tulis putih tergantung di depan kelas.' },
        'ev-d2-m-i5': { correctAnswer: 'بِهُدُوءٍ', explanationIndonesian: 'Siswa membaca dengan tenang (بِهُدُوءٍ).' },
      },
      qiraah: {
        'ev-d2-m-q1': { correctAnswer: 'صَحِيحٌ', explanationIndonesian: 'Benar, di kelas ada papan tulis putih dan peta.' },
        'ev-d2-m-q2': { correctAnswer: 'خَطَأٌ', explanationIndonesian: 'Salah, jumlah meja dalam teks adalah tiga puluh (ثَلَاثُونَ).' },
        'ev-d2-m-q3': { correctAnswer: 'صَحِيحٌ', explanationIndonesian: 'Benar, perpustakaan dan lab komputer di samping kelas.' },
        'ev-d2-m-q4': { correctAnswer: 'خَطَأٌ', explanationIndonesian: 'Salah, lab IPA di lantai dua (الدَّوْرِ الثَّانِي) di atas perpustakaan.' },
        'ev-d2-m-q5': { correctAnswer: 'صَحِيحٌ', explanationIndonesian: 'Benar, siswa meletakkan alat belajarnya di tas dengan rapi.' },
      },
    },
    HIGH: {
      istima: {
        'ev-d2-h-i1': { correctAnswer: 'تَرْتِيبُ الْمَكَاتِبِ وَتَزْيِينُ لَوْحَةِ الْإِعْلَانَاتِ', explanationIndonesian: 'Mereka memulai dengan menata meja dan menghias mading.' },
        'ev-d2-h-i2': { correctAnswer: 'أَمِينُ الْمَكْتَبَةِ', explanationIndonesian: 'Pustakawan membantu melengkapi pojok baca.' },
        'ev-d2-h-i3': { correctAnswer: 'الْمَرْكَزُ الْأَوَّلُ', explanationIndonesian: 'Kelas VII meraih juara pertama.' },
        'ev-d2-h-i4': { correctAnswer: 'صِيَانَتُهَا وَعَدَمُ الْكِتَابَةِ عَلَى الْجُدْرَانِ', explanationIndonesian: 'Fasilitas harus dirawat dan tidak dicorat-coret.' },
        'ev-d2-h-i5': { correctAnswer: 'خَلْقُ بِيئَةٍ دِرَاسِيَّةٍ مُرِيحَةٍ لِلْجَمِيعِ', explanationIndonesian: 'Kerja sama menciptakan lingkungan belajar yang nyaman.' },
      },
      qiraah: {
        'ev-d2-h-q1': { correctAnswer: 'أَصْبَحَتْ مَرْكَزًا حَيَوِيًّا لِلْبَحْثِ وَالْإِبْدَاعِ', explanationIndonesian: 'Perpustakaan menjadi pusat riset dan kreativitas.' },
        'ev-d2-h-q2': { correctAnswer: 'Mencatat / menuliskan', explanationIndonesian: 'يُدَوِّنُونَ berarti mencatat/menulis catatan.' },
        'ev-d2-h-q3': { correctAnswer: 'عِنْدَ مُوَاجَهَةِ مُفْرَدَاتٍ صَعْبَةٍ', explanationIndonesian: 'Saat menemui kosakata sulit.' },
        'ev-d2-h-q4': { correctAnswer: 'أَهَمِّيَّةُ اسْتِثْمَارِ الْمَكْتَبَةِ وَالْأَدَوَاتِ الْمَدْرَسِيَّةِ لِرَفْعِ التَّحْصِيلِ الْعِلْمِيِّ', explanationIndonesian: 'Inti teks tentang pemanfaatan fasilitas dan alat belajar untuk prestasi.' },
        'ev-d2-h-q5': { correctAnswer: 'الِاسْتِفَادَةُ الْمَسْؤُولَةُ مِنَ الْمَرَافِقِ وَالْأَدَوَاتِ تُسْهِمُ فِي رَفْعِ التَّحْصِيلِ الْعِلْمِيِّ', explanationIndonesian: 'Pemanfaatan secara bertanggung jawab meningkatkan capaian belajar.' },
      },
    },
  },
  dars3: {
    LOW: {
      istima: {
        'ev-d3-l-i1': { correctAnswer: 'أَسْتَيْقِظُ صَبَاحًا', explanationIndonesian: 'Audio menyebutkan bangun tidur di pagi hari.' },
        'ev-d3-l-i2': { correctAnswer: 'أُصَلِّي ثُمَّ أَسْتَحِمُّ', explanationIndonesian: 'Audio menyebutkan shalat Subuh lalu mandi.' },
        'ev-d3-l-i3': { correctAnswer: 'مَعَ أُسْرَتِي', explanationIndonesian: 'Sarapan dilakukan bersama keluarga.' },
        'ev-d3-l-i4': { correctAnswer: 'السَّاعَةُ السَّادِسَةُ', explanationIndonesian: 'Berangkat ke sekolah pukul enam.' },
        'ev-d3-l-i5': { correctAnswer: 'أُذَاكِرُ ثُمَّ أَنَامُ', explanationIndonesian: 'Mengulang pelajaran lalu tidur di malam hari.' },
      },
      qiraah: {
        'ev-d3-l-q1': { correctAnswer: 'فِي السَّاعَةِ الرَّابِعَةِ وَالنِّصْفِ صَبَاحًا', explanationIndonesian: 'Salma bangun pukul 04.30 pagi.' },
        'ev-d3-l-q2': { correctAnswer: 'تُصَلِّي الصُّبْحَ', explanationIndonesian: 'Salma shalat Subuh sebelum mandi.' },
        'ev-d3-l-q3': { correctAnswer: 'السَّاعَةُ السَّادِسَةُ', explanationIndonesian: 'Salma sarapan pada pukul enam.' },
        'ev-d3-l-q4': { correctAnswer: 'فِي الْفَصْلِ', explanationIndonesian: 'Salma belajar di ruang kelas.' },
        'ev-d3-l-q5': { correctAnswer: 'تَقْرَأُ الْكِتَابَ', explanationIndonesian: 'Salma membaca buku di malam hari sebelum tidur.' },
      },
    },
    MIDDLE: {
      istima: {
        'ev-d3-m-i1': { correctAnswer: 'تُسَاعِدُ أُمَّهَا فِي تَرْتِيبِ الْغُرْفَةِ', explanationIndonesian: 'Setelah Subuh, Zahra membantu ibunya merapikan kamar.' },
        'ev-d3-m-i2': { correctAnswer: 'السَّادِسَةُ وَالرُّبْعُ بِالدَّرَّاجَةِ', explanationIndonesian: 'Berangkat pukul 06.15 naik sepeda (السَّادِسَةُ وَالرُّبْعُ بِالدَّرَّاجَةِ).' },
        'ev-d3-m-i3': { correctAnswer: 'الثَّانِيَةُ إِلَّا الرُّبْعَ ظُهْرًا', explanationIndonesian: 'السَّاعَةُ الثَّانِيَةُ إِلَّا الرُّبْعَ adalah pukul 13.45 siang.' },
        'ev-d3-m-i4': { correctAnswer: 'يَتَغَدَّى ثُمَّ يَسْتَرِيحُ', explanationIndonesian: 'Setelah pulang sekolah ia makan siang lalu beristirahat.' },
        'ev-d3-m-i5': { correctAnswer: 'بَعْدَ صَلَاةِ الْمَغْرِبِ', explanationIndonesian: 'Belajar dan mengerjakan PR dilakukan setelah Maghrib.' },
      },
      qiraah: {
        'ev-d3-m-q1': { correctAnswer: 'صَحِيحٌ', explanationIndonesian: 'Benar, Farid shalat Subuh berjamaah bersama keluarganya.' },
        'ev-d3-m-q2': { correctAnswer: 'خَطَأٌ', explanationIndonesian: 'Salah, Farid sarapan pukul 06.15 (السَّادِسَةِ وَالرُّبْعِ).' },
        'ev-d3-m-q3': { correctAnswer: 'صَحِيحٌ', explanationIndonesian: 'Benar, ia pulang pukul 14.00 siang.' },
        'ev-d3-m-q4': { correctAnswer: 'صَحِيحٌ', explanationIndonesian: 'Benar, ia bermain bulu tangkis setelah Ashar.' },
        'ev-d3-m-q5': { correctAnswer: 'خَطَأٌ', explanationIndonesian: 'Salah, ia tidur setelah (بَعْدَ) menyiapkan tasnya.' },
      },
    },
    HIGH: {
      istima: {
        'ev-d3-h-i1': { correctAnswer: 'فَرْقُ الْجَدْوَلِ بَيْنَ أَيَّامِ الدِّرَاسَةِ وَيَوْمِ الْعُطْلَةِ', explanationIndonesian: 'Perbedaan jadwal antara hari belajar dan hari libur.' },
        'ev-d3-h-i2': { correctAnswer: 'الرِّيَاضَةُ ثُمَّ تَنْظِيفُ الْمَكْتَبَةِ ثُمَّ زِيَارَةُ الْجَدَّيْنِ', explanationIndonesian: 'Urutannya olahraga, menata rak buku, lalu berkunjung ke kakek-nenek.' },
        'ev-d3-h-i3': { correctAnswer: 'كِتَابَةُ جَدْوَلٍ يَوْمِيٍّ وَتَجَنُّبُ تَضْيِيعِ الْوَقْتِ', explanationIndonesian: 'Kunci suksesnya menulis jadwal harian dan menghindari buang waktu.' },
        'ev-d3-h-i4': { correctAnswer: 'الرَّاحَةُ وَالْمُذَاكَرَةُ وَمُسَاعَدَةُ الْأُسْرَةِ', explanationIndonesian: 'Tiga bagian: istirahat, belajar, dan membantu keluarga.' },
        'ev-d3-h-i5': { correctAnswer: 'التَّوَازُنُ يُحَقِّقُ النَّشَاطَ وَالسَّعَادَةَ', explanationIndonesian: 'Keseimbangan membuat siswa semangat dan bahagia.' },
      },
      qiraah: {
        'ev-d3-h-q1': { correctAnswer: 'بِالصَّلَاةِ وَالدُّعَاءِ عِنْدَ الْفَجْرِ', explanationIndonesian: 'Memulai fajar dengan shalat dan doa.' },
        'ev-d3-h-q2': { correctAnswer: 'Memanfaatkan sebaik-baiknya', explanationIndonesian: 'يَغْتَنِمُ berarti memanfaatkan peluang/waktu.' },
        'ev-d3-h-q3': { correctAnswer: 'اِسْتِرَاحَةُ الْجِسْمِ، وَمُسَاعَدَةُ الْوَالِدَيْنِ، وَوَقْتُ الْمُذَاكَرَةِ', explanationIndonesian: 'Menyeimbangkan istirahat, membantu orang tua, dan belajar.' },
        'ev-d3-h-q4': { correctAnswer: 'أَهَمِّيَّةُ تَنْظِيمِ الْوَقْتِ وَالتَّوَازُنِ فِي الْحَيَاةِ الْيَوْمِيَّةِ لِلطَّالِبِ', explanationIndonesian: 'Ide pokoknya tentang pentingnya manajemen waktu dan keseimbangan.' },
        'ev-d3-h-q5': { correctAnswer: 'الْاِنْضِبَاطُ وَإِدَارَةُ الْوَقْتِ هُمَا أَسَاسُ بِنَاءِ الْمُسْتَقْبَلِ النَّاجِحِ', explanationIndonesian: 'Disiplin mengelola waktu membangun masa depan yang sukses.' },
      },
    },
  },
};
