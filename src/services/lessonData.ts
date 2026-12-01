import { LessonLevel, LessonTopic } from "@/types";
import { unitQuestionsByKey } from "@/services/lessonQuestions";

const rawLessonLevels: Array<
  Omit<LessonLevel, "topics"> & {
    topics: Array<Omit<LessonTopic, "questions">>;
  }
> = [
  {
    code: "A1",
    slug: "a1",
    title: "Pemula",
    description:
      "Mulai dari nol: menyapa, memperkenalkan diri, dan membuat kalimat pendek sehari-hari.",
    recommended: true,
    topics: [
      {
        slug: "salam",
        title: "Salam",
        description:
          "Ungkapan menyapa dan berpamitan dalam situasi formal maupun santai.",
        grammarTip:
          "Gunakan 'Guten Tag' atau 'Auf Wiedersehen' untuk situasi formal, dan 'Hallo' atau 'Tschüss' untuk teman dan keluarga.",
        vocabulary: [
          {
            german: "Hallo",
            indonesian: "Halo",
            exampleGerman: "Hallo! Wie geht es dir?",
            exampleIndonesian: "Halo! Apa kabar?",
            note: "Santai",
          },
          {
            german: "Guten Morgen",
            indonesian: "Selamat pagi",
            exampleGerman: "Guten Morgen, Frau Weber!",
            exampleIndonesian: "Selamat pagi, Ibu Weber!",
            note: "Formal / Umum",
          },
          {
            german: "Guten Tag",
            indonesian: "Selamat siang",
            exampleGerman: "Guten Tag, ich bin Lukas.",
            exampleIndonesian: "Selamat siang, saya Lukas.",
            note: "Formal / Umum",
          },
          {
            german: "Guten Abend",
            indonesian: "Selamat malam",
            exampleGerman: "Guten Abend und willkommen!",
            exampleIndonesian: "Selamat malam dan selamat datang!",
            note: "Formal / Umum",
          },
          {
            german: "Tschüss",
            indonesian: "Dadah / Sampai jumpa",
            exampleGerman: "Tschüss, bis morgen!",
            exampleIndonesian: "Dadah, sampai jumpa besok!",
            note: "Santai",
          },
          {
            german: "Auf Wiedersehen",
            indonesian: "Sampai jumpa lagi",
            exampleGerman: "Auf Wiedersehen, Herr Müller.",
            exampleIndonesian: "Sampai jumpa lagi, Bapak Müller.",
            note: "Formal",
          },
        ],
      },
      {
        slug: "perkenalan-diri",
        title: "Perkenalan diri",
        description:
          "Menyebutkan nama, asal negara, dan menanyakan kabar orang lain.",
        grammarTip:
          "Kata kerja bahasa Jerman berubah sesuai subjek: 'ich heiße' (saya bernama), 'du heißt' (kamu bernama), 'ich komme' (saya berasal).",
        vocabulary: [
          {
            german: "Ich heiße ...",
            indonesian: "Nama saya ...",
            exampleGerman: "Ich heiße Sari.",
            exampleIndonesian: "Nama saya Sari.",
            note: "Frasa",
          },
          {
            german: "Wie heißt du?",
            indonesian: "Siapa namamu?",
            exampleGerman: "Hallo, wie heißt du?",
            exampleIndonesian: "Halo, siapa namamu?",
            note: "Pertanyaan",
          },
          {
            german: "Ich komme aus ...",
            indonesian: "Saya berasal dari ...",
            exampleGerman: "Ich komme aus Indonesien.",
            exampleIndonesian: "Saya berasal dari Indonesia.",
            note: "Frasa",
          },
          {
            german: "Ich wohne in ...",
            indonesian: "Saya tinggal di ...",
            exampleGerman: "Ich wohne in Jakarta.",
            exampleIndonesian: "Saya tinggal di Jakarta.",
            note: "Frasa",
          },
          {
            german: "Freut mich!",
            indonesian: "Senang bertemu denganmu!",
            exampleGerman: "Hallo Anna, freut mich!",
            exampleIndonesian: "Halo Anna, senang bertemu denganmu!",
            note: "Ungkapan",
          },
          {
            german: "Mir geht es gut.",
            indonesian: "Kabar saya baik.",
            exampleGerman: "Danke, mir geht es gut.",
            exampleIndonesian: "Terima kasih, kabar saya baik.",
            note: "Jawaban",
          },
        ],
      },
      {
        slug: "angka",
        title: "Angka",
        description:
          "Mengenal angka dasar 1 sampai 20 untuk menyebutkan umur, harga, dan nomor.",
        grammarTip:
          "Mulai angka 13 hingga 19, pola dasarnya adalah satuan + 'zehn' (contoh: drei + zehn = dreizehn).",
        vocabulary: [
          {
            german: "eins, zwei, drei",
            indonesian: "satu, dua, tiga",
            exampleGerman: "Ich habe zwei Bücher.",
            exampleIndonesian: "Saya punya dua buku.",
            note: "1–3",
          },
          {
            german: "vier, fünf, sechs",
            indonesian: "empat, lima, enam",
            exampleGerman: "Der Kurs dauert fünf Wochen.",
            exampleIndonesian: "Kursus ini berlangsung lima minggu.",
            note: "4–6",
          },
          {
            german: "sieben, acht, neun, zehn",
            indonesian: "tujuh, delapan, sembilan, sepuluh",
            exampleGerman: "Es ist acht Uhr.",
            exampleIndonesian: "Sekarang pukul delapan.",
            note: "7–10",
          },
          {
            german: "elf, zwölf",
            indonesian: "sebelas, dua belas",
            exampleGerman: "Das Kind ist zwölf Jahre alt.",
            exampleIndonesian: "Anak itu berumur dua belas tahun.",
            note: "11–12",
          },
          {
            german: "zwanzig",
            indonesian: "dua puluh",
            exampleGerman: "Das Ticket kostet zwanzig Euro.",
            exampleIndonesian: "Tiket itu harganya dua puluh Euro.",
            note: "20",
          },
        ],
      },
      {
        slug: "keluarga",
        title: "Keluarga",
        description:
          "Kosakata anggota keluarga inti dan kata ganti kepemilikan sederhana.",
        grammarTip:
          "Gunakan 'mein' untuk nomina maskulin (der) dan netral (das), serta 'meine' untuk feminin (die) dan jamak.",
        vocabulary: [
          {
            german: "die Familie",
            indonesian: "keluarga",
            exampleGerman: "Meine Familie ist groß.",
            exampleIndonesian: "Keluarga saya besar.",
            note: "Nomina (die)",
          },
          {
            german: "die Mutter",
            indonesian: "ibu",
            exampleGerman: "Meine Mutter kocht sehr gut.",
            exampleIndonesian: "Ibu saya memasak dengan sangat enak.",
            note: "Nomina (die)",
          },
          {
            german: "der Vater",
            indonesian: "ayah",
            exampleGerman: "Mein Vater arbeitet in Bandung.",
            exampleIndonesian: "Ayah saya bekerja di Bandung.",
            note: "Nomina (der)",
          },
          {
            german: "der Bruder",
            indonesian: "saudara laki-laki",
            exampleGerman: "Mein Bruder lernt Deutsch.",
            exampleIndonesian: "Saudara laki-laki saya belajar bahasa Jerman.",
            note: "Nomina (der)",
          },
          {
            german: "die Schwester",
            indonesian: "saudara perempuan",
            exampleGerman: "Meine Schwester wohnt in Berlin.",
            exampleIndonesian: "Saudara perempuan saya tinggal di Berlin.",
            note: "Nomina (die)",
          },
          {
            german: "die Eltern",
            indonesian: "orang tua",
            exampleGerman: "Meine Eltern besuchen mich heute.",
            exampleIndonesian: "Orang tua saya mengunjungi saya hari ini.",
            note: "Jamak (die)",
          },
        ],
      },
      {
        slug: "warna",
        title: "Warna",
        description:
          "Menyebutkan warna benda sehari-hari dan warna bendera Jerman.",
        grammarTip:
          "Saat diletakkan setelah kata kerja 'sein' (ist/sind), kata sifat warna tidak berubah akhiran (contoh: Das Auto ist rot).",
        vocabulary: [
          {
            german: "schwarz",
            indonesian: "hitam",
            exampleGerman: "Der Kaffee ist schwarz.",
            exampleIndonesian: "Kopi itu hitam.",
            note: "Adjektiva",
          },
          {
            german: "rot",
            indonesian: "merah",
            exampleGerman: "Der Apfel ist rot.",
            exampleIndonesian: "Apel itu berwarna merah.",
            note: "Adjektiva",
          },
          {
            german: "gelb",
            indonesian: "kuning",
            exampleGerman: "Die Sonne ist gelb.",
            exampleIndonesian: "Matahari berwarna kuning.",
            note: "Adjektiva",
          },
          {
            german: "blau",
            indonesian: "biru",
            exampleGerman: "Der Himmel ist heute blau.",
            exampleIndonesian: "Langit hari ini berwarna biru.",
            note: "Adjektiva",
          },
          {
            german: "grün",
            indonesian: "hijau",
            exampleGerman: "Das Gras ist grün.",
            exampleIndonesian: "Rumput berwarna hijau.",
            note: "Adjektiva",
          },
          {
            german: "weiß",
            indonesian: "putih",
            exampleGerman: "Das Papier ist weiß.",
            exampleIndonesian: "Kertas itu berwarna putih.",
            note: "Adjektiva",
          },
        ],
      },
      {
        slug: "hari-dan-bulan",
        title: "Hari dan bulan",
        description:
          "Nama-nama hari dalam seminggu dan kosakata waktu dasar.",
        grammarTip:
          "Semua nama hari dan bulan dalam bahasa Jerman berjenis kelamin maskulin (der). Gunakan 'am' sebelum nama hari (contoh: am Montag).",
        vocabulary: [
          {
            german: "der Montag",
            indonesian: "Senin",
            exampleGerman: "Am Montag beginnt der Unterricht.",
            exampleIndonesian: "Pada hari Senin pelajaran dimulai.",
            note: "Hari",
          },
          {
            german: "der Mittwoch",
            indonesian: "Rabu",
            exampleGerman: "Am Mittwoch habe ich Zeit.",
            exampleIndonesian: "Pada hari Rabu saya punya waktu.",
            note: "Hari",
          },
          {
            german: "der Freitag",
            indonesian: "Jumat",
            exampleGerman: "Am Freitag gehen wir ins Kino.",
            exampleIndonesian: "Pada hari Jumat kami pergi ke bioskop.",
            note: "Hari",
          },
          {
            german: "das Wochenende",
            indonesian: "akhir pekan",
            exampleGerman: "Am Wochenende schlafe ich lange.",
            exampleIndonesian: "Saat akhir pekan saya tidur lebih lama.",
            note: "Waktu",
          },
          {
            german: "der Januar",
            indonesian: "Januari",
            exampleGerman: "Im Januar ist es in Deutschland kalt.",
            exampleIndonesian: "Di bulan Januari cuaca di Jerman dingin.",
            note: "Bulan",
          },
          {
            german: "heute / morgen",
            indonesian: "hari ini / besok",
            exampleGerman: "Heute lerne ich neue Wörter.",
            exampleIndonesian: "Hari ini saya belajar kosakata baru.",
            note: "Keterangan waktu",
          },
        ],
      },
    ],
  },
  {
    code: "A2",
    slug: "a2",
    title: "Dasar Lanjutan",
    description:
      "Lanjut ke percakapan sederhana: berbelanja, bertanya arah, dan menceritakan kegiatanmu.",
    recommended: false,
    topics: [
      {
        slug: "berbelanja",
        title: "Berbelanja",
        description:
          "Menanyakan harga, ukuran, dan membayar di toko atau supermarket.",
        grammarTip:
          "Gunakan bentuk sopan 'Ich hätte gern ...' (Saya ingin ...) atau 'Könnten Sie mir helfen?' saat berbicara dengan staf toko.",
        vocabulary: [
          {
            german: "Wie viel kostet das?",
            indonesian: "Berapa harganya?",
            exampleGerman: "Entschuldigung, wie viel kostet diese Jacke?",
            exampleIndonesian: "Permisi, berapa harga jaket ini?",
            note: "Pertanyaan",
          },
          {
            german: "die Größe",
            indonesian: "ukuran",
            exampleGerman: "Haben Sie das in Größe M?",
            exampleIndonesian: "Apakah Anda punya ini dalam ukuran M?",
            note: "Nomina (die)",
          },
          {
            german: "anprobieren",
            indonesian: "mencoba (pakaian)",
            exampleGerman: "Kann ich die Schuhe anprobieren?",
            exampleIndonesian: "Bolehkah saya mencoba sepatu ini?",
            note: "Verba",
          },
          {
            german: "die Kasse",
            indonesian: "kasir",
            exampleGerman: "Wo ist bitte die Kasse?",
            exampleIndonesian: "Permisi, di mana kasirnya?",
            note: "Nomina (die)",
          },
          {
            german: "bezahlen",
            indonesian: "membayar",
            exampleGerman: "Kann ich mit Karte bezahlen?",
            exampleIndonesian: "Bisakah saya membayar dengan kartu?",
            note: "Verba",
          },
          {
            german: "der Kassenbon",
            indonesian: "struk belanja",
            exampleGerman: "Möchten Sie den Kassenbon?",
            exampleIndonesian: "Apakah Anda ingin struk belanjanya?",
            note: "Nomina (der)",
          },
        ],
      },
      {
        slug: "arah",
        title: "Arah",
        description:
          "Bertanya lokasi tempat umum dan memahami petunjuk arah jalan.",
        grammarTip:
          "Setelah preposisi lokasi seperti 'neben' (di sebelah) atau 'vor' (di depan) untuk posisi diam, gunakan kasus Dativ (contoh: neben der Bank).",
        vocabulary: [
          {
            german: "geradeaus",
            indonesian: "lurus terus",
            exampleGerman: "Gehen Sie zweihundert Meter geradeaus.",
            exampleIndonesian: "Jalan lurus sejauh dua ratus meter.",
            note: "Arah",
          },
          {
            german: "links / rechts",
            indonesian: "kiri / kanan",
            exampleGerman: "Biegen Sie an der Ampel links ab.",
            exampleIndonesian: "Belok kiri di lampu lalu lintas.",
            note: "Arah",
          },
          {
            german: "die Kreuzung",
            indonesian: "persimpangan",
            exampleGerman: "An der Kreuzung gehen Sie rechts.",
            exampleIndonesian: "Di persimpangan Anda belok kanan.",
            note: "Nomina (die)",
          },
          {
            german: "in der Nähe",
            indonesian: "di dekat sini",
            exampleGerman: "Gibt es hier eine Apotheke in der Nähe?",
            exampleIndonesian: "Apakah ada apotek di dekat sini?",
            note: "Frasa",
          },
          {
            german: "gegenüber",
            indonesian: "di seberang",
            exampleGerman: "Das Museum liegt gegenüber dem Bahnhof.",
            exampleIndonesian: "Museum itu terletak di seberang stasiun.",
            note: "Preposisi",
          },
        ],
      },
      {
        slug: "kegiatan-harian",
        title: "Kegiatan harian",
        description:
          "Menceritakan rutinitas harian dengan verba terpisah (trennbare Verben).",
        grammarTip:
          "Pada kalimat berita, awalan verba terpisah seperti 'aufstehen' (bangun) atau 'einkaufen' (belanja) pindah ke akhir kalimat: 'Ich stehe um 6 Uhr auf.'",
        vocabulary: [
          {
            german: "aufstehen",
            indonesian: "bangun tidur",
            exampleGerman: "Ich stehe jeden Tag um sechs Uhr auf.",
            exampleIndonesian: "Saya bangun setiap hari pukul enam.",
            note: "Verba terpisah",
          },
          {
            german: "frühstücken",
            indonesian: "sarapan",
            exampleGerman: "Um sieben Uhr frühstücke ich mit meiner Familie.",
            exampleIndonesian: "Pukul tujuh saya sarapan bersama keluarga.",
            note: "Verba",
          },
          {
            german: "arbeiten",
            indonesian: "bekerja",
            exampleGerman: "Von neun bis siebzehn Uhr arbeite ich im Büro.",
            exampleIndonesian: "Dari pukul sembilan sampai lima sore saya bekerja di kantor.",
            note: "Verba",
          },
          {
            german: "einkaufen",
            indonesian: "berbelanja kebutuhan",
            exampleGerman: "Nach der Arbeit kaufe ich im Supermarkt ein.",
            exampleIndonesian: "Setelah bekerja saya berbelanja di supermarket.",
            note: "Verba terpisah",
          },
          {
            german: "fernsehen",
            indonesian: "menonton TV",
            exampleGerman: "Abends sehe ich manchmal fern.",
            exampleIndonesian: "Malam hari saya kadang menonton TV.",
            note: "Verba terpisah",
          },
        ],
      },
      {
        slug: "makanan",
        title: "Makanan",
        description:
          "Memesan makanan dan minuman di restoran serta menyebut rasa.",
        grammarTip:
          "Gunakan 'möchten' (ingin) untuk memesan dengan sopan: 'Ich möchte eine Suppe bestellen.'",
        vocabulary: [
          {
            german: "die Speisekarte",
            indonesian: "buku menu",
            exampleGerman: "Können Sie mir bitte die Speisekarte bringen?",
            exampleIndonesian: "Bisakah Anda membawakan saya buku menu?",
            note: "Nomina (die)",
          },
          {
            german: "bestellen",
            indonesian: "memesan",
            exampleGerman: "Wir möchten jetzt bestellen.",
            exampleIndonesian: "Kami ingin memesan sekarang.",
            note: "Verba",
          },
          {
            german: "das Frühstück",
            indonesian: "sarapan",
            exampleGerman: "Zum Frühstück esse ich Brot mit Käse.",
            exampleIndonesian: "Untuk sarapan saya makan roti dengan keju.",
            note: "Nomina (das)",
          },
          {
            german: "lecker",
            indonesian: "lezat / enak",
            exampleGerman: "Die Suppe schmeckt sehr lecker!",
            exampleIndonesian: "Sup ini rasanya sangat lezat!",
            note: "Adjektiva",
          },
          {
            german: "die Rechnung",
            indonesian: "tagihan / bon",
            exampleGerman: "Die Rechnung, bitte!",
            exampleIndonesian: "Minta tagihannya!",
            note: "Nomina (die)",
          },
        ],
      },
      {
        slug: "cuaca",
        title: "Cuaca",
        description:
          "Membicarakan kondisi cuaca, suhu, dan empat musim di Jerman.",
        grammarTip:
          "Kalimat cuaca sering memakai subjek impersonal 'es': 'Es regnet' (Hujan turun), 'Es ist kalt' (Cuacanya dingin).",
        vocabulary: [
          {
            german: "das Wetter",
            indonesian: "cuaca",
            exampleGerman: "Wie ist das Wetter heute?",
            exampleIndonesian: "Bagaimana cuaca hari ini?",
            note: "Nomina (das)",
          },
          {
            german: "Es regnet.",
            indonesian: "Sedang hujan.",
            exampleGerman: "Nimm einen Schirm mit, es regnet.",
            exampleIndonesian: "Bawa payung, sedang hujan.",
            note: "Frasa",
          },
          {
            german: "Es schneit.",
            indonesian: "Sedang turun salju.",
            exampleGerman: "Im Dezember schneit es oft.",
            exampleIndonesian: "Di bulan Desember sering turun salju.",
            note: "Frasa",
          },
          {
            german: "sonnig / bewölkt",
            indonesian: "cerah / berawan",
            exampleGerman: "Morgen wird es sonnig und warm.",
            exampleIndonesian: "Besok cuacanya akan cerah dan hangat.",
            note: "Adjektiva",
          },
          {
            german: "der Winter / der Sommer",
            indonesian: "musim dingin / musim panas",
            exampleGerman: "Im Sommer fahren wir ans Meer.",
            exampleIndonesian: "Di musim panas kami pergi ke laut.",
            note: "Musim",
          },
        ],
      },
      {
        slug: "transportasi",
        title: "Transportasi",
        description:
          "Menggunakan kereta, bus, dan membaca jadwal keberangkatan.",
        grammarTip:
          "Gunakan preposisi 'mit' + Dativ untuk menyebut alat transportasi: 'mit dem Zug' (dengan kereta), 'mit der U-Bahn' (dengan kereta bawah tanah).",
        vocabulary: [
          {
            german: "der Bahnhof",
            indonesian: "stasiun kereta",
            exampleGerman: "Der Zug fährt pünktlich vom Bahnhof ab.",
            exampleIndonesian: "Kereta berangkat tepat waktu dari stasiun.",
            note: "Nomina (der)",
          },
          {
            german: "die Fahrkarte",
            indonesian: "tiket perjalanan",
            exampleGerman: "Wo kann ich eine Fahrkarte kaufen?",
            exampleIndonesian: "Di mana saya bisa membeli tiket?",
            note: "Nomina (die)",
          },
          {
            german: "umsteigen",
            indonesian: "pindah / transit",
            exampleGerman: "In Frankfurt müssen wir umsteigen.",
            exampleIndonesian: "Di Frankfurt kita harus transit.",
            note: "Verba terpisah",
          },
          {
            german: "die Verspätung",
            indonesian: "keterlambatan",
            exampleGerman: "Der Bus hat zehn Minuten Verspätung.",
            exampleIndonesian: "Bus mengalami keterlambatan sepuluh menit.",
            note: "Nomina (die)",
          },
          {
            german: "das Gleis",
            indonesian: "peron / jalur kereta",
            exampleGerman: "Der Zug nach München fährt auf Gleis vier.",
            exampleIndonesian: "Kereta ke München berangkat di peron empat.",
            note: "Nomina (das)",
          },
        ],
      },
    ],
  },
];

export const lessonLevels: LessonLevel[] = rawLessonLevels.map((level) => ({
  ...level,
  topics: level.topics.map((topic) => ({
    ...topic,
    questions: unitQuestionsByKey[`${level.slug}/${topic.slug}`] ?? [],
  })),
}));

export function getUnitKey(levelSlug: string, topicSlug: string): string {
  return `${levelSlug.toLowerCase()}/${topicSlug.toLowerCase()}`;
}

export function getLessonLevel(levelParam: string): LessonLevel | undefined {
  const normalized = levelParam.trim().toLowerCase();
  return lessonLevels.find(
    (lvl) => lvl.slug === normalized || lvl.code.toLowerCase() === normalized
  );
}

export function getLessonTopic(
  levelParam: string,
  topicSlug: string
): { level: LessonLevel; topic: LessonTopic; index: number } | undefined {
  const level = getLessonLevel(levelParam);
  if (!level) return undefined;

  const normalizedTopic = topicSlug.trim().toLowerCase();
  const index = level.topics.findIndex((t) => t.slug === normalizedTopic);
  if (index === -1) return undefined;

  return { level, topic: level.topics[index], index };
}
