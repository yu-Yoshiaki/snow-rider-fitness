/**
 * Exercise image mappings
 * Maps exercise IDs to their illustration images
 */

// Import exercise images
export const exerciseImages: Record<string, any> = {
  // Core exercises
  "plank": require("@/assets/images/exercises/plank.png"),
  "dead-bug": require("@/assets/images/exercises/dead-bug.png"),
  "bird-dog": require("@/assets/images/exercises/bird-dog.png"),
  "russian-twist": require("@/assets/images/exercises/russian-twist.png"),
  "bicycle-crunch": require("@/assets/images/exercises/bicycle-crunch.png"),
  "side-plank": require("@/assets/images/exercises/side-plank.png"),
  "mountain-climber": require("@/assets/images/exercises/mountain-climber.png"),
  "hollow-body-hold": require("@/assets/images/exercises/hollow-body.png"),
  "v-up": require("@/assets/images/exercises/hollow-body.png"), // Reuse similar
  "plank-shoulder-tap": require("@/assets/images/exercises/plank.png"), // Reuse plank
  "dragon-flag": require("@/assets/images/exercises/hollow-body.png"), // Reuse similar
  
  // Hip exercises
  "hip-bridge": require("@/assets/images/exercises/hip-bridge.png"),
  "hip-circle": require("@/assets/images/exercises/hip-bridge.png"), // Reuse similar
  "lying-hip-stretch": require("@/assets/images/exercises/hip-bridge.png"), // Reuse similar
  "single-leg-bridge": require("@/assets/images/exercises/hip-bridge.png"), // Reuse similar
  "clamshell": require("@/assets/images/exercises/clamshell.png"),
  "fire-hydrant": require("@/assets/images/exercises/bird-dog.png"), // Similar position
  "back-extension": require("@/assets/images/exercises/hollow-body.png"), // Reuse
  "hip-thrust": require("@/assets/images/exercises/hip-thrust.png"),
  "donkey-kick": require("@/assets/images/exercises/bird-dog.png"), // Similar position
  "glute-bridge-march": require("@/assets/images/exercises/hip-bridge.png"), // Reuse
  
  // Leg exercises
  "squat": require("@/assets/images/exercises/squat.png"),
  "lunge": require("@/assets/images/exercises/lunge.png"),
  "calf-raise": require("@/assets/images/exercises/calf-raise.png"),
  "wall-sit": require("@/assets/images/exercises/wall-sit.png"),
  "step-up": require("@/assets/images/exercises/lunge.png"), // Reuse similar
  "sumo-squat": require("@/assets/images/exercises/squat.png"), // Reuse squat
  "bulgarian-split-squat": require("@/assets/images/exercises/lunge.png"), // Reuse lunge
  "jump-squat": require("@/assets/images/exercises/squat.png"), // Reuse squat
  "single-leg-deadlift": require("@/assets/images/exercises/lunge.png"), // Reuse similar
  "lateral-lunge": require("@/assets/images/exercises/lunge.png"), // Reuse lunge
  "pistol-squat": require("@/assets/images/exercises/squat.png"), // Reuse squat
  "box-jump": require("@/assets/images/exercises/squat.png"), // Reuse squat
  "skater-jump": require("@/assets/images/exercises/lunge.png"), // Reuse similar
};

/**
 * Get exercise image by ID
 * Returns a default image if the exercise ID is not found
 */
export function getExerciseImage(exerciseId: string): any {
  return exerciseImages[exerciseId] || require("@/assets/images/exercises/plank.png");
}
