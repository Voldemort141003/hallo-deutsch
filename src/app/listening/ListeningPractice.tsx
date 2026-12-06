
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type Level = "A1" | "A2";

const questions = {
  A1: [
    {
      german: "Guten Morgen",
      options: [
        "Selamat pagi",
        "Selamat malam",
        "Terima kasih",
        "Sampai jumpa",
      ],
      answer: 0,
    },
    {
      german: "Ich heiße Anna",
      options: [
        "Saya tinggal di Berlin",
        "Nama saya Anna",
        "Saya seorang guru",
        "Saya baik-baik saja",
      ],
      answer: 1,
    },
    {
      german: "Das ist ein Apfel",
      options: [
        "Itu sebuah buku",
        "Itu sebuah meja",
        "Itu sebuah apel",
        "Itu sebuah rumah",
      ],
      answer: 2,
    },
    {
      german: "Vielen Dank",
      options: [
        "Selamat datang",
        "Sampai besok",
        "Maaf",
        "Terima kasih banyak",
      ],
      answer: 3,
    },
    {
      german: "Ich trinke Wasser",
      options: [
        "Saya minum air",
        "Saya makan roti",
        "Saya membeli susu",
        "Saya memasak nasi",
      ],
      answer: 0,
    },
  ],

  A2: [
    {
      german: "Morgen fahre ich mit dem Zug nach Berlin.",
      options: [
        "Kemarin saya pergi ke Berlin",
        "Besok saya pergi ke Berlin dengan kereta",
        "Saya bekerja di Berlin",
        "Saya tinggal dekat stasiun",
      ],
      answer: 1,
    },
    {
      german: "Ich habe gestern meine Hausaufgaben gemacht.",
      options: [
        "Saya akan mengerjakan tugas besok",
        "Saya sedang membaca buku",
        "Kemarin saya mengerjakan pekerjaan rumah",
        "Saya tidak memiliki tugas",
      ],
      answer: 2,
    },
    {
      german: "Können Sie mir bitte helfen?",
      options: [
        "Apakah Anda bisa membantu saya?",
        "Di mana Anda tinggal?",
        "Apakah Anda sudah makan?",
        "Kapan Anda akan datang?",
      ],
      answer: 0,
    },
    {
      german: "Am Wochenende besuche ich meine Eltern.",
      options: [
        "Saya bekerja setiap hari",
        "Saya pergi ke sekolah",
        "Saya bertemu teman hari ini",
        "Pada akhir pekan saya mengunjungi orang tua",
      ],
      answer: 3,
    },
    {
      german: "Ich lerne Deutsch, weil ich in Deutschland studieren möchte.",
      options: [
        "Saya bekerja sebagai guru bahasa Jerman",
        "Saya belajar bahasa Jerman karena ingin kuliah di Jerman",
        "Saya sedang berlibur di Jerman",
        "Saya tidak ingin belajar bahasa Jerman",
      ],
      answer: 1,
    },
  ],
};

