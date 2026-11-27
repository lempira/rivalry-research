import type { TimelineEvent } from "./types";

export interface Hit {
  entity1: number;
  entity2: number;
}

// Base damage by how much the event matters to the rivalry.
const RELEVANCE_DAMAGE: Record<string, number> = {
  context: 4,
  parallel: 6,
  origin: 8,
  outcome: 8,
  escalation: 12,
  aftermath: 12,
  climax: 20,
};
const DEFAULT_DAMAGE = 6;

// The weaker fighter ends with this much health left.
const FINAL_HEALTH_FLOOR = 15;

// Events about a fighter's own fate hurt that fighter, not the opponent.
const SELF_INFLICTED = new Set(["death", "aftermath"]);

function rawHit(event: TimelineEvent): Hit {
  const amount = event.damage ?? RELEVANCE_DAMAGE[event.rivalry_relevance] ?? DEFAULT_DAMAGE;
  const target = event.target ?? defaultTarget(event);
  return {
    entity1: target === "entity1" || target === "both" ? amount : 0,
    entity2: target === "entity2" || target === "both" ? amount : 0,
  };
}

function defaultTarget(event: TimelineEvent): "entity1" | "entity2" | "both" {
  if (event.entity_id === "both") return "both";
  const self = event.entity_id === "entity1" ? "entity1" : "entity2";
  const other = self === "entity1" ? "entity2" : "entity1";
  const selfInflicted =
    SELF_INFLICTED.has(event.event_type) || SELF_INFLICTED.has(event.rivalry_relevance);
  return selfInflicted ? self : other;
}

/** Damage each event deals, scaled so the harder-hit fighter ends at the floor. */
export function computeHits(timeline: TimelineEvent[]): Hit[] {
  const hits = timeline.map(rawHit);
  const total1 = hits.reduce((sum, h) => sum + h.entity1, 0);
  const total2 = hits.reduce((sum, h) => sum + h.entity2, 0);
  const maxTotal = Math.max(total1, total2);
  const budget = 100 - FINAL_HEALTH_FLOOR;
  const scale = maxTotal > 0 ? budget / maxTotal : 0;
  return hits.map((h) => ({ entity1: h.entity1 * scale, entity2: h.entity2 * scale }));
}
