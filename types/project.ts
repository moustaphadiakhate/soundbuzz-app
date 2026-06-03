export interface LyricLine {
  text: string;
  startTime: number; // en secondes
  endTime: number;   // en secondes
}

export interface MusicProject {
  audioUri?: string;
  audioFilename?: string;
  audioDuration?: number; // durée totale de l'audio (en secondes)
  playbackStart: number;  // début de la portion à jouer (en secondes)
  playbackEnd: number;    // fin de la portion à jouer (en secondes)
  backgroundImageUri?: string;
  backgroundVideoUri?: string; // vidéo de fond (muette)
  backgroundMediaType?: 'image' | 'video'; // type de média de fond
  theme?: string; // Thème de preview sélectionné (classic, neon, minimal, retro, galaxy)
  animation?: string; // Type d'animation pour les paroles (bounce, fade, zoom, slide, rotate, wave)
  layout?: string; // Disposition de l'affichage (centered, bottom, top, side, minimal, card, marquee, split)
  landmarks: number[];    // timestamps des marqueurs (en secondes)
  lyrics: LyricLine[];
}

export const DEFAULT_PROJECT: MusicProject = {
  playbackStart: 0,
  playbackEnd: 30,
  landmarks: [],
  theme: "classic",
  animation: "bounce",
  layout: "centered",
  lyrics: [
    { text: "Première ligne", startTime: 0, endTime: 3 },
    { text: "Deuxième ligne", startTime: 3, endTime: 6 },
    { text: "Troisième ligne", startTime: 6, endTime: 9 },
  ],
};
