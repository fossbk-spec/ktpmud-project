const VIETNAM_OFFSET_MS = 7 * 60 * 60 * 1000;

/**
 * Returns the current date (YYYY-MM-DD) and time (HH:mm) in Vietnam (UTC+7).
 */
export function getVietnamNowParts(now: Date = new Date()): {
  todayStr: string;
  nowHHMM: string;
} {
  const vnTime = new Date(now.getTime() + VIETNAM_OFFSET_MS);
  const year = vnTime.getUTCFullYear();
  const month = String(vnTime.getUTCMonth() + 1).padStart(2, "0");
  const day = String(vnTime.getUTCDate()).padStart(2, "0");
  const hours = String(vnTime.getUTCHours()).padStart(2, "0");
  const minutes = String(vnTime.getUTCMinutes()).padStart(2, "0");
  return {
    todayStr: `${year}-${month}-${day}`,
    nowHHMM: `${hours}:${minutes}`,
  };
}

/**
 * Checks whether a slot starting at `startTime` (HH:mm or HH:mm:ss) on `bookingDate` (YYYY-MM-DD)
 * has already started or passed in Vietnam time.
 */
export function isSlotInPast(
  bookingDate: string,
  startTime: string,
  now: Date = new Date(),
): boolean {
  const { todayStr, nowHHMM } = getVietnamNowParts(now);
  const normalizedStart = startTime.slice(0, 5);
  return (
    bookingDate < todayStr ||
    (bookingDate === todayStr && normalizedStart <= nowHHMM)
  );
}
