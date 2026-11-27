// Client-side fight state: health drops as timeline events scroll past.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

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

export function initHealthDrain() {
  gsap.registerPlugin(ScrollTrigger);
  const events = Array.from(document.querySelectorAll<HTMLElement>(".fight-event"));
  const passed = new Set<HTMLElement>();
  const health: Record<Fighter, number> = { entity1: 100, entity2: 100 };

  const recompute = () => {
    const next: Record<Fighter, number> = { entity1: 100, entity2: 100 };
    for (const el of passed) {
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

  for (const el of events) {
    ScrollTrigger.create({
      trigger: el,
      start: "top 70%",
      onEnter: () => { passed.add(el); recompute(); },
      onLeaveBack: () => { passed.delete(el); recompute(); },
    });
  }
}
