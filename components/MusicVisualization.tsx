import React, { useEffect } from "react";
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from "react-native-reanimated";

export function MusicIcon() {
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, {
        duration: 15000,
        easing: Easing.linear,
      }),
      -1
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [
      {
        rotate: `${rotation.value}deg`,
      },
    ],
  }));

  return (
    <Animated.Text
      style={[
        {
          fontSize: 36,
        },
        style,
      ]}
    >
      🎵
    </Animated.Text>
  );
}

export function FloatingNote({ delay }: { delay: number }) {
  const y = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    setTimeout(() => {
      y.value = withRepeat(
        withSequence(
          withTiming(-80, {
            duration: 2500,
          }),
          withTiming(0, {
            duration: 0,
          })
        ),
        -1
      );

      opacity.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 400 }),
          withTiming(0, { duration: 2100 })
        ),
        -1
      );
    }, delay);
  }, [delay]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.Text
      style={[
        {
          position: "absolute",
          fontSize: 20,
        },
        style,
      ]}
    >
      ♪
    </Animated.Text>
  );
}

export function WaveBar({ delay }: { delay: number }) {
  const h = useSharedValue(8);

  useEffect(() => {
    setTimeout(() => {
      h.value = withRepeat(
        withSequence(
          withTiming(Math.random() * 40 + 15, { duration: 300 }),
          withTiming(8, {
            duration: 300,
          })
        ),
        -1,
        true
      );
    }, delay);
  }, [delay]);

  const style = useAnimatedStyle(() => ({
    height: h.value,
  }));

  return (
    <Animated.View
      style={[
        {
          width: 5,
          backgroundColor: "white",
          borderRadius: 10,
          marginHorizontal: 3,
        },
        style,
      ]}
    />
  );
}
