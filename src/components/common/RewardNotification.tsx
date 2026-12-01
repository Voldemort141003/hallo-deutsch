"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  dismissRewardNotification,
  getNotificationsServerSnapshot,
  getNotificationsSnapshot,
  subscribeNotifications,
} from "@/services/rewardNotificationStore";
import { RewardNotificationKind } from "@/types";

const kindStyles: Record<
  RewardNotificationKind,
  { container: string; badge: string; badgeText: string }
> = {
  xp: {
    container: "border-de-gold bg-de-black text-white",
    badge: "bg-de-gold text-de-black",
    badgeText: "XP",
  },
  achievement: {
    container: "border-de-black bg-de-gold text-de-black",
    badge: "bg-de-black text-de-gold",
    badgeText: "★",
  },
  rank: {
    container: "border-de-gold bg-de-red text-white",
    badge: "bg-white text-de-red",
    badgeText: "▲",
  },
};

export default function RewardNotification() {
  const items = useSyncExternalStore(
    subscribeNotifications,
    getNotificationsSnapshot,
    getNotificationsServerSnapshot
  );

  useEffect(() => {
    if (items.length === 0) return;

    const timers = items.map((item) =>
      window.setTimeout(() => {
        dismissRewardNotification(item.id);
      }, 5500)
    );

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [items]);

  if (items.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifikasi hadiah belajar"
      className="pointer-events-none fixed bottom-4 left-4 right-4 z-50 flex flex-col gap-2.5 sm:left-auto sm:right-5 sm:w-96"
    >
      {items.map((item) => {
        const style = kindStyles[item.kind];
        return (
          <div
            key={item.id}
            role="status"
            className={`reward-toast-enter pointer-events-auto flex items-start justify-between gap-3 rounded-2xl border-2 p-4 shadow-xl ${style.container}`}
          >
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-black ${style.badge}`}
              >
                {style.badgeText}
              </span>
              <div>
                <p className="text-sm font-extrabold leading-snug">
                  {item.title}
                </p>
                {item.subtitle && (
                  <p className="mt-0.5 text-xs font-medium opacity-90">
                    {item.subtitle}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => dismissRewardNotification(item.id)}
              aria-label="Tutup notifikasi"
              className="rounded-md px-1.5 py-0.5 text-xs font-bold opacity-75 transition hover:opacity-100"
            >
              ✕
            </button>
          </div>
        );
      })}
    </div>
  );
}
