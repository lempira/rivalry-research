// Client-side fight state: health drops as timeline events scroll past.
import { gsap } from "gsap";

export type Fighter = "entity1" | "entity2";

export interface HealthChange {
  fighter: Fighter;
  health: number;
}

export const HEALTH_EVENT = "fight:health";

function applyHealth(fighter: Fighter, health: number, wasHit: boolean) {
  gsap.to(`#${fighter}-health`, { width: `${health}%`, duration: 0.4, ease: "power2.out" });
  if (wasHit) {
    gsap.fromTo(`#${fighter}-img`, { x: -6 }, { x: 0, duration: 0.35, ease: "elastic.out(1, 0.3)" });
  }
  window.dispatchEvent(new CustomEvent<HealthChange>(HEALTH_EVENT, { detail: { fighter, health } }));
}

// An event lands once its top scrolls above this fraction of the viewport.
const HIT_LINE = 0.7;

export function initHealthDrain() {
  const events = Array.from(document.querySelectorAll<HTMLElement>(".fight-event"));
  const health: Record<Fighter, number> = { entity1: 100, entity2: 100 };

  // Measured live: the shrinking hero header moves the timeline as you scroll.
  const update = () => {
    const line = window.innerHeight * HIT_LINE;
    const next: Record<Fighter, number> = { entity1: 100, entity2: 100 };
    for (const el of events) {
      if (el.getBoundingClientRect().top >= line) continue;
      next.entity1 -= Number(el.dataset.hit1 ?? 0);
      next.entity2 -= Number(el.dataset.hit2 ?? 0);
    }
    for (const fighter of ["entity1", "entity2"] as Fighter[]) {
      if (next[fighter] !== health[fighter]) {
        applyHealth(fighter, next[fighter], next[fighter] < health[fighter]);
        health[fighter] = next[fighter];
      }
    }
  };

  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; update(); });
  };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  update();
}
