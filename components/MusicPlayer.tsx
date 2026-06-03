import { Audio, ResizeMode, Video } from "expo-av";
import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { MusicProject } from "../types/project";
import { ThemeType } from "../types/themes";
import ThemeRenderer from "./ThemeRenderer";

interface MusicPlayerProps {
  project: MusicProject;
  showAppName?: boolean;
}

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200";

export default function MusicPlayer({ project, showAppName = false }: MusicPlayerProps) {
  const [currentLyricIndex, setCurrentLyricIndex] = useState(0);
  const soundRef = useRef<Audio.Sound | null>(null);
  const videoRef = useRef<Video | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const playbackInterval = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    loadAndPlayAudio();
    
    return () => {
      // Cleanup SYNCHRONE et radical lors du démontage
      if (playbackInterval.current) {
        clearInterval(playbackInterval.current);
        playbackInterval.current = null;
      }
      
      if (soundRef.current) {
        // Ne pas attendre - exécuter de manière synchrone
        soundRef.current.stopAsync().catch(() => {});
        soundRef.current.unloadAsync().catch(() => {});
        soundRef.current = null;
      }
      
      setIsPlaying(false);
    };
  }, []); // Pas de dépendance pour éviter les rechargements

  async function cleanup() {
    if (playbackInterval.current) {
      clearInterval(playbackInterval.current);
      playbackInterval.current = null;
    }
    if (soundRef.current) {
      try {
        await soundRef.current.stopAsync();
        await soundRef.current.unloadAsync();
      } catch (e) {
        console.log("Cleanup error:", e);
      }
      soundRef.current = null;
    }
    setIsPlaying(false);
  }

  async function loadAndPlayAudio() {
    // Cleanup avant de charger un nouveau son
    await cleanup();

    try {
      if (project.audioUri) {
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
        });

        const { sound: newSound } = await Audio.Sound.createAsync(
          { uri: project.audioUri },
          { positionMillis: project.playbackStart * 1000 }
        );

        soundRef.current = newSound;
        
        // Jouer automatiquement
        await newSound.playAsync();
        setIsPlaying(true);

        // Surveiller la position de lecture
        monitorPlayback(newSound);
      } else {
        // Mode démo sans audio - changer les paroles automatiquement
        const interval = setInterval(() => {
          setCurrentLyricIndex((prev) => (prev + 1) % project.lyrics.length);
        }, 3000);
        playbackInterval.current = interval;
      }
    } catch (error) {
      console.error("Erreur lors du chargement de l'audio:", error);
    }
  }

  function monitorPlayback(audioSound: Audio.Sound) {
    if (playbackInterval.current) {
      clearInterval(playbackInterval.current);
    }

    playbackInterval.current = setInterval(async () => {
      try {
        const status = await audioSound.getStatusAsync();
        
        if (status.isLoaded) {
          const currentTime = status.positionMillis / 1000;

          // Vérifier si on a dépassé la fin de la portion
          if (currentTime >= project.playbackEnd) {
            await audioSound.setPositionAsync(project.playbackStart * 1000);
          }

          // Trouver la ligne de paroles actuelle
          const lyricIndex = project.lyrics.findIndex(
            (lyric) =>
              currentTime >= lyric.startTime && currentTime < lyric.endTime
          );

          if (lyricIndex !== -1 && lyricIndex !== currentLyricIndex) {
            setCurrentLyricIndex(lyricIndex);
          }
        }
      } catch (error) {
        console.error("Erreur monitoring:", error);
      }
    }, 100);
  }

  const currentLyric = project.lyrics[currentLyricIndex] || { text: "" };
  const backgroundImage = project.backgroundImageUri;
  const hasVideo = project.backgroundMediaType === "video" && project.backgroundVideoUri;
  const selectedTheme = (project.theme as ThemeType) || "classic";
  const selectedAnimation = project.animation || "bounce";
  const selectedLayout = project.layout || "centered";

  // Si vidéo en arrière-plan, l'afficher derrière le thème
  if (hasVideo) {
    return (
      <View style={styles.container}>
        <Video
          ref={videoRef}
          source={{ uri: project.backgroundVideoUri! }}
          style={StyleSheet.absoluteFill}
          resizeMode={ResizeMode.COVER}
          isLooping
          isMuted
          shouldPlay
        />
        <ThemeRenderer
          theme={selectedTheme}
          animation={selectedAnimation}
          layout={selectedLayout}
          backgroundImage={undefined}
          appName="Mybuzz-app"
          showAppName={showAppName}
          currentLyric={currentLyric.text}
          audioFilename={project.audioFilename}
          lyricKey={currentLyricIndex}
        />
      </View>
    );
  }

  // Sinon, afficher le thème avec l'image de fond
  return (
    <ThemeRenderer
      theme={selectedTheme}
      animation={selectedAnimation}
      layout={selectedLayout}
      backgroundImage={backgroundImage}
      appName="Mybuzz-app"
      showAppName={showAppName}
      currentLyric={currentLyric.text}
      audioFilename={project.audioFilename}
      lyricKey={currentLyricIndex}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
