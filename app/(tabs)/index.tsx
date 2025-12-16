import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BorderRadius, Colors, Spacing } from "@/constants/theme";
import { quickWorkout, workouts, CategoryLabels } from "@/data/workouts";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useProgress } from "@/hooks/use-progress";

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "dark"];
  const { stats, getTodayWorkouts, loading } = useProgress();
  const [todayCount, setTodayCount] = useState(0);

  // Pulse animation for quick start button
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    pulseScale.value = withRepeat(
      withTiming(1.05, { duration: 1500 }),
      -1,
      true
    );
  }, []);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  useEffect(() => {
    const today = getTodayWorkouts();
    setTodayCount(today.length);
  }, [getTodayWorkouts]);

  const handleQuickStart = useCallback(() => {
    router.push({
      pathname: "/workout/[id]",
      params: { id: quickWorkout.id },
    });
  }, [router]);

  const handleWorkoutPress = useCallback((workoutId: string) => {
    router.push({
      pathname: "/workout/[id]",
      params: { id: workoutId },
    });
  }, [router]);

  // Get recommended workouts (one from each category)
  const recommendedWorkouts = [
    workouts.find((w) => w.category === "core" && w.difficulty === 1),
    workouts.find((w) => w.category === "hip" && w.difficulty === 1),
    workouts.find((w) => w.category === "legs" && w.difficulty === 1),
  ].filter(Boolean);

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          { paddingTop: Math.max(insets.top, 20) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <ThemedText type="title" style={styles.headerTitle}>
            Snow Rider
          </ThemedText>
          <ThemedText style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            スノーボーダーのための筋トレ
          </ThemedText>
        </View>

        {/* Quick Start Card */}
        <Animated.View style={pulseStyle}>
          <Pressable onPress={handleQuickStart}>
            <LinearGradient
              colors={["#00D4FF", "#0099CC"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.quickStartCard}
            >
              <View style={styles.quickStartContent}>
                <View>
                  <ThemedText style={styles.quickStartTitle}>
                    クイックスタート
                  </ThemedText>
                  <ThemedText style={styles.quickStartSubtitle}>
                    5分間ウォームアップ
                  </ThemedText>
                </View>
                <View style={styles.quickStartIcon}>
                  <ThemedText style={styles.quickStartEmoji}>⚡</ThemedText>
                </View>
              </View>
              <ThemedText style={styles.quickStartHint}>
                タップして開始
              </ThemedText>
            </LinearGradient>
          </Pressable>
        </Animated.View>

        {/* Today's Stats */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            今日の進捗
          </ThemedText>
          <View style={styles.statsRow}>
            <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
              <ThemedText style={[styles.statValue, { color: colors.tint }]}>
                {todayCount}
              </ThemedText>
              <ThemedText style={[styles.statLabel, { color: colors.textSecondary }]}>
                完了
              </ThemedText>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
              <ThemedText style={[styles.statValue, { color: colors.tint }]}>
                {stats.currentStreak}
              </ThemedText>
              <ThemedText style={[styles.statLabel, { color: colors.textSecondary }]}>
                連続日数
              </ThemedText>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
              <ThemedText style={[styles.statValue, { color: colors.tint }]}>
                {stats.weeklyWorkouts}
              </ThemedText>
              <ThemedText style={[styles.statLabel, { color: colors.textSecondary }]}>
                今週
              </ThemedText>
            </View>
          </View>
        </View>

        {/* Recommended Workouts */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            おすすめトレーニング
          </ThemedText>
          {recommendedWorkouts.map((workout) => (
            <Pressable
              key={workout!.id}
              onPress={() => handleWorkoutPress(workout!.id)}
              style={({ pressed }) => [
                styles.workoutCard,
                { backgroundColor: colors.surface },
                pressed && styles.workoutCardPressed,
              ]}
            >
              <View style={styles.workoutCardContent}>
                <View style={styles.workoutIcon}>
                  <ThemedText style={styles.workoutEmoji}>{workout!.icon}</ThemedText>
                </View>
                <View style={styles.workoutInfo}>
                  <ThemedText style={styles.workoutName}>
                    {workout!.nameJa}
                  </ThemedText>
                  <ThemedText style={[styles.workoutMeta, { color: colors.textSecondary }]}>
                    {CategoryLabels[workout!.category].ja} • {workout!.duration}分
                  </ThemedText>
                </View>
                <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(workout!.category) }]}>
                  <ThemedText style={styles.categoryBadgeText}>
                    {CategoryLabels[workout!.category].ja}
                  </ThemedText>
                </View>
              </View>
            </Pressable>
          ))}
        </View>

        {/* Snowboard Tip */}
        <View style={[styles.tipCard, { backgroundColor: colors.surfaceElevated }]}>
          <ThemedText style={styles.tipEmoji}>🏂</ThemedText>
          <ThemedText style={[styles.tipText, { color: colors.textSecondary }]}>
            体幹と足の強化がスノーボードの上達に直結します。毎日少しずつトレーニングを続けましょう！
          </ThemedText>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </ThemedView>
  );
}

function getCategoryColor(category: string): string {
  switch (category) {
    case "core":
      return "#00D4FF";
    case "hip":
      return "#FF6B35";
    case "legs":
      return "#00C853";
    default:
      return "#00D4FF";
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.md,
  },
  header: {
    marginBottom: Spacing.lg,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: "bold",
    lineHeight: 40,
  },
  headerSubtitle: {
    fontSize: 16,
    lineHeight: 24,
    marginTop: 4,
  },
  quickStartCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  quickStartContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  quickStartTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFFFFF",
    lineHeight: 32,
  },
  quickStartSubtitle: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.8)",
    marginTop: 4,
    lineHeight: 24,
  },
  quickStartIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  quickStartEmoji: {
    fontSize: 28,
  },
  quickStartHint: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.7)",
    marginTop: Spacing.sm,
    lineHeight: 20,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
    fontSize: 20,
    fontWeight: "600",
    lineHeight: 28,
  },
  statsRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  statCard: {
    flex: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: "center",
  },
  statValue: {
    fontSize: 28,
    fontWeight: "bold",
    lineHeight: 36,
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
    lineHeight: 16,
  },
  workoutCard: {
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    overflow: "hidden",
  },
  workoutCardPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  workoutCardContent: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
  },
  workoutIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(0, 212, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  workoutEmoji: {
    fontSize: 24,
  },
  workoutInfo: {
    flex: 1,
  },
  workoutName: {
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 24,
  },
  workoutMeta: {
    fontSize: 14,
    marginTop: 2,
    lineHeight: 20,
  },
  categoryBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  categoryBadgeText: {
    fontSize: 12,
    color: "#FFFFFF",
    fontWeight: "600",
    lineHeight: 16,
  },
  tipCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  tipEmoji: {
    fontSize: 32,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
});
