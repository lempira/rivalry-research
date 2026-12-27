// Hand-made fighter sprites, keyed by Wikidata ID, with the way each one faces.
interface FighterSprite {
  src: string;
  faces: "left" | "right";
}

const SPRITES: Record<string, FighterSprite> = {
  Q935: { src: "/fighters/Q935-newton.png", faces: "left" },
  Q9047: { src: "/fighters/Q9047-leibniz.png", faces: "right" },
};

/** The sprite for a fighter on the given side, mirrored if it would face away from the opponent. */
export function spriteFor(entityId: string, side: "left" | "right") {
  const sprite = SPRITES[entityId];
  if (!sprite) return undefined;
  const towardOpponent = side === "left" ? "right" : "left";
  return { src: sprite.src, mirror: sprite.faces !== towardOpponent };
}
