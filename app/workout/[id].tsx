import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { BorderRadius, CategoryColors, Colors, DifficultyColors, Spacing } from "@/constants/theme";
import {
  CategoryLabels,
  DifficultyLabels,
  getWorkoutById,
} from "@/data/workouts";
import { getExerciseImage } from "@/data/exercise-images";
import { useColorScheme } from "@/hooks/use-color-scheme";

export default function WorkoutDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "dark"];

  const workout = getWorkoutById(id);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const handleStartWorkout = useCallback(() => {
    router.push({
      pathname: "/active-workout/[id]",
      params: { id },
    });
  }, [router, id]);

  if (!workout) {
    return (
      <ThemedView style={[styles.container, styles.centered]}>
        <ThemedText>トレーニングが見つかりません</ThemedText>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <ThemedText style={{ color: colors.tint }}>戻る</ThemedText>
        </Pressable>
      </ThemedView>
    );
  }

  const categoryColor = CategoryColors[workout.category];
  const difficultyColor = DifficultyColors[
    workout.difficulty === 1 ? "easy" : workout.difficulty === 2 ? "medium" : "hard"
  ];

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header with gradient */}
        <LinearGradient
          colors={[categoryColor, `${categoryColor}99`]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.headerGradient, { paddingTop: Math.max(insets.top, 20) }]}
        >
          {/* Back button */}
          <Pressable onPress={handleBack} style={styles.backButtonHeader}>
            <IconSymbol name="chevron.left" size={24} color="#FFFFFF" />
          </Pressable>

          <View style={styles.headerContent}>
            <ThemedText style={styles.workoutEmoji}>{workout.icon}</ThemedText>
            <ThemedText style={styles.workoutTitle}>{workout.nameJa}</ThemedText>
            <View style={styles.headerBadges}>
              <View style={styles.headerBadge}>
                <ThemedText style={styles.headerBadgeText}>
                  {CategoryLabels[workout.category].ja}
                </ThemedText>
              </View>
              <View style={[styles.headerBadge, { backgroundColor: `${difficultyColor}40` }]}>
                <ThemedText style={styles.headerBadgeText}>
                  {DifficultyLabels[workout.difficulty].ja}
                </ThemedText>
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* Content */}
        <View style={styles.content}>
          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={[styles.statBox, { backgroundColor: colors.surface }]}>
              <ThemedText style={[styles.statValue, { color: colors.tint }]}>
                {workout.duration}
              </ThemedText>
              <ThemedText style={[styles.statLabel, { color: colors.textSecondary }]}>
                分
              </ThemedText>
            </View>
            <View style={[styles.statBox, { backgroundColor: colors.surface }]}>
              <ThemedText style={[styles.statValue, { color: colors.tint }]}>
                {workout.sets}
              </ThemedText>
              <ThemedText style={[styles.statLabel, { color: colors.textSecondary }]}>
                セット
              </ThemedText>
            </View>
            <View style={[styles.statBox, { backgroundColor: colors.surface }]}>
              <ThemedText style={[styles.statValue, { color: colors.tint }]}>
                {workout.exercises.length}
              </ThemedText>
              <ThemedText style={[styles.statLabel, { color: colors.textSecondary }]}>
                種目
              </ThemedText>
            </View>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              概要
            </ThemedText>
            <ThemedText style={[styles.description, { color: colors.textSecondary }]}>
              {workout.descriptionJa}
            </ThemedText>
          </View>

          {/* Snowboard Benefit */}
          <View style={[styles.benefitCard, { backgroundColor: colors.surface }]}>
            <ThemedText style={styles.benefitEmoji}>🏂</ThemedText>
            <View style={styles.benefitContent}>
              <ThemedText style={styles.benefitTitle}>スノーボードへの効果</ThemedText>
              <ThemedText style={[styles.benefitText, { color: colors.textSecondary }]}>
                {workout.snowboardBenefitJa}
              </ThemedText>
            </View>
          </View>

          {/* Target Muscles */}
          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              ターゲット部位
            </ThemedText>
            <View style={styles.muscleChips}>
              {workout.targetMusclesJa.map((muscle, index) => (
                <View
                  key={index}
                  style={[styles.muscleChip, { backgroundColor: colors.surface }]}
                >
                  <ThemedText style={styles.muscleChipText}>{muscle}</ThemedText>
                </View>
              ))}
            </View>
          </View>

          {/* Exercises */}
          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              エクササイズ
            </ThemedText>
            {workout.exercises.map((exercise, index) => (
              <View
                key={exercise.id}
                style={[styles.exerciseCard, { backgroundColor: colors.surface }]}
              >
                <Image
                  source={getExerciseImage(exercise.id)}
                  style={styles.exerciseImage}
                  contentFit="cover"
                />
                <View style={styles.exerciseContent}>
                  <ThemedText style={styles.exerciseName}>{exercise.nameJa}</ThemedText>
                  <ThemedText style={[styles.exerciseDetail, { color: colors.textSecondary }]}>
                    {exercise.duration > 0
                      ? `${exercise.duration}秒`
                      : `${exercise.reps}回`}
                    {exercise.restAfter > 0 && ` • 休憩${exercise.restAfter}秒`}
                  </ThemedText>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Start Button */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Pressable
          onPress={handleStartWorkout}
          style={({ pressed }) => [
            styles.startButton,
            pressed && styles.startButtonPressed,
          ]}
        >
          <LinearGradient
            colors={["#00D4FF", "#0099CC"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.startButtonGradient}
          >
            <IconSymbol name="play.fill" size={24} color="#FFFFFF" />
            <ThemedText style={styles.startButtonText}>トレーニング開始</ThemedText>
          </LinearGradient>
        </Pressable>
      </View>
    </ThemedView>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  headerGradient: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  backButtonHeader: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  backButton: {
    marginTop: Spacing.md,
    padding: Spacing.md,
  },
  headerContent: {
    alignItems: "center",
  },
  workoutEmoji: {
    fontSize: 64,
    marginBottom: Spacing.sm,
  },
  workoutTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: Spacing.sm,
    lineHeight: 36,
  },
  headerBadges: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  headerBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  headerBadgeText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
  },
  content: {
    padding: Spacing.md,
  },
  statsContainer: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
    marginTop: -Spacing.xl,
  },
  statBox: {
    flex: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 28,
    fontWeight: "bold",
    lineHeight: 36,
  },
  statLabel: {
    fontSize: 14,
    marginTop: 2,
    lineHeight: 20,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    marginBottom: Spacing.sm,
    fontSize: 20,
    fontWeight: "600",
    lineHeight: 28,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
  },
  benefitCard: {
    flexDirection: "row",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg,
    gap: Spacing.md,
  },
  benefitEmoji: {
    fontSize: 32,
  },
  benefitContent: {
    flex: 1,
  },
  benefitTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
    lineHeight: 24,
  },
  benefitText: {
    fontSize: 14,
    lineHeight: 20,
  },
  muscleChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  muscleChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  muscleChipText: {
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
  },
  exerciseCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
  },
  exerciseImage: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.sm,
  },
  exerciseNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  exerciseNumberText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
    lineHeight: 20,
  },
  exerciseContent: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 24,
  },
  exerciseDetail: {
    fontSize: 14,
    marginTop: 2,
    lineHeight: 20,
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.md,
    backgroundColor: "transparent",
  },
  startButton: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  startButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  startButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  startButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
    lineHeight: 26,
  },
});
