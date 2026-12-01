import RankEmblemImage from "@/components/presenters/RankEmblemImage";
import { RANK_TIERS } from "@/services/rankService";
import { RankStatus } from "@/types";

interface RankCardProps {
  status: RankStatus;
}

export default function RankCard({ status }: RankCardProps) {
  const { currentRank, nextRank } = status;

  return (
    <section
      aria-labelledby="rank-card-heading"
      className="rounded-xl border-2 border-de-black bg-[#FFFDF7] p-6 text-de-black shadow-[5px_5px_0_#111111] sm:p-7"
    >
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        {/* Identitas Rank Saat Ini + Emblem */}
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center justify-center rounded-xl border-2 border-de-black bg-de-black p-3 shadow-[3px_3px_0_#FFCE00]">
            <RankEmblemImage
              rank={currentRank}
              sizeClass="h-20 w-20 sm:h-24 sm:w-24"
              priority
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-de-black bg-de-gold px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-de-black">
                Rank {currentRank.level} dari {RANK_TIERS.length}
              </span>
              {status.isMaxRank && (
                <span className="rounded-md border border-de-black bg-emerald-200 px-2.5 py-0.5 text-xs font-extrabold text-emerald-950">
                  Rank Maksimum Tercapai
                </span>
              )}
            </div>

            <h2
              id="rank-card-heading"
              className="mt-2 text-2xl font-black text-de-black sm:text-3xl"
            >
              {currentRank.name}
            </h2>
            <p className="mt-1 max-w-md text-sm text-gray-700">
              {currentRank.tagline}
            </p>
          </div>
        </div>

        {/* Total XP & Target Rank Berikutnya */}
        <div className="rounded-xl border-2 border-de-black bg-white p-4 shadow-[3px_3px_0_#111111] sm:min-w-[330px]">
          <div className="flex items-baseline justify-between gap-4 border-b border-gray-200 pb-2.5">
            <span className="text-xs font-extrabold uppercase tracking-wider text-gray-600">
              Total XP Terkumpul
            </span>
            <span className="text-2xl font-black text-[#1D4ED8]">
              {status.totalXp} XP
            </span>
          </div>

          {nextRank ? (
            <>
              <div className="mt-3 flex items-center gap-3 rounded-lg border border-de-black bg-[#FAF7F0] p-2.5">
                <RankEmblemImage
                  rank={nextRank}
                  sizeClass="h-12 w-12"
                  locked
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                    Rank Berikutnya
                  </p>
                  <p className="truncate text-sm font-black text-de-black">
                    {nextRank.name}{" "}
                    <span className="text-xs font-bold text-[#1D4ED8]">
                      ({nextRank.minXp} XP)
                    </span>
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-xs font-bold">
                <span className="text-gray-700">
                  Progres ke {nextRank.name}
                </span>
                <span className="text-de-black">{status.progressPercent}%</span>
              </div>
              <div className="mt-1.5 h-3 w-full overflow-hidden rounded border border-de-black bg-gray-100">
                <div
                  className="h-full bg-de-gold transition-all duration-300"
                  style={{ width: `${status.progressPercent}%` }}
                />
              </div>
              <p className="mt-2 text-xs font-medium text-gray-700">
                Butuh{" "}
                <strong className="font-black text-de-red">
                  {status.xpNeededForNext} XP
                </strong>{" "}
                lagi untuk naik ke{" "}
                <strong className="font-black text-de-black">
                  {nextRank.name}
                </strong>
                .
              </p>
            </>
          ) : (
            <>
              <div className="mt-3 h-3 w-full overflow-hidden rounded border border-de-black bg-gray-100">
                <div className="h-full w-full bg-emerald-500" />
              </div>
              <p className="mt-2.5 text-xs font-bold text-emerald-800">
                Anda telah mencapai peringkat tertinggi: Deutschmeister!
              </p>
            </>
          )}
        </div>
      </div>

      {/* Tangga Semua 5 Rank */}
      <div className="mt-6 grid grid-cols-2 gap-3 border-t-2 border-de-black pt-5 sm:grid-cols-3 lg:grid-cols-5">
        {RANK_TIERS.map((tier) => {
          const reached = status.totalXp >= tier.minXp;
          const isCurrent = tier.level === currentRank.level;

          return (
            <div
              key={tier.level}
              className={`flex items-center gap-2.5 rounded-lg border-2 px-3 py-2.5 text-xs ${
                isCurrent
                  ? "border-de-black bg-de-gold font-bold text-de-black shadow-[2px_2px_0_#111111]"
                  : reached
                    ? "border-de-black bg-emerald-50 text-emerald-950"
                    : "border-gray-300 bg-white text-gray-500"
              }`}
            >
              <RankEmblemImage
                rank={tier}
                sizeClass="h-9 w-9"
                locked={!reached}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-extrabold">
                  {tier.level}. {tier.name}
                </p>
                <p className="text-[11px] font-semibold">
                  {tier.minXp} XP · {reached ? "Terbuka" : "Terkunci"}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
