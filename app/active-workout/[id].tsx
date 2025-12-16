import * as Haptics from "expo-haptics";
import { useKeepAwake } from "expo-keep-awake";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { Image } from "expo-image";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { BorderRadius, CategoryColors, Colors, Spacing } from "@/constants/theme";
import { Exercise, getWorkoutById } from "@/data/workouts";
import { getExerciseImage } from "@/data/exercise-images";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useProgress } from "@/hooks/use-progress";

type WorkoutPhase = "exercise" | "rest" | "completed";

export default function ActiveWorkoutScreen() {
  useKeepAwake();

  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "dark"];
  const { addRecord } = useProgress();

  const workout = getWorkoutById(id);

  const [currentSet, setCurrentSet] = useState(1);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [phase, setPhase] = useState<WorkoutPhase>("exercise");
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [totalElapsedTime, setTotalElapsedTime] = useState(0);
  const [repCount, setRepCount] = useState(0);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(Date.now());

  const progress = useSharedValue(1);

  const currentExercise = useMemo(() => {
    if (!workout) return null;
    return workout.exercises[currentExerciseIndex];
  }, [workout, currentExerciseIndex]);

  const nextExercise = useMemo(() => {
    if (!workout) return null;
    if (currentExerciseIndex < workout.exercises.length - 1) {
      return workout.exercises[currentExerciseIndex + 1];
    }
    return null;
  }, [workout, currentExerciseIndex]);

  // Initialize timer
  useEffect(() => {
    if (!currentExercise) return;

    if (phase === "exercise" && currentExercise.duration > 0) {
      setTimeRemaining(currentExercise.duration);
      progress.value = 1;
    } else if (phase === "rest" && currentExercise.restAfter > 0) {
      setTimeRemaining(currentExercise.restAfter);
      progress.value = 1;
    } else if (phase === "exercise" && currentExercise.reps > 0) {
      setRepCount(0);
    }
  }, [currentExercise, phase, progress]);

  // Timer logic
  useEffect(() => {
    if (isPaused || phase === "completed") {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    if (!currentExercise) return;

    const isTimeBased = phase === "exercise"
      ? currentExercise.duration > 0
      : currentExercise.restAfter > 0;

    if (!isTimeBased) return;

    const totalTime = phase === "exercise"
      ? currentExercise.duration
      : currentExercise.restAfter;

    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        const newTime = prev - 1;
        progress.value = withTiming(newTime / totalTime, { duration: 900 });

        if (newTime <= 3 && newTime > 0) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }

        if (newTime <= 0) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          handlePhaseComplete();
          return 0;
        }
        return newTime;
      });

      setTotalElapsedTime((prev) => prev + 1);
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isPaused, phase, currentExercise, progress]);

  const handlePhaseComplete = useCallback(() => {
    if (!workout || !currentExercise) return;

    if (phase === "exercise") {
      // Move to rest phase if there's rest time
      if (currentExercise.restAfter > 0) {
        setPhase("rest");
        return;
      }
    }

    // Move to next exercise or set
    if (currentExerciseIndex < workout.exercises.length - 1) {
      setCurrentExerciseIndex((prev) => prev + 1);
      setPhase("exercise");
    } else if (currentSet < workout.sets) {
      setCurrentSet((prev) => prev + 1);
      setCurrentExerciseIndex(0);
      setPhase("exercise");
    } else {
      // Workout completed
      setPhase("completed");
      handleWorkoutComplete();
    }
  }, [workout, currentExercise, currentExerciseIndex, currentSet, phase]);

  const handleRepComplete = useCallback(() => {
    if (!currentExercise) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const newRepCount = repCount + 1;
    setRepCount(newRepCount);

    if (newRepCount >= currentExercise.reps) {
      handlePhaseComplete();
    }
  }, [currentExercise, repCount, handlePhaseComplete]);

  const handleWorkoutComplete = useCallback(async () => {
    if (!workout) return;

    const duration = Math.round((Date.now() - startTimeRef.current) / 1000);

    await addRecord({
      workoutId: workout.id,
      workoutName: workout.nameJa,
      category: workout.category,
      duration,
    });

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [workout, addRecord]);

  const handlePauseResume = useCallback(() => {
    setIsPaused((prev) => !prev);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  const handleSkip = useCallback(() => {
    handlePhaseComplete();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [handlePhaseComplete]);

  const handleQuit = useCallback(() => {
    Alert.alert(
      "トレーニングを終了",
      "本当に終了しますか？進捗は保存されません。",
      [
        { text: "キャンセル", style: "cancel" },
        {
          text: "終了",
          style: "destructive",
          onPress: () => router.back(),
        },
      ]
    );
  }, [router]);

  const handleFinish = useCallback(() => {
    router.back();
  }, [router]);

  const progressStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
  }));

  if (!workout || !currentExercise) {
    return (
      <ThemedView style={[styles.container, styles.centered]}>
        <ThemedText>トレーニングが見つかりません</ThemedText>
      </ThemedView>
    );
  }

  const categoryColor = CategoryColors[workout.category];

  // Completed screen
  if (phase === "completed") {
    return (
      <ThemedView style={styles.container}>
        <View style={[styles.completedContainer, { paddingTop: Math.max(insets.top, 20) }]}>
          <ThemedText style={styles.completedEmoji}>🎉</ThemedText>
          <ThemedText type="title" style={styles.completedTitle}>
            お疲れ様でした！
          </ThemedText>
          <ThemedText style={[styles.completedSubtitle, { color: colors.textSecondary }]}>
            {workout.nameJa}を完了しました
          </ThemedText>

          <View style={[styles.completedStats, { backgroundColor: colors.surface }]}>
            <View style={styles.completedStatItem}>
              <ThemedText style={[styles.completedStatValue, { color: colors.tint }]}>
                {Math.floor(totalElapsedTime / 60)}:{String(totalElapsedTime % 60).padStart(2, "0")}
              </ThemedText>
              <ThemedText style={[styles.completedStatLabel, { color: colors.textSecondary }]}>
                トレーニング時間
              </ThemedText>
            </View>
            <View style={styles.completedStatItem}>
              <ThemedText style={[styles.completedStatValue, { color: colors.tint }]}>
                {workout.sets}
              </ThemedText>
              <ThemedText style={[styles.completedStatLabel, { color: colors.textSecondary }]}>
                セット完了
              </ThemedText>
            </View>
          </View>

          <Pressable
            onPress={handleFinish}
            style={({ pressed }) => [
              styles.finishButton,
              pressed && styles.finishButtonPressed,
            ]}
          >
            <LinearGradient
              colors={["#00D4FF", "#0099CC"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.finishButtonGradient}
            >
              <ThemedText style={styles.finishButtonText}>完了</ThemedText>
            </LinearGradient>
          </Pressable>
        </View>
      </ThemedView>
    );
  }

  const isTimeBased = phase === "exercise"
    ? currentExercise.duration > 0
    : true;

  const totalTime = phase === "exercise"
    ? currentExercise.duration
    : currentExercise.restAfter;

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 20) }]}>
        <Pressable onPress={handleQuit} style={styles.quitButton}>
          <IconSymbol name="xmark.circle.fill" size={32} color={colors.textSecondary} />
        </Pressable>
        <View style={styles.headerInfo}>
          <ThemedText style={[styles.setInfo, { color: colors.textSecondary }]}>
            セット {currentSet}/{workout.sets}
          </ThemedText>
          <ThemedText style={[styles.exerciseCount, { color: colors.textSecondary }]}>
            {currentExerciseIndex + 1}/{workout.exercises.length}
          </ThemedText>
        </View>
      </View>

      {/* Main content */}
      <View style={styles.mainContent}>
        {/* Phase indicator */}
        <View style={[styles.phaseIndicator, { backgroundColor: phase === "rest" ? colors.warning : categoryColor }]}>
          <ThemedText style={styles.phaseText}>
            {phase === "rest" ? "休憩" : "エクササイズ"}
          </ThemedText>
        </View>

        {/* Exercise name */}
        <ThemedText type="title" style={styles.exerciseName}>
          {phase === "rest" ? "休憩" : currentExercise.nameJa}
        </ThemedText>

        {/* Exercise illustration */}
        {phase === "exercise" && (
          <View style={styles.exerciseImageContainer}>
            <Image
              source={getExerciseImage(currentExercise.id)}
              style={styles.exerciseImage}
              contentFit="contain"
            />
          </View>
        )}

        {/* Timer or Rep counter */}
        {isTimeBased ? (
          <View style={styles.timerContainer}>
            <ProgressRing
              progress={timeRemaining / totalTime}
              size={200}
              strokeWidth={12}
              color={phase === "rest" ? colors.warning : categoryColor}
              backgroundColor={colors.surface}
            />
            <View style={styles.timerTextContainer}>
              <ThemedText style={styles.timerText}>
                {Math.floor(timeRemaining / 60)}:{String(timeRemaining % 60).padStart(2, "0")}
              </ThemedText>
            </View>
          </View>
        ) : (
          <View style={styles.repContainer}>
            <Pressable
              onPress={handleRepComplete}
              style={({ pressed }) => [
                styles.repButton,
                { backgroundColor: categoryColor },
                pressed && styles.repButtonPressed,
              ]}
            >
              <ThemedText style={styles.repCount}>
                {repCount}/{currentExercise.reps}
              </ThemedText>
              <ThemedText style={styles.repLabel}>タップでカウント</ThemedText>
            </Pressable>
          </View>
        )}

        {/* Description */}
        <ThemedText style={[styles.description, { color: colors.textSecondary }]}>
          {phase === "rest"
            ? "次のエクササイズに備えて休憩しましょう"
            : currentExercise.descriptionJa}
        </ThemedText>

        {/* Next exercise preview */}
        {nextExercise && phase === "exercise" && (
          <View style={[styles.nextPreview, { backgroundColor: colors.surface }]}>
            <ThemedText style={[styles.nextLabel, { color: colors.textSecondary }]}>
              次:
            </ThemedText>
            <ThemedText style={styles.nextName}>{nextExercise.nameJa}</ThemedText>
          </View>
        )}
      </View>

      {/* Controls */}
      <View style={[styles.controls, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Pressable
          onPress={handleSkip}
          style={[styles.controlButton, { backgroundColor: colors.surface }]}
        >
          <IconSymbol name="chevron.right" size={24} color={colors.text} />
          <ThemedText style={styles.controlButtonText}>スキップ</ThemedText>
        </Pressable>

        <Pressable
          onPress={handlePauseResume}
          style={[styles.mainControlButton, { backgroundColor: categoryColor }]}
        >
          <IconSymbol
            name={isPaused ? "play.fill" : "pause.fill"}
            size={32}
            color="#FFFFFF"
          />
        </Pressable>

        <Pressable
          onPress={handleQuit}
          style={[styles.controlButton, { backgroundColor: colors.surface }]}
        >
          <IconSymbol name="stop.fill" size={24} color={colors.error} />
          <ThemedText style={[styles.controlButtonText, { color: colors.error }]}>
            終了
          </ThemedText>
        </Pressable>
      </View>
    </ThemedView>
  );
}

