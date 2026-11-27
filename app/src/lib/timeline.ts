import type { TimelineEvent } from "./types";

/**
 * Orders events by the first year in their date ("circa 1879-1884" sorts as 1879),
 * using the date text from that year on as a tie-breaker. An event with no year
 * keeps the sort position of the event before it in the file.
 */
export function sortTimeline(timeline: TimelineEvent[]): TimelineEvent[] {
  let previous = { year: -Infinity, rest: "" };
  const keyed = timeline.map((event, index) => {
    const match = /\d{4}/.exec(event.date);
    const key = match
      ? { year: Number(match[0]), rest: event.date.slice(match.index) }
      : previous;
    previous = key;
    return { event, key, index };
  });

  keyed.sort(
    (a, b) =>
      a.key.year - b.key.year ||
      a.key.rest.localeCompare(b.key.rest) ||
      a.index - b.index,
  );
  return keyed.map((k) => k.event);
}
