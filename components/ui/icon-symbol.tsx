// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolWeight, SymbolViewProps } from "expo-symbols";
import { ComponentProps } from "react";
import { OpaqueColorValue, type StyleProp, type TextStyle } from "react-native";

type IconMapping = Record<SymbolViewProps["name"], ComponentProps<typeof MaterialIcons>["name"]>;
type IconSymbolName = keyof typeof MAPPING;

/**
 * SF Symbols to Material Icons mappings for Snow Rider Fitness app
 */
const MAPPING = {
  // Tab bar icons
  "house.fill": "home",
  "dumbbell.fill": "fitness-center",
  "chart.bar.fill": "bar-chart",
  "gearshape.fill": "settings",
  // Navigation icons
  "chevron.left.forwardslash.chevron.right": "code",
  "chevron.right": "chevron-right",
  "chevron.left": "chevron-left",
  // Action icons
  "play.fill": "play-arrow",
  "pause.fill": "pause",
  "stop.fill": "stop",
  "arrow.clockwise": "refresh",
  "checkmark.circle.fill": "check-circle",
  "xmark.circle.fill": "cancel",
  // Workout icons
  "flame.fill": "local-fire-department",
  "timer": "timer",
  "bolt.fill": "bolt",
  "heart.fill": "favorite",
  "star.fill": "star",
  // Category icons
  "figure.core.training": "accessibility",
  "figure.strengthtraining.traditional": "fitness-center",
  "figure.run": "directions-run",
  // Misc icons
  "info.circle.fill": "info",
  "paperplane.fill": "send",
  "plus": "add",
  "minus": "remove",
  "trash.fill": "delete",
} as IconMapping;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}
