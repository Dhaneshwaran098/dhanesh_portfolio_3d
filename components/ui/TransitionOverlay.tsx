"use client";

type TransitionOverlayProps = {
  /** Fades the page to black before the intro plays again. */
  darken: boolean;
  onSkip: () => void;
  showSkipButton: boolean;
};

/**
 * Skip control, plus the fade that leads into a replay. The intro's own ending needs no effect on top of it: the
 * particles rest exactly on the page's heading, and one simply becomes the other.
 */
export default function TransitionOverlay({ darken, onSkip, showSkipButton }: TransitionOverlayProps) {
  return (
    <>
      {showSkipButton && (
        <div className="fixed top-6 right-6 z-40 animate-fade-in">
          <button
            type="button"
            onClick={onSkip}
            className="px-4 py-2 rounded-full border border-line-strong hover:border-[#e2b065]/80 bg-surface/80 hover:bg-raised/90 text-body hover:text-white text-sm transition-all backdrop-blur-md active:scale-95 cursor-pointer flex items-center gap-2"
          >
            <span>Skip intro</span>
            <span className="text-gold-300" aria-hidden="true">→</span>
          </button>
        </div>
      )}
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-50 pointer-events-none bg-[#030207] transition-opacity duration-[420ms] ease-in-out ${darken ? "opacity-100" : "opacity-0"}`}
      />
    </>
  );
}
