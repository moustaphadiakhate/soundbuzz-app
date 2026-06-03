import { Audio } from "expo-av";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { ANIMATIONS } from "../types/animations";
import { LAYOUTS } from "../types/layouts";
import { LyricLine, MusicProject } from "../types/project";
import { THEMES } from "../types/themes";

interface ProjectEditorProps {
  project: MusicProject;
  onProjectChange: (project: MusicProject) => void;
  onPreview: () => void;
  onMapAudio: () => void;
}

export default function ProjectEditor({
  project,
  onProjectChange,
  onPreview,
  onMapAudio,
}: ProjectEditorProps) {
  const [editingLyricIndex, setEditingLyricIndex] = useState<number | null>(
    null
  );
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const soundRef = useRef<Audio.Sound | null>(null);
  const monitorInterval = useRef<NodeJS.Timeout | null>(null);

  // Cleanup du son au démontage
  useEffect(() => {
    return () => {
      // Cleanup synchrone pour React
      if (monitorInterval.current) {
        clearInterval(monitorInterval.current);
        monitorInterval.current = null;
      }
      if (soundRef.current) {
        soundRef.current.stopAsync().catch(() => {});
        soundRef.current.unloadAsync().catch(() => {});
        soundRef.current = null;
      }
    };
  }, []);

  async function cleanupSound() {
    if (monitorInterval.current) {
      clearInterval(monitorInterval.current);
      monitorInterval.current = null;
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
    setPlayingIndex(null);
  }

  // Wrapper pour nettoyer avant de changer de mode
  const handleGoToMapper = async () => {
    await cleanupSound();
    onMapAudio();
  };

  const handleGoToPreview = async () => {
    await cleanupSound();
    onPreview();
  };

  async function playLyricSegment(index: number) {
    // Si on clique sur la ligne en cours de lecture, arrêter
    if (playingIndex === index) {
      await cleanupSound();
      return;
    }

    // Vérifier qu'on a un fichier audio
    if (!project.audioUri) {
      Alert.alert("Pas d'audio", "Veuillez d'abord sélectionner un fichier audio");
      return;
    }

    const lyric = project.lyrics[index];
    
    try {
      // Nettoyer le son précédent
      await cleanupSound();

      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
      });

      // Charger et jouer le segment
      const { sound } = await Audio.Sound.createAsync(
        { uri: project.audioUri },
        { positionMillis: lyric.startTime * 1000 }
      );

      soundRef.current = sound;
      setPlayingIndex(index);

      await sound.playAsync();

      // Surveiller la position et arrêter à endTime
      monitorInterval.current = setInterval(async () => {
        try {
          const status = await sound.getStatusAsync();
          if (status.isLoaded) {
            const currentTime = status.positionMillis / 1000;
            if (currentTime >= lyric.endTime) {
              await cleanupSound();
            }
          }
        } catch (e) {
          console.log("Monitor error:", e);
        }
      }, 100);
    } catch (error) {
      console.error("Erreur lecture:", error);
      Alert.alert("Erreur", "Impossible de lire ce segment");
      await cleanupSound();
    }
  }

  const pickAudio = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "audio/*",
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        // Charger l'audio pour obtenir la durée
        try {
          await Audio.setAudioModeAsync({
            playsInSilentModeIOS: true,
          });

          const { sound } = await Audio.Sound.createAsync(
            { uri: result.assets[0].uri }
          );

          const status = await sound.getStatusAsync();
          const duration = status.isLoaded
            ? status.durationMillis! / 1000
            : 0;

          await sound.unloadAsync();

          onProjectChange({
            ...project,
            audioUri: result.assets[0].uri,
            audioFilename: result.assets[0].name,
            audioDuration: duration,
          });
        } catch (e) {
          console.log("Erreur obtention durée:", e);
          // Si on ne peut pas obtenir la durée, on continue quand même
          onProjectChange({
            ...project,
            audioUri: result.assets[0].uri,
            audioFilename: result.assets[0].name,
          });
        }
      }
    } catch (error) {
      Alert.alert("Erreur", "Impossible de sélectionner le fichier audio");
    }
  };

  const pickMedia = async () => {
    try {
      // Obtenir les dimensions de l'écran pour le ratio
      const { width, height } = Dimensions.get("window");
      const aspectRatio = [width, height] as [number, number];

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images", "videos"] as any, // Images ET vidéos
        allowsEditing: false, // Pas de crop, média complet
        quality: 1,
        aspect: aspectRatio, // Ratio de l'écran
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const isVideo = asset.type === "video" || asset.uri.match(/\.(mp4|mov|avi|mkv)$/i);
        
        if (isVideo) {
          onProjectChange({
            ...project,
            backgroundVideoUri: asset.uri,
            backgroundImageUri: undefined,
            backgroundMediaType: "video",
          });
        } else {
          onProjectChange({
            ...project,
            backgroundImageUri: asset.uri,
            backgroundVideoUri: undefined,
            backgroundMediaType: "image",
          });
        }
      }
    } catch (error) {
      Alert.alert("Erreur", "Impossible de sélectionner le média");
    }
  };

  const removeBackground = () => {
    onProjectChange({
      ...project,
      backgroundImageUri: undefined,
      backgroundVideoUri: undefined,
      backgroundMediaType: undefined,
    });
  };

  const addLyricLine = () => {
    const lastLyric = project.lyrics[project.lyrics.length - 1];
    const newStartTime = lastLyric ? lastLyric.endTime : 0;

    onProjectChange({
      ...project,
      lyrics: [
        ...project.lyrics,
        {
          text: "Nouvelle ligne",
          startTime: newStartTime,
          endTime: newStartTime + 3,
        },
      ],
    });
  };

  const updateLyricLine = (index: number, updates: Partial<LyricLine>) => {
    const newLyrics = [...project.lyrics];
    newLyrics[index] = { ...newLyrics[index], ...updates };
    onProjectChange({ ...project, lyrics: newLyrics });
  };

  const deleteLyricLine = (index: number) => {
    const newLyrics = project.lyrics.filter((_, i) => i !== index);
    onProjectChange({ ...project, lyrics: newLyrics });
  };

  // Convertir secondes en min:sec format
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Convertir min:sec en secondes
  const parseTime = (timeStr: string): number => {
    const parts = timeStr.split(":");
    if (parts.length === 2) {
      const mins = parseInt(parts[0]) || 0;
      const secs = parseInt(parts[1]) || 0;
      return mins * 60 + secs;
    }
    return parseFloat(timeStr) || 0;
  };

  const generateLyricsFromLandmarks = () => {
    if (project.landmarks.length === 0) {
      Alert.alert(
        "Aucun marqueur",
        "Mappez d'abord le son pour placer des marqueurs"
      );
      return;
    }

    const newLyrics: LyricLine[] = [];
    for (let i = 0; i < project.landmarks.length - 1; i++) {
      newLyrics.push({
        text: `Ligne ${i + 1}`,
        startTime: project.landmarks[i],
        endTime: project.landmarks[i + 1],
      });
    }

    // Dernière ligne jusqu'à la fin
    if (project.landmarks.length > 0) {
      const lastLandmark = project.landmarks[project.landmarks.length - 1];
      newLyrics.push({
        text: `Ligne ${project.landmarks.length}`,
        startTime: lastLandmark,
        endTime: project.playbackEnd,
      });
    }

    onProjectChange({ ...project, lyrics: newLyrics });
    Alert.alert(
      "Paroles générées",
      `${newLyrics.length} lignes créées depuis les marqueurs`
    );
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={0}
    >
      <View style={styles.header}>
        <Text style={styles.title}>✨ SoundBuzz Editor</Text>
        <TouchableOpacity style={styles.previewButton} onPress={handleGoToPreview}>
          <Text style={styles.previewButtonText}>▶️ Preview</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Section Audio */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🎵 Audio</Text>
            {project.audioDuration && (
              <Text style={styles.durationText}>
                ⏱️ {formatTime(project.audioDuration)}
              </Text>
            )}
          </View>
          <TouchableOpacity style={styles.button} onPress={pickAudio}>
            <Text style={styles.buttonText}>
              {project.audioFilename || "Sélectionner un MP3"}
            </Text>
          </TouchableOpacity>

          {project.audioUri && (
            <TouchableOpacity
              style={[styles.button, styles.mapButton]}
              onPress={handleGoToMapper}
            >
              <Text style={styles.mapButtonText}>
                🎯 Mapper le son ({project.landmarks.length} marqueurs)
              </Text>
            </TouchableOpacity>
          )}

          <View style={styles.row}>
            <View style={styles.timeInput}>
              <Text style={styles.label}>Début (min:sec)</Text>
              <TextInput
                style={styles.input}
                value={formatTime(project.playbackStart)}
                onChangeText={(text) =>
                  onProjectChange({
                    ...project,
                    playbackStart: parseTime(text),
                  })
                }
                placeholder="0:00"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.timeInput}>
              <Text style={styles.label}>Fin (min:sec)</Text>
              <TextInput
                style={styles.input}
                value={formatTime(project.playbackEnd)}
                onChangeText={(text) =>
                  onProjectChange({
                    ...project,
                    playbackEnd: parseTime(text),
                  })
                }
                placeholder="0:30"
                placeholderTextColor="#999"
              />
            </View>
          </View>
        </View>

        {/* Section Image/Vidéo */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {project.backgroundMediaType === "video" ? "🎬" : "🖼️"} Arrière-plan
          </Text>
          <TouchableOpacity style={styles.button} onPress={pickMedia}>
            <Text style={styles.buttonText}>
              {project.backgroundImageUri || project.backgroundVideoUri
                ? `Changer ${project.backgroundMediaType === "video" ? "la vidéo" : "l'image"}`
                : "Sélectionner image/vidéo"}
            </Text>
          </TouchableOpacity>
          
          {(project.backgroundImageUri || project.backgroundVideoUri) && (
            <TouchableOpacity 
              style={[styles.button, styles.removeButton]} 
              onPress={removeBackground}
            >
              <Text style={styles.removeButtonText}>
                ❌ Supprimer et utiliser l'arrière-plan par défaut
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Section Thème */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎨 Thème de Preview</Text>
          <View style={styles.themeGrid}>
            {Object.values(THEMES).map((theme) => (
              <TouchableOpacity
                key={theme.id}
                style={[
                  styles.themeCard,
                  project.theme === theme.id && styles.themeCardActive,
                ]}
                onPress={() =>
                  onProjectChange({ ...project, theme: theme.id })
                }
              >
                <Text style={styles.themeEmoji}>{theme.emoji}</Text>
                <Text style={styles.themeName}>{theme.name}</Text>
                <Text style={styles.themeDesc}>{theme.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Section Animation */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>✨ Animation des Paroles</Text>
          <View style={styles.themeGrid}>
            {Object.values(ANIMATIONS).map((anim) => (
              <TouchableOpacity
                key={anim.id}
                style={[
                  styles.themeCard,
                  project.animation === anim.id && styles.themeCardActive,
                ]}
                onPress={() =>
                  onProjectChange({ ...project, animation: anim.id })
                }
              >
                <Text style={styles.themeEmoji}>{anim.emoji}</Text>
                <Text style={styles.themeName}>{anim.name}</Text>
                <Text style={styles.themeDesc}>{anim.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Section Disposition */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📱 Disposition de l'Affichage</Text>
          <View style={styles.themeGrid}>
            {Object.values(LAYOUTS).map((layout) => (
              <TouchableOpacity
                key={layout.id}
                style={[
                  styles.themeCard,
                  project.layout === layout.id && styles.themeCardActive,
                ]}
                onPress={() =>
                  onProjectChange({ ...project, layout: layout.id })
                }
              >
                <Text style={styles.themeEmoji}>{layout.emoji}</Text>
                <Text style={styles.themeName}>{layout.name}</Text>
                <Text style={styles.themeDesc}>{layout.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Section Disposition */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📱 Disposition de l'Affichage</Text>
          <View style={styles.themeGrid}>
            {Object.values(LAYOUTS).map((layout) => (
              <TouchableOpacity
                key={layout.id}
                style={[
                  styles.themeCard,
                  project.layout === layout.id && styles.themeCardActive,
                ]}
                onPress={() =>
                  onProjectChange({ ...project, layout: layout.id })
                }
              >
                <Text style={styles.themeEmoji}>{layout.emoji}</Text>
                <Text style={styles.themeName}>{layout.name}</Text>
                <Text style={styles.themeDesc}>{layout.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Section Paroles */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>📝 Paroles</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={addLyricLine}
            >
              <Text style={styles.addButtonText}>+ Ajouter</Text>
            </TouchableOpacity>
          </View>

          {project.landmarks.length > 0 && (
            <TouchableOpacity
              style={styles.generateButton}
              onPress={generateLyricsFromLandmarks}
            >
              <Text style={styles.generateButtonText}>
                ⚡ Générer depuis les marqueurs ({project.landmarks.length})
              </Text>
            </TouchableOpacity>
          )}

          {project.lyrics.map((lyric, index) => (
            <View key={index} style={styles.lyricCard}>
              <View style={styles.lyricHeader}>
                <View style={styles.lyricHeaderLeft}>
                  <Text style={styles.lyricNumber}>#{index + 1}</Text>
                  <TouchableOpacity
                    onPress={() => playLyricSegment(index)}
                    style={[
                      styles.playSegmentButton,
                      playingIndex === index && styles.playSegmentButtonActive,
                    ]}
                  >
                    <Text style={styles.playSegmentButtonText}>
                      {playingIndex === index ? "⏸" : "▶️"}
                    </Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity
                  onPress={() => deleteLyricLine(index)}
                  style={styles.deleteButton}
                >
                  <Text style={styles.deleteButtonText}>🗑️</Text>
                </TouchableOpacity>
              </View>

              <TextInput
                style={styles.lyricTextInput}
                value={lyric.text}
                onChangeText={(text) =>
                  updateLyricLine(index, { text })
                }
                placeholder="Texte de la ligne"
                placeholderTextColor="#999"
                multiline
              />

              <View style={styles.row}>
                <View style={styles.timeInput}>
                  <Text style={styles.label}>Start (min:sec)</Text>
                  <TextInput
                    style={styles.input}
                    value={formatTime(lyric.startTime)}
                    onChangeText={(text) =>
                      updateLyricLine(index, {
                        startTime: parseTime(text),
                      })
                    }
                    placeholder="0:00"
                    placeholderTextColor="#999"
                  />
                </View>

                <View style={styles.timeInput}>
                  <Text style={styles.label}>End (min:sec)</Text>
                  <TextInput
                    style={styles.input}
                    value={formatTime(lyric.endTime)}
                    onChangeText={(text) =>
                      updateLyricLine(index, {
                        endTime: parseTime(text),
                      })
                    }
                    placeholder="0:03"
                    placeholderTextColor="#999"
                  />
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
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
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
  },
  previewButton: {
    backgroundColor: "#6C5CE7",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  previewButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#222",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 15,
  },
  durationText: {
    fontSize: 14,
    color: "#00D9A5",
    fontWeight: "600",
  },
  button: {
    backgroundColor: "#1a1a1a",
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#333",
    marginBottom: 10,
  },
  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 16,
  },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  timeInput: {
    flex: 1,
  },
  label: {
    color: "#999",
    fontSize: 12,
    marginBottom: 5,
  },
  input: {
    backgroundColor: "#1a1a1a",
    color: "#fff",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#333",
    fontSize: 16,
  },
  addButton: {
    backgroundColor: "#00D9A5",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 15,
  },
  addButtonText: {
    color: "#000",
    fontWeight: "bold",
    fontSize: 14,
  },
  mapButton: {
    backgroundColor: "#6C5CE7",
    marginTop: 10,
  },
  mapButtonText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "bold",
  },
  removeButton: {
    backgroundColor: "#FF6B6B",
    marginTop: 10,
  },
  removeButtonText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 14,
    fontWeight: "600",
  },
  generateButton: {
    backgroundColor: "#FF6B6B",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  generateButtonText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 14,
    fontWeight: "bold",
  },
  lyricCard: {
    backgroundColor: "#1a1a1a",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#333",
  },
  lyricHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  lyricHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  lyricNumber: {
    color: "#6C5CE7",
    fontWeight: "bold",
    fontSize: 14,
  },
  playSegmentButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#333",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#444",
  },
  playSegmentButtonActive: {
    backgroundColor: "#6C5CE7",
    borderColor: "#6C5CE7",
  },
  playSegmentButtonText: {
    fontSize: 14,
  },
  deleteButton: {
    padding: 5,
  },
  deleteButtonText: {
    fontSize: 18,
  },
  lyricTextInput: {
    backgroundColor: "#0a0a0a",
    color: "#fff",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#333",
    fontSize: 16,
    marginBottom: 10,
    minHeight: 50,
  },
  themeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  themeCard: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: "#1a1a1a",
    padding: 15,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#333",
    alignItems: "center",
  },
  themeCardActive: {
    borderColor: "#6C5CE7",
    backgroundColor: "#2a2a3a",
  },
  themeEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  themeName: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  themeDesc: {
    color: "#999",
    fontSize: 11,
    textAlign: "center",
  },
});