// Progress Ring Component
function ProgressRing({
  progress,
  size,
  strokeWidth,
  color,
  backgroundColor,
}: {
  progress: number;
  size: number;
  strokeWidth: number;
  color: string;
  backgroundColor: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - progress * circumference;

  return (
    <Svg width={size} height={size}>
      <Circle
        stroke={backgroundColor}
        fill="none"
        cx={size / 2}
        cy={size / 2}
        r={radius}
        strokeWidth={strokeWidth}
      />
      <Circle
        stroke={color}
        fill="none"
        cx={size / 2}
        cy={size / 2}
        r={radius}
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        strokeLinecap="round"
        rotation="-90"
        origin={`${size / 2}, ${size / 2}`}
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
  },
  quitButton: {
    padding: Spacing.xs,
  },
  headerInfo: {
    alignItems: "flex-end",
  },
  setInfo: {
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 24,
  },
  exerciseCount: {
    fontSize: 14,
    lineHeight: 20,
  },
  mainContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.lg,
  },
  phaseIndicator: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.md,
  },
  phaseText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
  },
  exerciseName: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: Spacing.sm,
    lineHeight: 36,
  },
  exerciseImageContainer: {
    width: 160,
    height: 160,
    marginBottom: Spacing.md,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
  },
  exerciseImage: {
    width: "100%",
    height: "100%",
  },
  timerContainer: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.lg,
  },
  timerTextContainer: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  timerText: {
    fontSize: 48,
    fontWeight: "bold",
    lineHeight: 56,
  },
  repContainer: {
    marginBottom: Spacing.lg,
  },
  repButton: {
    width: 200,
    height: 200,
    borderRadius: 100,
    alignItems: "center",
    justifyContent: "center",
  },
  repButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.95 }],
  },
  repCount: {
    fontSize: 48,
    fontWeight: "bold",
    color: "#FFFFFF",
    lineHeight: 56,
  },
  repLabel: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.8)",
    marginTop: Spacing.xs,
    lineHeight: 20,
  },
  description: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: Spacing.lg,
    lineHeight: 24,
  },
  nextPreview: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  nextLabel: {
    fontSize: 14,
    lineHeight: 20,
  },
  nextName: {
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
  },
  controls: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    gap: Spacing.lg,
  },
  controlButton: {
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    minWidth: 80,
  },
  controlButtonText: {
    fontSize: 12,
    marginTop: 4,
    lineHeight: 16,
  },
  mainControlButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  completedContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.lg,
  },
  completedEmoji: {
    fontSize: 80,
    marginBottom: Spacing.lg,
  },
  completedTitle: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: Spacing.sm,
    lineHeight: 40,
  },
  completedSubtitle: {
    fontSize: 18,
    marginBottom: Spacing.xl,
    lineHeight: 26,
  },
  completedStats: {
    flexDirection: "row",
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
    gap: Spacing.xl,
  },
  completedStatItem: {
    alignItems: "center",
  },
  completedStatValue: {
    fontSize: 32,
    fontWeight: "bold",
    lineHeight: 40,
  },
  completedStatLabel: {
    fontSize: 14,
    marginTop: 4,
    lineHeight: 20,
  },
  finishButton: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    width: "100%",
  },
  finishButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  finishButtonGradient: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
  },
  finishButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
    lineHeight: 26,
  },
});
