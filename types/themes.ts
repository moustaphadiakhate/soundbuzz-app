export type ThemeType = "classic" | "neon" | "minimal" | "retro" | "galaxy";

export interface Theme {
  id: ThemeType;
  name: string;
  emoji: string;
  description: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    text: string;
    overlay: string;
  };
  gradient?: string[];
}

export const THEMES: Record<ThemeType, Theme> = {
  classic: {
    id: "classic",
    name: "Classic",
    emoji: "🎵",
    description: "Élégant et sobre",
    colors: {
      primary: "#1a1a1a",
      secondary: "#333",
      accent: "#6C5CE7",
      text: "#fff",
      overlay: "rgba(0,0,0,0.45)",
    },
  },
  neon: {
    id: "neon",
    name: "Neon",
    emoji: "⚡",
    description: "Cyberpunk vibrant",
    colors: {
      primary: "#0a0a0a",
      secondary: "#ff00ff",
      accent: "#00ffff",
      text: "#fff",
      overlay: "rgba(10,10,10,0.3)",
    },
    gradient: ["#ff00ff", "#00ffff", "#ff00ff"],
  },
  minimal: {
    id: "minimal",
    name: "Minimal",
    emoji: "⬜",
    description: "Simple et épuré",
    colors: {
      primary: "#ffffff",
      secondary: "#f5f5f5",
      accent: "#000000",
      text: "#000",
      overlay: "rgba(255,255,255,0.6)",
    },
  },
  retro: {
    id: "retro",
    name: "Retro",
    emoji: "🌅",
    description: "Vintage chaleureux",
    colors: {
      primary: "#2a1a0f",
      secondary: "#ff6b35",
      accent: "#f7931e",
      text: "#fff",
      overlay: "rgba(42,26,15,0.4)",
    },
    gradient: ["#ff6b35", "#f7931e", "#ffd700"],
  },
  galaxy: {
    id: "galaxy",
    name: "Galaxy",
    emoji: "🌌",
    description: "Cosmos mystérieux",
    colors: {
      primary: "#0f0f23",
      secondary: "#4a148c",
      accent: "#00bcd4",
      text: "#fff",
      overlay: "rgba(15,15,35,0.3)",
    },
    gradient: ["#0f0f23", "#4a148c", "#7b1fa2", "#00bcd4"],
  },
};
