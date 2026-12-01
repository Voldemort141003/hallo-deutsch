"use client";

import { useEffect, useSyncExternalStore } from "react";
import FlagStripe from "@/components/common/FlagStripe";
import RankEmblemImage from "@/components/presenters/RankEmblemImage";
import {
  dismissRankUpCelebration,
  getRankUpServerSnapshot,
  getRankUpSnapshot,
  subscribeRankUp,
} from "@/services/rewardNotificationStore";

export default function RankUpModal() {
  const celebration = useSyncExternalStore(
    subscribeRankUp,
    getRankUpSnapshot,
    getRankUpServerSnapshot
  );

  useEffect(() => {
    if (!celebration) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        dismissRankUpCelebration();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [celebration]);

  if (!celebration) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rank-up-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      onClick={dismissRankUpCelebration}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="rank-up-enter relative w-full max-w-md overflow-hidden rounded-3xl border-2 border-de-gold bg-de-black text-center text-white shadow-2xl"
      >
        <FlagStripe />

        {/* Efek Cahaya & Partikel Halus */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-10 mx-auto h-48 w-48 rounded-full bg-de-gold/20 blur-3xl"
        />
        <span
          aria-hidden="true"
          className="rank-particle-float pointer-events-none absolute left-10 top-20 h-2.5 w-2.5 rounded-full bg-de-gold"
        />
        <span
          aria-hidden="true"
          className="rank-particle-float pointer-events-none absolute right-12 top-24 h-2 w-2 rounded-full bg-de-red"
        />
        <span
          aria-hidden="true"
          className="rank-particle-float pointer-events-none absolute bottom-28 left-14 h-2 w-2 rounded-full bg-white/80"
        />
        <span
          aria-hidden="true"
          className="rank-particle-float pointer-events-none absolute bottom-32 right-14 h-2.5 w-2.5 rounded-full bg-de-gold/90"
        />

        <div className="relative p-7 sm:p-9">
          <p className="text-xs font-black uppercase tracking-[0.28em] text-de-gold">
            Selamat! Pencapaian Baru
          </p>
          <h2
            id="rank-up-title"
            className="mt-1.5 text-3xl font-black tracking-tight text-white sm:text-4xl"
          >
            RANK UP!
          </h2>

          <div className="rank-emblem-pop my-6 flex justify-center">
            <RankEmblemImage
              rank={celebration.rank}
              sizeClass="h-32 w-32 sm:h-36 sm:w-36"
              priority
            />
          </div>

          <p className="text-xs font-semibold text-gray-300">
            {celebration.fromRank} → {celebration.rank.name}
          </p>
          <p className="mt-1 text-2xl font-black text-de-gold">
            {celebration.rank.name}
          </p>
          <p className="mt-2 text-sm text-gray-300">
            {celebration.rank.tagline}
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-sm font-bold">
            <span className="text-gray-300">Total XP Terbaru:</span>
            <span className="text-de-gold">{celebration.totalXp} XP</span>
          </div>

          <div className="mt-7">
            <button
              type="button"
              onClick={dismissRankUpCelebration}
              className="w-full rounded-xl bg-de-red px-6 py-3 text-sm font-bold text-white transition hover:bg-de-red-dark"
            >
              Lanjutkan Belajar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
