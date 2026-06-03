export type AnimationType = "bounce" | "fade" | "zoom" | "slide" | "rotate" | "wave";

export interface AnimationConfig {
  id: AnimationType;
  name: string;
  emoji: string;
  description: string;
}

export const ANIMATIONS: Record<AnimationType, AnimationConfig> = {
  bounce: {
    id: "bounce",
    name: "Bounce",
    emoji: "🎾",
    description: "Effet rebondissant",
  },
  fade: {
    id: "fade",
    name: "Fade",
    emoji: "✨",
    description: "Fondu doux",
  },
  zoom: {
    id: "zoom",
    name: "Zoom",
    emoji: "🔍",
    description: "Zoom avant/arrière",
  },
  slide: {
    id: "slide",
    name: "Slide",
    emoji: "➡️",
    description: "Glissement latéral",
  },
  rotate: {
    id: "rotate",
    name: "Rotate",
    emoji: "🔄",
    description: "Rotation 3D",
  },
  wave: {
    id: "wave",
    name: "Wave",
    emoji: "🌊",
    description: "Effet vague",
  },
};
