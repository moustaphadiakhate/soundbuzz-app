export type LayoutType = "centered" | "bottom" | "top" | "side" | "minimal" | "card" | "marquee" | "split";

export interface LayoutConfig {
  id: LayoutType;
  name: string;
  emoji: string;
  description: string;
}

export const LAYOUTS: Record<LayoutType, LayoutConfig> = {
  centered: {
    id: "centered",
    name: "Centré",
    emoji: "🎯",
    description: "Classic au centre",
  },
  bottom: {
    id: "bottom",
    name: "Bas",
    emoji: "⬇️",
    description: "Sous-titres style",
  },
  top: {
    id: "top",
    name: "Haut",
    emoji: "⬆️",
    description: "Titre en haut",
  },
  side: {
    id: "side",
    name: "Latéral",
    emoji: "↔️",
    description: "Côté vertical",
  },
  minimal: {
    id: "minimal",
    name: "Minimal",
    emoji: "▫️",
    description: "Juste les paroles",
  },
  card: {
    id: "card",
    name: "Carte",
    emoji: "🎴",
    description: "Encadré avec fond",
  },
  marquee: {
    id: "marquee",
    name: "Défilant",
    emoji: "📜",
    description: "Défilement horizontal",
  },
  split: {
    id: "split",
    name: "Split",
    emoji: "◧",
    description: "Séparé en 2 zones",
  },
};
