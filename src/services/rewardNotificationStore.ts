import { RankUpCelebration, RewardNotificationItem } from "@/types";

const SERVER_EMPTY: RewardNotificationItem[] = [];
let notifications: RewardNotificationItem[] = [];
let rankUpCelebration: RankUpCelebration | null = null;
const listeners = new Set<() => void>();
const rankUpListeners = new Set<() => void>();

function notify(): void {
  listeners.forEach((listener) => listener());
}

function notifyRankUp(): void {
  rankUpListeners.forEach((listener) => listener());
}

export function getNotificationsServerSnapshot(): RewardNotificationItem[] {
  return SERVER_EMPTY;
}

export function getNotificationsSnapshot(): RewardNotificationItem[] {
  return notifications;
}

export function subscribeNotifications(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function pushRewardNotifications(items: RewardNotificationItem[]): void {
  if (items.length === 0) return;

  const existingIds = new Set(notifications.map((n) => n.id));
  const uniqueItems = items.filter((item) => !existingIds.has(item.id));
  if (uniqueItems.length === 0) return;

  notifications = [...notifications, ...uniqueItems].slice(-4);
  notify();
}

export function dismissRewardNotification(id: string): void {
  const next = notifications.filter((n) => n.id !== id);
  if (next.length === notifications.length) return;
  notifications = next;
  notify();
}

export function getRankUpServerSnapshot(): RankUpCelebration | null {
  return null;
}

export function getRankUpSnapshot(): RankUpCelebration | null {
  return rankUpCelebration;
}

export function subscribeRankUp(listener: () => void): () => void {
  rankUpListeners.add(listener);
  return () => {
    rankUpListeners.delete(listener);
  };
}

export function triggerRankUpCelebration(celebration: RankUpCelebration): void {
  if (rankUpCelebration?.id === celebration.id) return;
  rankUpCelebration = celebration;
  notifyRankUp();
}

export function dismissRankUpCelebration(): void {
  if (rankUpCelebration === null) return;
  rankUpCelebration = null;
  notifyRankUp();
}
