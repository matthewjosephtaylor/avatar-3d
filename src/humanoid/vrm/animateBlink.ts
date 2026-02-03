import type { VRM } from "@pixiv/three-vrm";

/**
 * State for a single blink animator instance.
 */
interface BlinkAnimatorState {
  blinkTimer: number;
  blinkDuration: number;
  nextBlinkTime: number;
  blinkState: number; // 0 = waiting, 1 = closing, 2 = closed, 3 = opening
  leftEyeDelay: number;
  rightEyeDelay: number;
}

/**
 * Creates an initial state for a blink animator.
 */
function createInitialState(): BlinkAnimatorState {
  return {
    blinkTimer: 0,
    blinkDuration: 0.05, // Duration for a full blink
    nextBlinkTime: Math.random() * 8 + 4, // Random interval between blinks
    blinkState: 0, // 0 = waiting, 1 = closing, 2 = closed, 3 = opening
    leftEyeDelay: Math.random() * 0.05, // Small delay for left eye
    rightEyeDelay: Math.random() * 0.05, // Small delay for right eye
  };
}

/**
 * Creates a blink animator for a specific VRM instance.
 * Each animator maintains its own state, allowing multiple VRMs to blink independently.
 *
 * @param vrm - The VRM instance to animate
 * @returns An update function that should be called each frame with deltaSeconds
 */
export function createBlinkAnimator(vrm: VRM): (deltaSeconds: number) => void {
  const state = createInitialState();

  return function update(deltaSeconds: number): void {
    if (!vrm.expressionManager) {
      return;
    }

    // Update the timer with deltaSeconds
    state.blinkTimer += deltaSeconds;

    if (state.blinkState === 0) {
      // Waiting for the next blink
      if (state.blinkTimer >= state.nextBlinkTime) {
        state.blinkState = 1; // Start closing eyes
        state.blinkTimer = 0; // Reset blink timer
      }
    } else if (state.blinkState === 1) {
      // Closing eyes
      // Progress for closing eyes
      const leftBlinkProgress =
        (state.blinkTimer - state.leftEyeDelay) / state.blinkDuration;
      const rightBlinkProgress =
        (state.blinkTimer - state.rightEyeDelay) / state.blinkDuration;

      // Check if either eye has fully closed
      const leftFullyClosed = leftBlinkProgress >= 1;
      const rightFullyClosed = rightBlinkProgress >= 1;

      if (leftFullyClosed && rightFullyClosed) {
        state.blinkState = 2; // Eyes fully closed
        state.blinkTimer = 0; // Reset timer for holding eyes closed
        vrm.expressionManager.setValue("blinkLeft", 1); // Left eye fully closed
        vrm.expressionManager.setValue("blinkRight", 1); // Right eye fully closed
      } else {
        // Gradually close left and right eye with staggered start times
        vrm.expressionManager.setValue(
          "blinkLeft",
          Math.min(leftBlinkProgress, 1)
        );
        vrm.expressionManager.setValue(
          "blinkRight",
          Math.min(rightBlinkProgress, 1)
        );
      }
    } else if (state.blinkState === 2) {
      // Eyes fully closed, hold for a moment
      if (state.blinkTimer >= 0.05) {
        // Hold for 0.05 seconds
        state.blinkState = 3; // Start opening eyes
        state.blinkTimer = 0;
      }
    } else if (state.blinkState === 3) {
      // Opening eyes
      // Progress for opening eyes
      const leftBlinkProgress =
        1 - (state.blinkTimer - state.leftEyeDelay) / state.blinkDuration;
      const rightBlinkProgress =
        1 - (state.blinkTimer - state.rightEyeDelay) / state.blinkDuration;

      // Check if either eye has fully opened
      const leftFullyOpen = leftBlinkProgress <= 0;
      const rightFullyOpen = rightBlinkProgress <= 0;

      if (leftFullyOpen && rightFullyOpen) {
        state.blinkState = 0; // Fully open, reset state
        state.blinkTimer = 0;
        vrm.expressionManager.setValue("blinkLeft", 0); // Left eye fully open
        vrm.expressionManager.setValue("blinkRight", 0); // Right eye fully open
        state.nextBlinkTime = Math.random() * 8 + 4; // Randomize the next blink time
        state.blinkDuration = Math.random() * 0.05 + 0.05; // Duration for a full blink

        // Re-randomize the delays for asymmetry in the next blink
        state.leftEyeDelay = Math.random() * 0.05;
        state.rightEyeDelay = Math.random() * 0.05;
      } else {
        // Gradually open left and right eye with staggered start times
        vrm.expressionManager.setValue(
          "blinkLeft",
          Math.max(leftBlinkProgress, 0)
        );
        vrm.expressionManager.setValue(
          "blinkRight",
          Math.max(rightBlinkProgress, 0)
        );
      }
    }
  };
}

/**
 * @deprecated Use createBlinkAnimator instead for proper per-VRM state isolation.
 * This function uses shared module-level state and should not be used with multiple VRMs.
 *
 * Legacy function to animate both eyes blinking with staggered start times.
 * Creates a new animator on each call if none exists for the VRM.
 */
const animatorCache = new WeakMap<VRM, (deltaSeconds: number) => void>();

export function animateBlink(vrm: VRM, deltaSeconds: number): void {
  let animator = animatorCache.get(vrm);
  if (!animator) {
    animator = createBlinkAnimator(vrm);
    animatorCache.set(vrm, animator);
  }
  animator(deltaSeconds);
}
