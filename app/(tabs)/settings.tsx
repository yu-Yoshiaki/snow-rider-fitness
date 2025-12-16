import { useCallback, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { BorderRadius, Colors, Spacing } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useProgress } from "@/hooks/use-progress";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "dark"];
  const { clearAllRecords, stats } = useProgress();

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hapticEnabled, setHapticEnabled] = useState(true);
  const [restTimerEnabled, setRestTimerEnabled] = useState(true);

  const handleClearData = useCallback(() => {
    Alert.alert(
      "データを削除",
      "すべてのトレーニング記録を削除しますか？この操作は取り消せません。",
      [
        { text: "キャンセル", style: "cancel" },
        {
          text: "削除",
          style: "destructive",
          onPress: async () => {
            await clearAllRecords();
            Alert.alert("完了", "すべてのデータを削除しました");
          },
        },
      ]
    );
  }, [clearAllRecords]);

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
        <View style={styles.header}>
          <ThemedText type="title" style={styles.headerTitle}>
            設定
          </ThemedText>
        </View>

        {/* App Info */}
        <View style={styles.section}>
          <View style={[styles.appInfoCard, { backgroundColor: colors.surface }]}>
            <View style={styles.appIcon}>
              <ThemedText style={styles.appIconEmoji}>🏂</ThemedText>
            </View>
            <View style={styles.appInfoContent}>
              <ThemedText style={styles.appName}>Snow Rider Fitness</ThemedText>
              <ThemedText style={[styles.appVersion, { color: colors.textSecondary }]}>
                バージョン 1.0.0
              </ThemedText>
            </View>
          </View>
        </View>

        {/* Workout Settings */}
        <View style={styles.section}>
          <ThemedText style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            トレーニング設定
          </ThemedText>
          <View style={[styles.settingsCard, { backgroundColor: colors.surface }]}>
            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <ThemedText style={styles.settingLabel}>サウンド</ThemedText>
                <ThemedText style={[styles.settingDescription, { color: colors.textSecondary }]}>
                  タイマー終了時の音声
                </ThemedText>
              </View>
              <Switch
                value={soundEnabled}
                onValueChange={setSoundEnabled}
                trackColor={{ false: colors.border, true: colors.tint }}
                thumbColor="#FFFFFF"
              />
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <ThemedText style={styles.settingLabel}>触覚フィードバック</ThemedText>
                <ThemedText style={[styles.settingDescription, { color: colors.textSecondary }]}>
                  操作時の振動
                </ThemedText>
              </View>
              <Switch
                value={hapticEnabled}
                onValueChange={setHapticEnabled}
                trackColor={{ false: colors.border, true: colors.tint }}
                thumbColor="#FFFFFF"
              />
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <ThemedText style={styles.settingLabel}>休憩タイマー</ThemedText>
                <ThemedText style={[styles.settingDescription, { color: colors.textSecondary }]}>
                  セット間の休憩時間を表示
                </ThemedText>
              </View>
              <Switch
                value={restTimerEnabled}
                onValueChange={setRestTimerEnabled}
                trackColor={{ false: colors.border, true: colors.tint }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </View>

        {/* Statistics */}
        <View style={styles.section}>
          <ThemedText style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            統計
          </ThemedText>
          <View style={[styles.settingsCard, { backgroundColor: colors.surface }]}>
            <View style={styles.statItem}>
              <ThemedText style={styles.statLabel}>総トレーニング数</ThemedText>
              <ThemedText style={[styles.statValue, { color: colors.tint }]}>
                {stats.totalWorkouts}回
              </ThemedText>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.statItem}>
              <ThemedText style={styles.statLabel}>総トレーニング時間</ThemedText>
              <ThemedText style={[styles.statValue, { color: colors.tint }]}>
                {stats.totalMinutes}分
              </ThemedText>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.statItem}>
              <ThemedText style={styles.statLabel}>最長連続日数</ThemedText>
              <ThemedText style={[styles.statValue, { color: colors.tint }]}>
                {stats.longestStreak}日
              </ThemedText>
            </View>
          </View>
        </View>

        {/* Data Management */}
        <View style={styles.section}>
          <ThemedText style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            データ管理
          </ThemedText>
          <Pressable
            onPress={handleClearData}
            style={({ pressed }) => [
              styles.dangerButton,
              { backgroundColor: colors.surface },
              pressed && styles.dangerButtonPressed,
            ]}
          >
            <IconSymbol name="trash.fill" size={20} color={colors.error} />
            <ThemedText style={[styles.dangerButtonText, { color: colors.error }]}>
              すべてのデータを削除
            </ThemedText>
          </Pressable>
        </View>

        {/* About */}
        <View style={styles.section}>
          <ThemedText style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            このアプリについて
          </ThemedText>
          <View style={[styles.aboutCard, { backgroundColor: colors.surface }]}>
            <ThemedText style={styles.aboutEmoji}>🏔️</ThemedText>
            <ThemedText style={[styles.aboutText, { color: colors.textSecondary }]}>
              Snow Rider Fitnessは、スノーボーダーのパフォーマンス向上を目的とした筋トレアプリです。
              体幹・腰・足を中心としたトレーニングで、ゲレンデでのパフォーマンスを最大限に引き出しましょう。
            </ThemedText>
          </View>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </ThemedView>
  );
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
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    textTransform: "uppercase",
    marginBottom: Spacing.sm,
    marginLeft: Spacing.xs,
    lineHeight: 20,
  },
  appInfoCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.md,
  },
  appIcon: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.md,
    backgroundColor: "rgba(0, 212, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  appIconEmoji: {
    fontSize: 32,
  },
  appInfoContent: {
    flex: 1,
  },
  appName: {
    fontSize: 18,
    fontWeight: "bold",
    lineHeight: 26,
  },
  appVersion: {
    fontSize: 14,
    marginTop: 2,
    lineHeight: 20,
  },
  settingsCard: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.md,
  },
  settingInfo: {
    flex: 1,
    marginRight: Spacing.md,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: "500",
    lineHeight: 24,
  },
  settingDescription: {
    fontSize: 14,
    marginTop: 2,
    lineHeight: 20,
  },
  divider: {
    height: 1,
    marginHorizontal: Spacing.md,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.md,
  },
  statLabel: {
    fontSize: 16,
    lineHeight: 24,
  },
  statValue: {
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 24,
  },
  dangerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  dangerButtonPressed: {
    opacity: 0.8,
  },
  dangerButtonText: {
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 24,
  },
  aboutCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: "center",
  },
  aboutEmoji: {
    fontSize: 48,
    marginBottom: Spacing.md,
  },
  aboutText: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
  },
});
