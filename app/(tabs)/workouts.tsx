import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BorderRadius, CategoryColors, Colors, DifficultyColors, Spacing } from "@/constants/theme";
import {
  CategoryLabels,
  DifficultyLabels,
  Workout,
  WorkoutCategory,
  workouts,
} from "@/data/workouts";
import { useColorScheme } from "@/hooks/use-color-scheme";

type FilterCategory = "all" | WorkoutCategory;

const filterOptions: { key: FilterCategory; label: string }[] = [
  { key: "all", label: "すべて" },
  { key: "core", label: "体幹" },
  { key: "hip", label: "腰" },
  { key: "legs", label: "足" },
];

export default function WorkoutsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "dark"];
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>("all");

  const filteredWorkouts = selectedCategory === "all"
    ? workouts
    : workouts.filter((w) => w.category === selectedCategory);

  const handleWorkoutPress = useCallback((workoutId: string) => {
    router.push({
      pathname: "/workout/[id]",
      params: { id: workoutId },
    });
  }, [router]);

  const renderWorkoutCard = useCallback(({ item }: { item: Workout }) => {
    const categoryColor = CategoryColors[item.category];
    const difficultyColor = DifficultyColors[
      item.difficulty === 1 ? "easy" : item.difficulty === 2 ? "medium" : "hard"
    ];

    return (
      <Pressable
        onPress={() => handleWorkoutPress(item.id)}
        style={({ pressed }) => [
          styles.workoutCard,
          { backgroundColor: colors.surface },
          pressed && styles.workoutCardPressed,
        ]}
      >
        <View style={styles.cardHeader}>
          <View style={[styles.iconContainer, { backgroundColor: `${categoryColor}20` }]}>
            <ThemedText style={styles.workoutEmoji}>{item.icon}</ThemedText>
          </View>
          <View style={styles.badges}>
            <View style={[styles.difficultyBadge, { backgroundColor: `${difficultyColor}20` }]}>
              <View style={[styles.difficultyDot, { backgroundColor: difficultyColor }]} />
              <ThemedText style={[styles.difficultyText, { color: difficultyColor }]}>
                {DifficultyLabels[item.difficulty].ja}
              </ThemedText>
            </View>
          </View>
        </View>

        <ThemedText style={styles.workoutName}>{item.nameJa}</ThemedText>
        <ThemedText style={[styles.workoutDescription, { color: colors.textSecondary }]} numberOfLines={2}>
          {item.descriptionJa}
        </ThemedText>

        <View style={styles.cardFooter}>
          <View style={styles.metaItem}>
            <ThemedText style={[styles.metaIcon]}>⏱️</ThemedText>
            <ThemedText style={[styles.metaText, { color: colors.textSecondary }]}>
              {item.duration}分
            </ThemedText>
          </View>
          <View style={styles.metaItem}>
            <ThemedText style={[styles.metaIcon]}>🔄</ThemedText>
            <ThemedText style={[styles.metaText, { color: colors.textSecondary }]}>
              {item.sets}セット
            </ThemedText>
          </View>
          <View style={[styles.categoryTag, { backgroundColor: categoryColor }]}>
            <ThemedText style={styles.categoryTagText}>
              {CategoryLabels[item.category].ja}
            </ThemedText>
          </View>
        </View>

        <View style={[styles.benefitContainer, { backgroundColor: colors.surfaceElevated }]}>
          <ThemedText style={styles.benefitIcon}>🏂</ThemedText>
          <ThemedText style={[styles.benefitText, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.snowboardBenefitJa}
          </ThemedText>
        </View>
      </Pressable>
    );
  }, [colors, handleWorkoutPress]);

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 20) }]}>
        <ThemedText type="title" style={styles.headerTitle}>
          トレーニング
        </ThemedText>
        <ThemedText style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
          カテゴリを選んでトレーニングを始めよう
        </ThemedText>
      </View>

      {/* Category Filter */}
      <View style={styles.filterContainer}>
        {filterOptions.map((option) => {
          const isSelected = selectedCategory === option.key;
          return (
            <Pressable
              key={option.key}
              onPress={() => setSelectedCategory(option.key)}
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

      {/* Workout List */}
      <FlatList
        data={filteredWorkouts}
        renderItem={renderWorkoutCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.md }} />}
      />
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
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  workoutCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
  },
  workoutCardPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.sm,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  workoutEmoji: {
    fontSize: 24,
  },
  badges: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  difficultyBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
    gap: 4,
  },
  difficultyDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 16,
  },
  workoutName: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
    lineHeight: 26,
  },
  workoutDescription: {
    fontSize: 14,
    marginBottom: Spacing.sm,
    lineHeight: 20,
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaIcon: {
    fontSize: 14,
  },
  metaText: {
    fontSize: 14,
    lineHeight: 20,
  },
  categoryTag: {
    marginLeft: "auto",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  categoryTagText: {
    fontSize: 12,
    color: "#FFFFFF",
    fontWeight: "600",
    lineHeight: 16,
  },
  benefitContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
  },
  benefitIcon: {
    fontSize: 16,
  },
  benefitText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
  },
});
