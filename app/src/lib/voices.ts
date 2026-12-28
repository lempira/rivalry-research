import type { Entity, Quote, TimelineEvent } from "./types";

// Older analyses write attributed quotes as "Leopold Kronecker: 'scientific charlatan'".
const ATTRIBUTED = /^\s*([^:'"‘“]{2,80}):\s*['"‘“](.+?)['"’”]?\s*\.?\s*$/s;

function fighterFor(name: string, entity1: Entity, entity2: Entity): string {
  const norm = (s: string) => s.toLowerCase().trim();
  const surname = (s: string) => norm(s).split(/\s+/).pop() ?? "";
  for (const [key, entity] of [["entity1", entity1], ["entity2", entity2]] as const) {
    if (norm(name) === norm(entity.label) || norm(name) === surname(entity.label)) return key;
  }
  return name.trim();
}

/** The event's quotes with speakers, taken from `quotes` or converted from older `direct_quotes`. */
export function quotesFor(event: TimelineEvent, entity1: Entity, entity2: Entity): Quote[] {
  if (event.quotes) return event.quotes;
  return (event.direct_quotes ?? []).map((raw) => {
    const match = ATTRIBUTED.exec(raw);
    return match
      ? { text: match[2].trim(), speaker: fighterFor(match[1], entity1, entity2) }
      : { text: raw.trim(), speaker: "" };
  });
}

export function isFighter(speaker: string): speaker is "entity1" | "entity2" {
  return speaker === "entity1" || speaker === "entity2";
}
