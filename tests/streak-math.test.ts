import test from "node:test";
import assert from "node:assert/strict";
import {
  addDaysToDateString,
  computeStreakMetrics,
  DEFAULT_STREAK_TIMEZONE,
  getLocalDateString,
  isValidIanaTimeZone,
  resolveTimeZone,
} from "../src/services/streakMath.ts";

test("1. First valid activity creates streak of 1", () => {
  const summary = computeStreakMetrics(
    [
      {
        id: "1",
        activityDate: "2026-12-01",
        activityType: "lesson",
        timezone: "Asia/Jakarta",
        createdAt: "2026-12-01T10:00:00.000Z",
      },
    ],
    "2026-12-01",
    "Asia/Jakarta"
  );

  assert.equal(summary.currentStreak, 1);
  assert.equal(summary.longestStreak, 1);
  assert.equal(summary.todayActivityDone, true);
  assert.equal(summary.status, "completed_today");
});

test("2. Multiple activities on the same calendar day count as 1 streak day", () => {
  const summary = computeStreakMetrics(
    [
      {
        id: "1",
        activityDate: "2026-12-01",
        activityType: "lesson",
        timezone: "Asia/Jakarta",
        createdAt: "2026-12-01T02:00:00.000Z",
      },
      {
        id: "2",
        activityDate: "2026-12-01",
        activityType: "flashcard",
        timezone: "Asia/Jakarta",
        createdAt: "2026-12-01T05:00:00.000Z",
      },
      {
        id: "3",
        activityDate: "2026-12-01",
        activityType: "quiz",
        timezone: "Asia/Jakarta",
        createdAt: "2026-12-01T09:00:00.000Z",
      },
    ],
    "2026-12-01",
    "Asia/Jakarta"
  );

  assert.equal(summary.currentStreak, 1);
  assert.equal(summary.longestStreak, 1);
  assert.equal(summary.recentActivities.length, 1);
});

test("3. Consecutive calendar days increment current streak and update longest streak", () => {
  const summary = computeStreakMetrics(
    [
      {
        id: "1",
        activityDate: "2026-11-29",
        activityType: "lesson",
        timezone: "Asia/Jakarta",
        createdAt: "2026-11-29T08:00:00.000Z",
      },
      {
        id: "2",
        activityDate: "2026-11-30",
        activityType: "flashcard",
        timezone: "Asia/Jakarta",
        createdAt: "2026-11-30T08:00:00.000Z",
      },
      {
        id: "3",
        activityDate: "2026-12-01",
        activityType: "quiz",
        timezone: "Asia/Jakarta",
        createdAt: "2026-12-01T08:00:00.000Z",
      },
    ],
    "2026-12-01",
    "Asia/Jakarta"
  );

  assert.equal(summary.currentStreak, 3);
  assert.equal(summary.longestStreak, 3);
  assert.equal(summary.todayActivityDone, true);
  assert.equal(summary.status, "completed_today");
});

test("4 & 5. Missing one or more days breaks streak, next activity restarts at 1 while preserving longest streak", () => {
  // User had a 4-day streak Nov 25..Nov 28, missed Nov 29 & Nov 30, checks on Dec 1
  const brokenBeforeActivity = computeStreakMetrics(
    [
      { id: "a", activityDate: "2026-11-25", activityType: "lesson", timezone: "Asia/Jakarta", createdAt: "" },
      { id: "b", activityDate: "2026-11-26", activityType: "lesson", timezone: "Asia/Jakarta", createdAt: "" },
      { id: "c", activityDate: "2026-11-27", activityType: "lesson", timezone: "Asia/Jakarta", createdAt: "" },
      { id: "d", activityDate: "2026-11-28", activityType: "lesson", timezone: "Asia/Jakarta", createdAt: "" },
    ],
    "2026-12-01",
    "Asia/Jakarta"
  );

  assert.equal(brokenBeforeActivity.currentStreak, 0);
  assert.equal(brokenBeforeActivity.longestStreak, 4);
  assert.equal(brokenBeforeActivity.status, "broken");

  // User completes a valid activity on Dec 1 -> current streak restarts at 1, longest stays 4
  const restarted = computeStreakMetrics(
    [
      { id: "a", activityDate: "2026-11-25", activityType: "lesson", timezone: "Asia/Jakarta", createdAt: "" },
      { id: "b", activityDate: "2026-11-26", activityType: "lesson", timezone: "Asia/Jakarta", createdAt: "" },
      { id: "c", activityDate: "2026-11-27", activityType: "lesson", timezone: "Asia/Jakarta", createdAt: "" },
      { id: "d", activityDate: "2026-11-28", activityType: "lesson", timezone: "Asia/Jakarta", createdAt: "" },
      { id: "e", activityDate: "2026-12-01", activityType: "flashcard", timezone: "Asia/Jakarta", createdAt: "" },
    ],
    "2026-12-01",
    "Asia/Jakarta"
  );

  assert.equal(restarted.currentStreak, 1);
  assert.equal(restarted.longestStreak, 4);
  assert.equal(restarted.todayActivityDone, true);
  assert.equal(restarted.status, "completed_today");
});

test("6. Different user IANA timezones calculate distinct local calendar dates across UTC boundary", () => {
  // 2026-12-01T20:30:00Z -> Dec 2 03:30 in Asia/Jakarta (UTC+7), Dec 1 15:30 in America/New_York (EST UTC-5)
  const instant = new Date("2026-12-01T20:30:00.000Z");

  assert.equal(getLocalDateString(instant, "Asia/Jakarta"), "2026-12-02");
  assert.equal(getLocalDateString(instant, "America/New_York"), "2026-12-01");
  assert.equal(getLocalDateString(instant, "Europe/Berlin"), "2026-12-01");

  assert.equal(isValidIanaTimeZone("Europe/Berlin"), true);
  assert.equal(isValidIanaTimeZone("Invalid/Zone"), false);
  assert.equal(resolveTimeZone("Invalid/Zone"), DEFAULT_STREAK_TIMEZONE);
  assert.equal(addDaysToDateString("2026-11-30", 1), "2026-12-01");
});
