import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Dimensions, ImageBackground, StyleSheet, Text, View } from "react-native";
import Animated, {
  BounceIn,
  BounceOut,
  FadeIn,
  FadeInDown,
  FadeInLeft,
  FadeOut,
  FadeOutRight,
  FadeOutUp,
  RotateInDownLeft,
  RotateOutUpRight,
  ZoomIn,
  ZoomOut,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming
} from "react-native-reanimated";
import { AnimationType } from "../types/animations";
import { LayoutType } from "../types/layouts";
import { THEMES, ThemeType } from "../types/themes";
import { FloatingNote, MusicIcon, WaveBar } from "./MusicVisualization";

const { width } = Dimensions.get("window");

interface ThemeRendererProps {
  theme: ThemeType;
  animation?: string;
  layout?: string;
  backgroundImage?: string;
  appName: string;
  showAppName?: boolean;
  currentLyric: string;
  audioFilename?: string;
  lyricKey: number;
}

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200";

export default function ThemeRenderer({
  theme,
  animation = "bounce",
  layout = "centered",
  backgroundImage,
  appName,
  showAppName = false,
  currentLyric,
  audioFilename,
  lyricKey,
}: ThemeRendererProps) {
  const themeConfig = THEMES[theme];
  const animationType = animation as AnimationType;
  const layoutType = layout as LayoutType;

  // Animations pour le thème Neon
  const neonPulse = useSharedValue(1);
  React.useEffect(() => {
    if (theme === "neon") {
      neonPulse.value = withRepeat(
        withSequence(
          withTiming(1.2, { duration: 800 }),
          withTiming(1, { duration: 800 })
        ),
        -1
      );
    }
  }, [theme]);

  const neonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: neonPulse.value }],
  }));

  // Sélection des animations selon le type
  const getAnimations = () => {
    switch (animationType) {
      case "bounce":
        return { entering: BounceIn, exiting: BounceOut };
      case "fade":
        return { entering: FadeIn, exiting: FadeOut };
      case "zoom":
        return { entering: ZoomIn, exiting: ZoomOut };
      case "slide":
        return { entering: FadeInLeft, exiting: FadeOutRight };
      case "rotate":
        return { entering: RotateInDownLeft, exiting: RotateOutUpRight };
      case "wave":
        return { entering: FadeInDown.springify(), exiting: FadeOutUp };
      default:
        return { entering: BounceIn, exiting: BounceOut };
    }
  };

  const animations = getAnimations();

  // Rendu du contenu selon le layout
  const renderLayoutContent = () => {
    switch (layoutType) {
      case "bottom":
        // Style sous-titres en bas
        return (
          <>
            {showAppName && (
              <Animated.Text
                entering={FadeIn.duration(200)}
                exiting={FadeOut.duration(200)}
                style={[styles.appName, { color: themeConfig.colors.text }]}
              >
                {appName}
              </Animated.Text>
            )}
            <View style={styles.bottomLayout}>
              <Animated.Text
                key={lyricKey}
                entering={animations.entering}
                exiting={animations.exiting}
                style={[
                  styles.bottomLyric,
                  {
                    color: themeConfig.colors.text,
                    backgroundColor: "rgba(0,0,0,0.75)",
                  },
                ]}
              >
                {currentLyric}
              </Animated.Text>
            </View>
          </>
        );

      case "top":
        // En haut comme un titre
        return (
          <>
            <View style={styles.topLayout}>
              {showAppName && (
                <Text style={[styles.appNameTop, { color: themeConfig.colors.text }]}>
                  {appName}
                </Text>
              )}
              <Animated.Text
                key={lyricKey}
                entering={animations.entering}
                exiting={animations.exiting}
                style={[styles.topLyric, { color: themeConfig.colors.text }]}
              >
                {currentLyric}
              </Animated.Text>
            </View>
            <View style={styles.bottomCorner}>
              <MusicIcon />
            </View>
          </>
        );

      case "side":
        // Vertical sur le côté
        return (
          <>
            {showAppName && (
              <Text style={[styles.appName, { color: themeConfig.colors.text }]}>
                {appName}
              </Text>
            )}
            <View style={styles.sideLayout}>
              <View style={styles.sideIconContainer}>
                <MusicIcon />
                <View style={styles.sideWaveform}>
                  {[...Array(8)].map((_, i) => (
                    <WaveBar key={i} delay={i * 100} />
                  ))}
                </View>
              </View>
              <Animated.Text
                key={lyricKey}
                entering={animations.entering}
                exiting={animations.exiting}
                style={[styles.sideLyric, { color: themeConfig.colors.text }]}
              >
                {currentLyric}
              </Animated.Text>
            </View>
          </>
        );

      case "minimal":
        // Juste les paroles, rien d'autre
        return (
          <View style={styles.minimalLayout}>
            <Animated.Text
              key={lyricKey}
              entering={animations.entering}
              exiting={animations.exiting}
              style={[styles.minimalLyric, { color: themeConfig.colors.text }]}
            >
              {currentLyric}
            </Animated.Text>
          </View>
        );

      case "card":
        // Dans une carte avec fond
        return (
          <>
            {showAppName && (
              <Text style={[styles.appName, { color: themeConfig.colors.text }]}>
                {appName}
              </Text>
            )}
            <View style={styles.cardLayout}>
              <View
                style={[
                  styles.cardContainer,
                  {
                    backgroundColor: `${themeConfig.colors.primary}dd`,
                    borderColor: themeConfig.colors.accent,
                  },
                ]}
              >
                <MusicIcon />
                <Animated.Text
                  key={lyricKey}
                  entering={animations.entering}
                  exiting={animations.exiting}
                  style={[styles.cardLyric, { color: themeConfig.colors.text }]}
                >
                  {currentLyric}
                </Animated.Text>
                <View style={styles.cardWaveform}>
                  {[...Array(10)].map((_, i) => (
                    <WaveBar key={i} delay={i * 100} />
                  ))}
                </View>
              </View>
            </View>
          </>
        );

      case "marquee":
        // Défilement horizontal
        return (
          <>
            {showAppName && (
              <Text style={[styles.appName, { color: themeConfig.colors.text }]}>
                {appName}
              </Text>
            )}
            <View style={styles.marqueeLayout}>
              <MusicIcon />
              <View style={styles.marqueeContainer}>
                <Animated.Text
                  key={lyricKey}
                  entering={FadeInLeft.duration(500)}
                  exiting={FadeOutRight.duration(500)}
                  style={[styles.marqueeLyric, { color: themeConfig.colors.text }]}
                >
                  {currentLyric}
                </Animated.Text>
              </View>
              <MusicIcon />
            </View>
          </>
        );

      case "split":
        // Divisé en 2 zones
        return (
          <>
            {showAppName && (
              <Text style={[styles.appName, { color: themeConfig.colors.text }]}>
                {appName}
              </Text>
            )}
            <View style={styles.splitLayout}>
              <View style={styles.splitTop}>
                <MusicIcon />
                <View style={styles.waveform}>
                  {[...Array(12)].map((_, i) => (
                    <WaveBar key={i} delay={i * 100} />
                  ))}
                </View>
              </View>
              <View style={styles.splitBottom}>
                <Animated.Text
                  key={lyricKey}
                  entering={animations.entering}
                  exiting={animations.exiting}
                  style={[styles.splitLyric, { color: themeConfig.colors.text }]}
                >
                  {currentLyric}
                </Animated.Text>
              </View>
            </View>
          </>
        );

      case "centered":
      default:
        // Layout classique centré
        return (
          <>
            {showAppName && (
              <Animated.Text
                entering={FadeIn.duration(200)}
                exiting={FadeOut.duration(200)}
                style={[styles.appName, { color: themeConfig.colors.text }]}
              >
                {appName}
              </Animated.Text>
            )}
            <View style={styles.floatingNotes}>
              <FloatingNote delay={0} />
              <FloatingNote delay={700} />
              <FloatingNote delay={1400} />
            </View>
            <View style={styles.content}>
              {theme === "neon" ? (
                <Animated.View style={neonStyle}>
                  <MusicIcon />
                </Animated.View>
              ) : (
                <MusicIcon />
              )}
              <Animated.Text
                key={lyricKey}
                entering={animations.entering}
                exiting={animations.exiting}
                style={[
                  styles.lyricText,
                  {
                    color: themeConfig.colors.text,
                    textShadowColor:
                      theme === "neon" ? themeConfig.colors.secondary : "#000",
                    fontSize: theme === "minimal" ? 32 : 48,
                    fontWeight: theme === "minimal" ? "300" : "bold",
                  },
                ]}
              >
                {currentLyric}
              </Animated.Text>
              <View style={styles.waveform}>
                {[...Array(12)].map((_, i) => (
                  <WaveBar key={i} delay={i * 100} />
                ))}
              </View>
              {audioFilename && (
                <Text
                  style={[
                    styles.audioInfo,
                    { color: themeConfig.colors.text, opacity: 0.7 },
                  ]}
                >
                  {audioFilename}
                </Text>
              )}
            </View>
            <Text
              style={[
                styles.date,
                {
                  color: themeConfig.colors.text,
                  opacity: theme === "minimal" ? 1 : 0.8,
                },
              ]}
            >
              {new Date().toLocaleDateString("fr-FR", {
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
            </Text>
          </>
        );
    }
  };

  // Rendu selon le thème
  const renderThemeContent = () => {
    const commonContent = renderLayoutContent();

    // Thèmes avec gradient
    if (themeConfig.gradient && (theme === "neon" || theme === "retro" || theme === "galaxy")) {
      return (
        <View style={styles.container}>
          <ImageBackground
            source={{ uri: backgroundImage || DEFAULT_IMAGE }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            blurRadius={theme === "galaxy" ? 10 : 0}
          />
          <LinearGradient
            colors={(themeConfig.gradient || ["#000", "#000"]) as any}
            style={StyleSheet.absoluteFill}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            locations={
              theme === "galaxy"
                ? [0, 0.3, 0.6, 1]
                : theme === "retro"
                ? [0, 0.5, 1]
                : [0, 0.5, 1]
            }
          >
            <View style={[styles.overlay, { backgroundColor: themeConfig.colors.overlay }]} />
            {commonContent}
          </LinearGradient>
        </View>
      );
    }

    // Thème minimal ou classic
    return (
      <ImageBackground
        source={{ uri: backgroundImage || DEFAULT_IMAGE }}
        style={styles.container}
        resizeMode="cover"
      >
        <View style={[styles.overlay, { backgroundColor: themeConfig.colors.overlay }]} />
        {commonContent}
      </ImageBackground>
    );
  };

  return renderThemeContent();
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  appName: {
    position: "absolute",
    top: 55,
    left: 65,
    fontSize: 18,
    fontWeight: "bold",
    opacity: 0.9,
    textShadowRadius: 10,
    letterSpacing: 1,
  },
  floatingNotes: {
    position: "absolute",
    top: 100,
    right: 30,
    gap: 15,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },
  lyricText: {
    marginTop: 40,
    marginBottom: 40,
    textAlign: "center",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 15,
  },
  waveform: {
    flexDirection: "row",
    gap: 8,
    alignItems: "flex-end",
    height: 60,
  },
  audioInfo: {
    marginTop: 20,
    fontSize: 12,
  },
  date: {
    position: "absolute",
    bottom: 30,
    alignSelf: "center",
    fontSize: 14,
    letterSpacing: 1,
  },
  // Bottom layout
  bottomLayout: {
    position: "absolute",
    bottom: 80,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  bottomLyric: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 8,
    overflow: "hidden",
  },
  // Top layout
  topLayout: {
    position: "absolute",
    top: 80,
    left: 65,
    right: 20,
  },
  appNameTop: {
    fontSize: 16,
    marginBottom: 10,
    opacity: 0.8,
  },
  topLyric: {
    fontSize: 36,
    fontWeight: "bold",
    lineHeight: 44,
  },
  bottomCorner: {
    position: "absolute",
    bottom: 40,
    right: 40,
  },
  // Side layout
  sideLayout: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  sideIconContainer: {
    alignItems: "center",
    marginRight: 30,
  },
  sideWaveform: {
    flexDirection: "row",
    gap: 6,
    alignItems: "flex-end",
    height: 50,
    marginTop: 20,
  },
  sideLyric: {
    flex: 1,
    fontSize: 32,
    fontWeight: "bold",
    lineHeight: 42,
  },
  // Minimal layout
  minimalLayout: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  minimalLyric: {
    fontSize: 42,
    fontWeight: "300",
    textAlign: "center",
    lineHeight: 54,
    letterSpacing: 2,
  },
  // Card layout
  cardLayout: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },
  cardContainer: {
    padding: 40,
    borderRadius: 20,
    borderWidth: 3,
    alignItems: "center",
    maxWidth: width * 0.85,
  },
  cardLyric: {
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 25,
    marginBottom: 25,
  },
  cardWaveform: {
    flexDirection: "row",
    gap: 6,
    alignItems: "flex-end",
    height: 50,
  },
  // Marquee layout
  marqueeLayout: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 40,
  },
  marqueeContainer: {
    flex: 1,
    marginHorizontal: 30,
    overflow: "hidden",
  },
  marqueeLyric: {
    fontSize: 38,
    fontWeight: "bold",
    textAlign: "center",
  },
  // Split layout
  splitLayout: {
    flex: 1,
  },
  splitTop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "rgba(255,255,255,0.2)",
  },
  splitBottom: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },
  splitLyric: {
    fontSize: 36,
    fontWeight: "bold",
    textAlign: "center",
  },
});

