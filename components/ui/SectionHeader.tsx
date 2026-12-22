import type { ReactNode } from "react";

type SectionHeaderProps = {
  label: string;
  title: string;
  /** Pass false to hold the header back until its section scrolls into view. */
  revealed?: boolean;
  children?: ReactNode;
};

export default function SectionHeader({ label, title, revealed = true, children }: SectionHeaderProps) {
  return (
    <div
      className={`mb-12 flex flex-col gap-5 border-b border-line pb-8 transition-all duration-700 ease-out md:flex-row md:items-end md:justify-between md:gap-12 ${
        revealed ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
      }`}
    >
      <div>
        <p className="mb-3 text-sm font-medium text-gold-300">{label}</p>
        <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">{title}</h2>
      </div>
      {children && <div className="max-w-md text-base leading-relaxed text-muted">{children}</div>}
    </div>
  );
}