export default function ListeningPractice() {
  const [level, setLevel] = useState<Level>("A1");
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [audioError, setAudioError] = useState("");

  const currentQuestions = questions[level];
  const question = currentQuestions[index];

  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function stopAudio() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function playAudio() {
    setAudioError("");

    if (!("speechSynthesis" in window)) {
      setAudioError("Browser tidak mendukung audio. Coba Chrome atau Edge.");
      return;
    }

    const synth = window.speechSynthesis;

    synth.cancel();

    const speech = new SpeechSynthesisUtterance(question.german);

    speech.lang = "de-DE";
    speech.rate = 0.8;

    const voices = synth.getVoices();

    const germanVoice = voices.find(
      (voice) => voice.lang.toLowerCase().startsWith("de")
    );

    if (germanVoice) {
      speech.voice = germanVoice;
    } else if (voices.length > 0) {
      setAudioError(
        "Suara bahasa Jerman belum tersedia. Aktifkan German speech pada perangkat atau coba browser lain."
      );
      return;
    }

    speech.onerror = (event) => {
      if (
        event.error !== "canceled" &&
        event.error !== "interrupted"
      ) {
        setAudioError("Audio gagal diputar. Silakan coba kembali.");
      }
    };

    synth.speak(speech);
  }

  function chooseAnswer(answer: number) {
    if (selected !== null) return;

    setSelected(answer);

    if (answer === question.answer) {
      setScore((previous) => previous + 1);
    }
  }

  function nextQuestion() {
    if (selected === null) return;

    stopAudio();
    setAudioError("");

    if (index === currentQuestions.length - 1) {
      setFinished(true);
    } else {
      setIndex((previous) => previous + 1);
      setSelected(null);
    }
  }

  function resetQuiz(newLevel: Level = level) {
    stopAudio();
    setLevel(newLevel);
    setIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
    setAudioError("");
  }

  return (
    <div className="min-h-screen bg-[#FAF7F0] px-4 py-10">
      <div className="mx-auto max-w-3xl">

        <Link
          href="/dashboard"
          className="mb-6 inline-block font-bold text-de-red hover:underline"
        >
          ← Kembali ke Dashboard
        </Link>

        <header className="rounded-xl border-2 border-de-black bg-de-gold p-6 shadow-[5px_5px_0_#111111]">
          <p className="text-sm font-bold tracking-widest text-de-black">
            HÖRVERSTEHEN
          </p>

          <h1 className="mt-2 text-3xl font-black text-de-black md:text-4xl">
            🎧 Listening Practice
          </h1>

          <p className="mt-3 text-gray-800">
            Tingkatkan kemampuan mendengarkan bahasa Jerman
            melalui latihan audio interaktif.
          </p>
        </header>

        {/* Level Selection */}
        <div className="my-6 flex gap-3">
          {(["A1", "A2"] as const).map((item) => (
            <button
              key={item}
              onClick={() => resetQuiz(item)}
              className={`flex-1 rounded-lg border-2 border-de-black px-4 py-3 font-bold ${
                level === item
                  ? "bg-de-black text-white"
                  : "bg-white text-de-black hover:bg-de-gold-soft"
              }`}
            >
              {item} — {item === "A1" ? "Pemula" : "Lanjutan"}
            </button>
          ))}
        </div>

        {finished ? (
          <section className="rounded-xl border-2 border-de-black bg-white p-8 text-center shadow-[5px_5px_0_#111111]">

            <div className="text-6xl">🏆</div>

            <h2 className="mt-4 text-3xl font-black text-de-black">
              Sehr gut!
            </h2>

            <p className="mt-2 text-gray-600">
              Kamu telah menyelesaikan latihan Listening {level}.
            </p>

            <div className="my-6 rounded-xl bg-de-gold-soft p-6">
              <p className="text-sm font-bold text-de-black">
                Skor Akhir
              </p>

              <p className="mt-2 text-5xl font-black text-de-black">
                {Math.round(score / currentQuestions.length * 100)}
              </p>

              <p className="mt-2 text-gray-600">
                {score} dari {currentQuestions.length} jawaban benar
              </p>
            </div>

            <button
              onClick={() => resetQuiz()}
              className="rounded-lg bg-de-black px-6 py-3 font-bold text-white hover:bg-de-red"
            >
              Ulangi Latihan
            </button>

            <Link
              href="/dashboard"
              className="mt-4 block font-bold text-de-red"
            >
              Kembali ke Dashboard
            </Link>

          </section>
        ) : (
          <section className="rounded-xl border-2 border-de-black bg-white p-6 shadow-[5px_5px_0_#111111]">

            <div className="flex justify-between text-sm font-bold text-de-black">
              <span>
                Soal {index + 1} dari {currentQuestions.length}
              </span>
              <span>Benar: {score}</span>
            </div>

            <div className="mt-3 h-3 overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full rounded-full bg-de-gold transition-all"
                style={{
                  width: `${((index + 1) / currentQuestions.length) * 100}%`,
                }}
              />
            </div>

            <h2 className="mt-8 text-center text-xl font-black text-de-black">
              Dengarkan dan pilih artinya
            </h2>

            <div className="my-6 text-center">
              <button
                onClick={playAudio}
                aria-label="Putar audio bahasa Jerman"
                className="h-24 w-24 rounded-full border-2 border-de-black bg-de-gold text-4xl shadow-[4px_4px_0_#111111] transition hover:scale-105"
              >
                🔊
              </button>

              <p className="mt-3 font-bold text-de-black">
                Putar Audio
              </p>

              <p className="text-sm text-gray-500">
                Dengarkan audio sebanyak yang kamu perlukan.
              </p>

              {audioError && (
                <p role="alert" className="mt-3 text-sm text-red-600">
                  {audioError}
                </p>
              )}
            </div>

            <div className="space-y-3">
              {question.options.map((option, i) => {
                let color = "bg-white hover:bg-de-gold-soft";

                if (selected !== null) {
                  if (i === question.answer) {
                    color = "border-green-500 bg-green-100";
                  } else if (i === selected) {
                    color = "border-red-500 bg-red-100";
                  } else {
                    color = "bg-gray-50";
                  }
                }

                return (
                  <button
                    key={i}
                    onClick={() => chooseAnswer(i)}
                    disabled={selected !== null}
                    className={`w-full rounded-lg border-2 border-de-black p-4 text-left font-semibold text-de-black transition ${color}`}
                  >
                    {String.fromCharCode(65 + i)}. {option}
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <div
                aria-live="polite"
                className={`mt-5 rounded-lg p-4 ${
                  selected === question.answer
                    ? "bg-green-50 text-green-800"
                    : "bg-red-50 text-red-800"
                }`}
              >
                <p className="font-bold">
                  {selected === question.answer
                    ? "✅ Richtig! Jawaban benar."
                    : "❌ Leider falsch. Jawaban belum tepat."}
                </p>

                <p className="mt-2">
                  {question.german}
                </p>

                <p className="mt-1 text-sm">
                  Artinya: {question.options[question.answer]}
                </p>
              </div>
            )}

            <button
              onClick={nextQuestion}
              disabled={selected === null}
              className="mt-6 w-full rounded-lg bg-de-black px-6 py-3 font-bold text-white hover:bg-de-red disabled:cursor-not-allowed disabled:opacity-40"
            >
              {index === currentQuestions.length - 1
                ? "Lihat Hasil"
                : "Soal Berikutnya →"}
            </button>

          </section>
        )}

      </div>
    </div>
  );
}
