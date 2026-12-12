/**
 * A read's answer kept for a period, for the routes anyone who can reach the
 * hub may ask without a token, where a caller asking in a loop would
 * otherwise read the store in a loop (the 2026-11-09 review's A7): `/health/ready`
 * and the rule `GET /discover` reports (ADR-0090). Requests that arrive together share
 * the read in flight, and the period runs from the read's answer, so a slow
 * store is not asked again while it is still answering. `read` settles its
 * own failures: a rejection would be kept like any answer.
 */
export function keptFor<T>(ms: number, now: () => number = Date.now): (read: () => Promise<T>) => Promise<T> {
  let kept: { until: number; answer: Promise<T> } | undefined;
  return (read) => {
    if (!kept || kept.until <= now()) {
      const answer = read();
      const mine = (kept = { until: Number.POSITIVE_INFINITY, answer });
      const settle = () => void (mine.until = now() + ms);
      answer.then(settle, settle);
    }
    return kept.answer;
  };
}
