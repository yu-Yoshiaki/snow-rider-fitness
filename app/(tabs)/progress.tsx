import { useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BorderRadius, CategoryColors, Colors, Spacing } from "@/constants/theme";
import { CategoryLabels, WorkoutCategory } from "@/data/workouts";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useProgress, WorkoutRecord } from "@/hooks/use-progress";

type TimeRange = "week" | "month" | "all";

const timeRangeOptions: { key: TimeRange; label: string }[] = [
  { key: "week", label: "今週" },
  { key: "month", label: "今月" },
  { key: "all", label: "すべて" },
];

export default function ProgressScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "dark"];
  const { records, stats, loading } = useProgress();
  const [selectedRange, setSelectedRange] = useState<TimeRange>("week");

  const filteredRecords = useMemo(() => {
    const now = new Date();
    let startDate: Date;

    switch (selectedRange) {
      case "week":
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case "month":
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      default:
        return records;
    }

    return records.filter((r) => new Date(r.completedAt) >= startDate);
  }, [records, selectedRange]);

  const categoryStats = useMemo(() => {
    const totals: Record<WorkoutCategory, number> = { core: 0, hip: 0, legs: 0 };
    filteredRecords.forEach((r) => {
      totals[r.category]++;
    });
    const total = filteredRecords.length || 1;
    return {
      core: { count: totals.core, percent: Math.round((totals.core / total) * 100) },
      hip: { count: totals.hip, percent: Math.round((totals.hip / total) * 100) },
      legs: { count: totals.legs, percent: Math.round((totals.legs / total) * 100) },
    };
  }, [filteredRecords]);

  const renderRecordItem = ({ item }: { item: WorkoutRecord }) => {
    const date = new Date(item.completedAt);
    const dateStr = `${date.getMonth() + 1}/${date.getDate()}`;
    const timeStr = `${date.getHours()}:${String(date.getMinutes()).padStart(2, "0")}`;
    const durationMin = Math.round(item.duration / 60);

    return (
      <View style={[styles.recordCard, { backgroundColor: colors.surface }]}>
        <View style={[styles.recordIcon, { backgroundColor: `${CategoryColors[item.category]}20` }]}>
          <View style={[styles.recordDot, { backgroundColor: CategoryColors[item.category] }]} />
        </View>
        <View style={styles.recordContent}>
          <ThemedText style={styles.recordName}>{item.workoutName}</ThemedText>
          <ThemedText style={[styles.recordMeta, { color: colors.textSecondary }]}>
            {dateStr} {timeStr} • {durationMin}分
          </ThemedText>
        </View>
        <View style={[styles.categoryBadge, { backgroundColor: CategoryColors[item.category] }]}>
          <ThemedText style={styles.categoryBadgeText}>
            {CategoryLabels[item.category].ja}
          </ThemedText>
        </View>
      </View>
    );
  };

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 20) }]}>
        <ThemedText type="title" style={styles.headerTitle}>
          進捗
        </ThemedText>
        <ThemedText style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
          トレーニングの記録を確認しよう
        </ThemedText>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
          <ThemedText style={styles.statEmoji}>🔥</ThemedText>
          <ThemedText style={[styles.statValue, { color: colors.tint }]}>
            {stats.currentStreak}
          </ThemedText>
          <ThemedText style={[styles.statLabel, { color: colors.textSecondary }]}>
            連続日数
          </ThemedText>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
          <ThemedText style={styles.statEmoji}>💪</ThemedText>
          <ThemedText style={[styles.statValue, { color: colors.tint }]}>
            {stats.totalWorkouts}
          </ThemedText>
          <ThemedText style={[styles.statLabel, { color: colors.textSecondary }]}>
            総トレーニング
          </ThemedText>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
          <ThemedText style={styles.statEmoji}>⏱️</ThemedText>
          <ThemedText style={[styles.statValue, { color: colors.tint }]}>
            {stats.totalMinutes}
          </ThemedText>
          <ThemedText style={[styles.statLabel, { color: colors.textSecondary }]}>
            総時間(分)
          </ThemedText>
        </View>
      </View>

      {/* Category Breakdown */}
      <View style={styles.section}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          カテゴリ別
        </ThemedText>
        <View style={[styles.breakdownCard, { backgroundColor: colors.surface }]}>
          {(["core", "hip", "legs"] as WorkoutCategory[]).map((category) => (
            <View key={category} style={styles.breakdownItem}>
              <View style={styles.breakdownHeader}>
                <View style={[styles.breakdownDot, { backgroundColor: CategoryColors[category] }]} />
                <ThemedText style={styles.breakdownLabel}>
                  {CategoryLabels[category].ja}
                </ThemedText>
                <ThemedText style={[styles.breakdownCount, { color: colors.textSecondary }]}>
                  {categoryStats[category].count}回
                </ThemedText>
              </View>
              <View style={[styles.progressBar, { backgroundColor: colors.surfaceElevated }]}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      backgroundColor: CategoryColors[category],
                      width: `${categoryStats[category].percent}%`,
                    },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Time Range Filter */}
      <View style={styles.filterContainer}>
        {timeRangeOptions.map((option) => {
          const isSelected = selectedRange === option.key;
          return (
            <Pressable
              key={option.key}
              onPress={() => setSelectedRange(option.key)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: isSelected ? colors.tint : colors.surface,
                  borderColor: isSelected ? colors.tint : colors.border,
                },
              ]}
            >
              <ThemedText
                style={[
                  styles.filterChipText,
                  { color: isSelected ? "#FFFFFF" : colors.text },
                ]}
              >
                {option.label}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>

      {/* History List */}
      <View style={styles.section}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          履歴
        </ThemedText>
        {filteredRecords.length === 0 ? (
          <View style={[styles.emptyState, { backgroundColor: colors.surface }]}>
            <ThemedText style={styles.emptyEmoji}>🏂</ThemedText>
            <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>
              まだトレーニング記録がありません
            </ThemedText>
            <ThemedText style={[styles.emptyHint, { color: colors.textSecondary }]}>
              トレーニングを完了すると記録されます
            </ThemedText>
          </View>
        ) : (
          <FlatList
            data={filteredRecords}
            renderItem={renderRecordItem}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
          />
        )}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: "bold",
    lineHeight: 40,
  },
  headerSubtitle: {
    fontSize: 16,
    marginTop: 4,
    lineHeight: 24,
  },
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  statCard: {
    flex: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: "center",
  },
  statEmoji: {
    fontSize: 24,
    marginBottom: Spacing.xs,
  },
  statValue: {
    fontSize: 28,
    fontWeight: "bold",
    lineHeight: 36,
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
  section: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    marginBottom: Spacing.sm,
    fontSize: 20,
    fontWeight: "600",
    lineHeight: 28,
  },
  breakdownCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  breakdownItem: {
    gap: Spacing.xs,
  },
  breakdownHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  breakdownDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  breakdownLabel: {
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
    lineHeight: 20,
  },
  breakdownCount: {
    fontSize: 14,
    lineHeight: 20,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  filterContainer: {
    flexDirection: "row",
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
    gap: Spacing.sm,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
  },
  listContent: {
    paddingBottom: Spacing.xxl,
  },
  recordCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.md,
  },
  recordIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  recordDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  recordContent: {
    flex: 1,
  },
  recordName: {
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 24,
  },
  recordMeta: {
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
  emptyState: {
    borderRadius: BorderRadius.md,
    padding: Spacing.xl,
    alignItems: "center",
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: Spacing.md,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: Spacing.xs,
    lineHeight: 24,
  },
  emptyHint: {
    fontSize: 14,
    lineHeight: 20,
  },
});
