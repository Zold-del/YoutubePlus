import type { Tier } from "./types";
import { canAccess } from "./tier";

const quickCommentTemplates = {
  free: ["Super vidéo ! 🔥", "Merci pour le partage !"],
  plus: ["Analyse ultra claire 👌", "Toujours au top !"],
  premium: ["Chef d'œuvre audiovisuel ✨", "Production incroyable 🤯"]
};

export function getQuickComments(tier: Tier): string[] {
  const result = [...quickCommentTemplates.free];
  if (canAccess(tier, "plus")) {
    result.push(...quickCommentTemplates.plus);
  }
  if (canAccess(tier, "premium")) {
    result.push(...quickCommentTemplates.premium);
  }
  return result;
}
