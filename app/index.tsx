import { Audio } from "expo-av";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native";
import AudioMapper from "../components/AudioMapper";
import MusicPlayer from "../components/MusicPlayer";
import ProjectEditor from "../components/ProjectEditor";
import { DEFAULT_PROJECT, MusicProject } from "../types/project";

export default function App() {
  const [mode, setMode] = useState<"editor" | "mapper" | "preview">("editor");
  const [project, setProject] = useState<MusicProject>(DEFAULT_PROJECT);
  const previousMode = useRef<"editor" | "mapper" | "preview">("editor");
  const [showControls, setShowControls] = useState(false);
  const lastTap = useRef<number>(0);
  const hideControlsTimeout = useRef<NodeJS.Timeout | null>(null);

  // S'assurer que le son s'arrête quand on quitte le mode preview
  useEffect(() => {
    // Pas besoin de faire quoi que ce soit ici, le cleanup est géré dans MusicPlayer
    previousMode.current = mode;
  }, [mode]);

  const handleBackFromPreview = async () => {
    // Solution RADICALE : forcer l'arrêt de TOUS les sons
    try {
      await Audio.setIsEnabledAsync(false);
      await Audio.setIsEnabledAsync(true);
    } catch (e) {
      console.log("Force stop audio error:", e);
    }
    
    setMode("editor");
  };

  const handleBackFromMapper = async () => {
    // Force l'arrêt de tous les sons aussi
    try {
      await Audio.setIsEnabledAsync(false);
      await Audio.setIsEnabledAsync(true);
    } catch (e) {
      console.log("Force stop audio error:", e);
    }
    
    setMode("editor");
  };

  // Gestion du double tap
  const handleDoubleTap = () => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300; // ms

    console.log("Tap détecté!", now - lastTap.current, "ms depuis dernier tap");

    if (now - lastTap.current < DOUBLE_TAP_DELAY) {
      // Double tap détecté
      console.log("Double tap détecté! Affichage des contrôles");
      setShowControls(prev => !prev); // Toggle au lieu de toujours mettre à true
      
      // Si on affiche les contrôles, cacher automatiquement après 3 secondes
      if (!showControls) {
        if (hideControlsTimeout.current) {
          clearTimeout(hideControlsTimeout.current);
        }
        hideControlsTimeout.current = setTimeout(() => {
          console.log("Masquage automatique des contrôles");
          setShowControls(false);
        }, 3000);
      }
    }
    
    lastTap.current = now;
  };

  // Nettoyer le timeout au démontage
  useEffect(() => {
    return () => {
      if (hideControlsTimeout.current) {
        clearTimeout(hideControlsTimeout.current);
      }
    };
  }, []);

  // Réinitialiser showControls quand on entre en mode preview
  useEffect(() => {
    if (mode === "preview") {
      setShowControls(false);
    }
  }, [mode]);

  // Mode Mapper
  if (mode === "mapper") {
    return (
      <View style={{ flex: 1 }}>
        <StatusBar style="light" />
        <AudioMapper
          project={project}
          onLandmarksChange={(landmarks) => {
            setProject({ ...project, landmarks });
          }}
          onBack={handleBackFromMapper}
        />
      </View>
    );
  }

  // Mode Preview
  if (mode === "preview") {
    return (
      <TouchableWithoutFeedback onPress={handleDoubleTap}>
        <View style={{ flex: 1 }}>
          <StatusBar style="light" />
          {/* Forcer le démontage/remontage avec une clé */}
          <MusicPlayer 
            key="preview-player" 
            project={project} 
            showAppName={showControls}
          />
          
          {/* Bouton retour - toujours visible, petit, à gauche */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBackFromPreview}
          >
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
        </View>
      </TouchableWithoutFeedback>
    );
  }

  // Mode Editor (default)
  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="light" />
      <ProjectEditor
        project={project}
        onProjectChange={setProject}
        onPreview={() => setMode("preview")}
        onMapAudio={() => setMode("mapper")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  backButton: {
    position: "absolute",
    top: 50,
    left: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  backButtonText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
});