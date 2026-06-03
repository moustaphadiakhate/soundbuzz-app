import { Audio } from "expo-av";
import React, { useEffect, useRef, useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { MusicProject } from "../types/project";

interface AudioMapperProps {
  project: MusicProject;
  onLandmarksChange: (landmarks: number[]) => void;
  onBack: () => void;
}

export default function AudioMapper({
  project,
  onLandmarksChange,
  onBack,
}: AudioMapperProps) {
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [landmarks, setLandmarks] = useState<number[]>(project.landmarks || []);
  const playbackInterval = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    loadAudio();
    return () => {
      cleanup();
    };
  }, [project.audioUri]);

  async function cleanup() {
    if (playbackInterval.current) {
      clearInterval(playbackInterval.current);
      playbackInterval.current = null;
    }
    if (sound) {
      try {
        await sound.stopAsync();
        await sound.unloadAsync();
      } catch (e) {
        console.log("Cleanup error:", e);
      }
      setSound(null);
    }
    setIsPlaying(false);
  }

  async function loadAudio() {
    await cleanup();

    if (!project.audioUri) {
      Alert.alert("Erreur", "Veuillez d'abord sélectionner un fichier audio");
      return;
    }

    try {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
      });

      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: project.audioUri },
        { positionMillis: project.playbackStart * 1000 }
      );

      setSound(newSound);

      // Obtenir la durée
      const status = await newSound.getStatusAsync();
      if (status.isLoaded) {
        setDuration(status.durationMillis ? status.durationMillis / 1000 : 0);
      }
    } catch (error) {
      console.error("Erreur chargement audio:", error);
      Alert.alert("Erreur", "Impossible de charger le fichier audio");
    }
  }

  async function togglePlayPause() {
    if (!sound) return;

    try {
      const status = await sound.getStatusAsync();

      if (status.isLoaded) {
        if (isPlaying) {
          await sound.pauseAsync();
          setIsPlaying(false);
          if (playbackInterval.current) {
            clearInterval(playbackInterval.current);
          }
        } else {
          await sound.playAsync();
          setIsPlaying(true);
          monitorPlayback();
        }
      }
    } catch (error) {
      console.error("Erreur play/pause:", error);
    }
  }

  function monitorPlayback() {
    if (playbackInterval.current) {
      clearInterval(playbackInterval.current);
    }

    playbackInterval.current = setInterval(async () => {
      if (!sound) return;

      try {
        const status = await sound.getStatusAsync();

        if (status.isLoaded) {
          const time = status.positionMillis / 1000;
          setCurrentTime(time);

          // Boucler si on atteint la fin
          if (time >= project.playbackEnd) {
            await sound.setPositionAsync(project.playbackStart * 1000);
          }
        }
      } catch (error) {
        console.error("Erreur monitoring:", error);
      }
    }, 50);
  }

  function handleTapScreen() {
    if (!isPlaying) {
      Alert.alert(
        "Info",
        "Lancez la lecture avant de placer des marqueurs"
      );
      return;
    }

    // Ajouter le marqueur au temps actuel
    const newLandmarks = [...landmarks, currentTime].sort((a, b) => a - b);
    setLandmarks(newLandmarks);
    onLandmarksChange(newLandmarks);
  }

  function removeLandmark(index: number) {
    const newLandmarks = landmarks.filter((_, i) => i !== index);
    setLandmarks(newLandmarks);
    onLandmarksChange(newLandmarks);
  }

  function clearAllLandmarks() {
    Alert.alert(
      "Confirmation",
      "Supprimer tous les marqueurs ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: () => {
            setLandmarks([]);
            onLandmarksChange([]);
          },
        },
      ]
    );
  }

  function formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 10);
    return `${mins}:${secs.toString().padStart(2, "0")}.${ms}`;
  }

  async function handleBack() {
    // Arrêter et nettoyer le son avant de retourner
    await cleanup();
    onBack();
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.title}>🎯 Mapper le son</Text>
        <View style={{ width: 80 }} />
      </View>

      {/* Zone de tap principale */}
      <Pressable
        style={styles.tapArea}
        onPress={handleTapScreen}
      >
        <View style={styles.tapContent}>
          <Text style={styles.instruction}>
            {isPlaying
              ? "👆 Tapez pour placer un marqueur"
              : "▶️ Lancez la lecture puis tapez"}
          </Text>

          <Text style={styles.timer}>{formatTime(currentTime)}</Text>

          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${(currentTime / (project.playbackEnd || duration)) * 100}%`,
                },
              ]}
            />
            {/* Afficher les marqueurs sur la barre */}
            {landmarks.map((time, index) => (
              <View
                key={index}
                style={[
                  styles.landmarkMarker,
                  {
                    left: `${(time / (project.playbackEnd || duration)) * 100}%`,
                  },
                ]}
              >
                <View style={styles.flag}>
                  <Text style={styles.flagText}>🚩</Text>
                </View>
              </View>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.playButton, isPlaying && styles.pauseButton]}
            onPress={togglePlayPause}
          >
            <Text style={styles.playButtonText}>
              {isPlaying ? "⏸ Pause" : "▶️ Lecture"}
            </Text>
          </TouchableOpacity>
        </View>
      </Pressable>

      {/* Liste des marqueurs */}
      <View style={styles.landmarksSection}>
        <View style={styles.landmarksHeader}>
          <Text style={styles.landmarksTitle}>
            Marqueurs ({landmarks.length})
          </Text>
          {landmarks.length > 0 && (
            <TouchableOpacity
              onPress={clearAllLandmarks}
              style={styles.clearButton}
            >
              <Text style={styles.clearButtonText}>Tout effacer</Text>
            </TouchableOpacity>
          )}
        </View>

        <ScrollView style={styles.landmarksList}>
          {landmarks.length === 0 ? (
            <Text style={styles.emptyText}>
              Aucun marqueur. Tapez sur l'écran pendant la lecture pour en
              placer.
            </Text>
          ) : (
            landmarks.map((time, index) => (
              <View key={index} style={styles.landmarkItem}>
                <Text style={styles.landmarkNumber}>#{index + 1}</Text>
                <Text style={styles.landmarkTime}>{formatTime(time)}</Text>
                <Text style={styles.landmarkDuration}>
                  {index < landmarks.length - 1
                    ? `Δ ${formatTime(landmarks[index + 1] - time)}`
                    : ""}
                </Text>
                <TouchableOpacity
                  onPress={() => removeLandmark(index)}
                  style={styles.removeButton}
                >
                  <Text style={styles.removeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0a0a",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    paddingTop: 60,
    backgroundColor: "#111",
    borderBottomWidth: 1,
    borderBottomColor: "#222",
  },
  backButton: {
    padding: 10,
  },
  backButtonText: {
    color: "#6C5CE7",
    fontSize: 16,
    fontWeight: "bold",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  tapArea: {
    flex: 1,
    backgroundColor: "#111",
  },
  tapContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  instruction: {
    color: "#999",
    fontSize: 16,
    textAlign: "center",
    marginBottom: 40,
  },
  timer: {
    color: "#fff",
    fontSize: 56,
    fontWeight: "bold",
    marginBottom: 40,
    fontVariant: ["tabular-nums"],
  },
  progressBar: {
    width: "100%",
    height: 8,
    backgroundColor: "#222",
    borderRadius: 4,
    marginBottom: 40,
    position: "relative",
    overflow: "visible",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#6C5CE7",
    borderRadius: 4,
  },
  landmarkMarker: {
    position: "absolute",
    top: -20,
    transform: [{ translateX: -12 }],
  },
  flag: {
    width: 24,
    height: 24,
  },
  flagText: {
    fontSize: 20,
  },
  playButton: {
    backgroundColor: "#00D9A5",
    paddingHorizontal: 50,
    paddingVertical: 18,
    borderRadius: 30,
  },
  pauseButton: {
    backgroundColor: "#FF6B6B",
  },
  playButtonText: {
    color: "#000",
    fontSize: 20,
    fontWeight: "bold",
  },
  landmarksSection: {
    maxHeight: 250,
    backgroundColor: "#0a0a0a",
    borderTopWidth: 1,
    borderTopColor: "#222",
  },
  landmarksHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
    backgroundColor: "#111",
  },
  landmarksTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#FF6B6B",
    borderRadius: 12,
  },
  clearButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  landmarksList: {
    flex: 1,
  },
  emptyText: {
    color: "#666",
    textAlign: "center",
    padding: 30,
    fontSize: 14,
  },
  landmarkItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#222",
  },
  landmarkNumber: {
    color: "#6C5CE7",
    fontWeight: "bold",
    fontSize: 14,
    width: 40,
  },
  landmarkTime: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    flex: 1,
    fontVariant: ["tabular-nums"],
  },
  landmarkDuration: {
    color: "#999",
    fontSize: 12,
    marginRight: 15,
    fontVariant: ["tabular-nums"],
  },
  removeButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#333",
    justifyContent: "center",
    alignItems: "center",
  },
  removeButtonText: {
    color: "#fff",
    fontSize: 16,
  },
});
