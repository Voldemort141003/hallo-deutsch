import FlagStripe from "./FlagStripe";

export default function Footer() {
  return (
    <footer className="border-t-2 border-de-black bg-de-black text-gray-300">
      <FlagStripe />
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-center text-sm sm:flex-row sm:text-left">
        <p className="font-semibold text-white">
          Hallo <span className="text-de-gold">Deutsch</span> · Platform Belajar
          Bahasa Jerman A1–A2
        </p>
        <p className="text-xs text-gray-400">
          © 2026 Muhammad Hafidz Zuliesky &amp; Elsa Hariska Mardatillah
        </p>
      </div>
    </footer>
  );
}
