/**
 * Progress tracking hook using AsyncStorage
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";

import { WorkoutCategory } from "@/data/workouts";

export interface WorkoutRecord {
  id: string;
  workoutId: string;
  workoutName: string;
  category: WorkoutCategory;
  duration: number; // actual duration in seconds
  completedAt: string; // ISO date string
}

export interface ProgressStats {
  totalWorkouts: number;
  totalMinutes: number;
  currentStreak: number;
  longestStreak: number;
  categoryBreakdown: Record<WorkoutCategory, number>;
  weeklyWorkouts: number;
  monthlyWorkouts: number;
}

const STORAGE_KEY = "workout_history";

export function useProgress() {
  const [records, setRecords] = useState<WorkoutRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<ProgressStats>({
    totalWorkouts: 0,
    totalMinutes: 0,
    currentStreak: 0,
    longestStreak: 0,
    categoryBreakdown: { core: 0, hip: 0, legs: 0 },
    weeklyWorkouts: 0,
    monthlyWorkouts: 0,
  });

  // Load records from storage
  const loadRecords = useCallback(async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data) as WorkoutRecord[];
        setRecords(parsed);
        calculateStats(parsed);
      }
    } catch (error) {
      console.error("Failed to load workout records:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Calculate statistics from records
  const calculateStats = useCallback((recordList: WorkoutRecord[]) => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const categoryBreakdown: Record<WorkoutCategory, number> = {
      core: 0,
      hip: 0,
      legs: 0,
    };

    let totalMinutes = 0;
    let weeklyWorkouts = 0;
    let monthlyWorkouts = 0;

    recordList.forEach((record) => {
      totalMinutes += Math.round(record.duration / 60);
      categoryBreakdown[record.category]++;

      const recordDate = new Date(record.completedAt);
      if (recordDate >= weekAgo) weeklyWorkouts++;
      if (recordDate >= monthAgo) monthlyWorkouts++;
    });

    // Calculate streak
    const { currentStreak, longestStreak } = calculateStreak(recordList);

    setStats({
      totalWorkouts: recordList.length,
      totalMinutes,
      currentStreak,
      longestStreak,
      categoryBreakdown,
      weeklyWorkouts,
      monthlyWorkouts,
    });
  }, []);

  // Calculate workout streak
  const calculateStreak = (recordList: WorkoutRecord[]) => {
    if (recordList.length === 0) {
      return { currentStreak: 0, longestStreak: 0 };
    }

    // Get unique dates
    const dates = [...new Set(
      recordList.map((r) => new Date(r.completedAt).toDateString())
    )].sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 1;

    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString();

    // Check if current streak is active
    if (dates[0] === today || dates[0] === yesterday) {
      currentStreak = 1;
      for (let i = 1; i < dates.length; i++) {
        const prevDate = new Date(dates[i - 1]);
        const currDate = new Date(dates[i]);
        const diff = (prevDate.getTime() - currDate.getTime()) / (24 * 60 * 60 * 1000);
        
        if (diff <= 1.5) {
          currentStreak++;
        } else {
          break;
        }
      }
    }

    // Calculate longest streak
    for (let i = 1; i < dates.length; i++) {
      const prevDate = new Date(dates[i - 1]);
      const currDate = new Date(dates[i]);
      const diff = (prevDate.getTime() - currDate.getTime()) / (24 * 60 * 60 * 1000);
      
      if (diff <= 1.5) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak, currentStreak);

    return { currentStreak, longestStreak };
  };

  // Add a new workout record
  const addRecord = useCallback(async (record: Omit<WorkoutRecord, "id" | "completedAt">) => {
    const newRecord: WorkoutRecord = {
      ...record,
      id: Date.now().toString(),
      completedAt: new Date().toISOString(),
    };

    const updatedRecords = [newRecord, ...records];
    setRecords(updatedRecords);
    calculateStats(updatedRecords);

    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRecords));
    } catch (error) {
      console.error("Failed to save workout record:", error);
    }

    return newRecord;
  }, [records, calculateStats]);

  // Get records for a specific date range
  const getRecordsByDateRange = useCallback((startDate: Date, endDate: Date) => {
    return records.filter((record) => {
      const recordDate = new Date(record.completedAt);
      return recordDate >= startDate && recordDate <= endDate;
    });
  }, [records]);

  // Get today's workouts
  const getTodayWorkouts = useCallback(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return getRecordsByDateRange(today, tomorrow);
  }, [getRecordsByDateRange]);

  // Clear all records
  const clearAllRecords = useCallback(async () => {
    setRecords([]);
    setStats({
      totalWorkouts: 0,
      totalMinutes: 0,
      currentStreak: 0,
      longestStreak: 0,
      categoryBreakdown: { core: 0, hip: 0, legs: 0 },
      weeklyWorkouts: 0,
      monthlyWorkouts: 0,
    });
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error("Failed to clear records:", error);
    }
  }, []);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  return {
    records,
    stats,
    loading,
    addRecord,
    getRecordsByDateRange,
    getTodayWorkouts,
    clearAllRecords,
    refresh: loadRecords,
  };
}
