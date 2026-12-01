import Image from "next/image";
import { RANK_GLOW_CLASSES } from "@/services/rankService";
import { RankTier } from "@/types";

interface RankEmblemImageProps {
  rank: RankTier;
  sizeClass?: string;
  locked?: boolean;
  priority?: boolean;
  className?: string;
}

export default function RankEmblemImage({
  rank,
  sizeClass = "h-20 w-20 sm:h-24 sm:w-24",
  locked = false,
  priority = false,
  className = "",
}: RankEmblemImageProps) {
  const glow = locked ? "" : RANK_GLOW_CLASSES[rank.name];

  return (
    <div
      className={`relative shrink-0 select-none ${sizeClass} ${className}`}
    >
      <Image
        src={rank.imagePath}
        alt={`Emblem Rank ${rank.level}: ${rank.name}`}
        width={256}
        height={256}
        priority={priority}
        className={`h-full w-full object-contain transition duration-300 ${glow} ${
          locked ? "opacity-55 grayscale" : ""
        }`}
      />
    </div>
  );
}
