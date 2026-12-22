import { GITHUB_URL, LINKEDIN_URL } from "@/data/socialLinks";

type FooterProps = {
  /** Left out when there is no intro to replay, as with reduced motion. */
  onReplayIntro?: () => void;
};

const LINK = "inline-flex min-h-11 items-center transition-colors hover:text-white";

export default function Footer({ onReplayIntro }: FooterProps) {
  return (
    <footer className="relative z-10 border-t border-line bg-ink pt-10 pb-24 md:pb-10 text-sm text-muted">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:px-6 md:flex-row lg:px-8 md:pr-48 lg:pr-48">
        <p>
          <span className="font-semibold text-white">Dhaneshwaran</span> © {new Date().getFullYear()}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-x-6">
          {onReplayIntro && (
            <button type="button" onClick={onReplayIntro} className={`${LINK} cursor-pointer`}>
              Replay intro
            </button>
          )}
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className={LINK}>
            GitHub
          </a>
          {LINKEDIN_URL ? (
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={LINK}>
              LinkedIn
            </a>
          ) : (
            <span>LinkedIn (not added yet)</span>
          )}
          <a href="#top" className={LINK}>
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
