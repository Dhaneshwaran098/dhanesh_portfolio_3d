/** Call only from a user gesture when adding optional intro sound effects. */
export function createIntroAudioContextAfterGesture(): AudioContext | null {
  if (typeof window === "undefined" || !("AudioContext" in window)) return null;
  return new window.AudioContext();
}
