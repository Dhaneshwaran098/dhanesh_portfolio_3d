"use client";

import React from "react";
import NovaCore from "./NovaCore";

interface NovaLauncherProps {
  isOpen: boolean;
  onToggle: () => void;
}

export default function NovaLauncher({ isOpen, onToggle }: NovaLauncherProps) {
  if (isOpen) return null;

  return (
    <button
      type="button"
      onClick={onToggle}
      data-nova-launcher
      className="nova-launcher group fixed bottom-4 right-3 z-[9999] cursor-pointer rounded-full"
      aria-label="Open NOVA Holographic AI Assistant"
      title="Ask NOVA"
    >
      <span className="nova-float block">
        <span className="block transition-transform duration-500 ease-out group-hover:scale-[1.07] group-active:scale-95">
          <NovaCore state="idle" size="md" />
        </span>
      </span>
      <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-full border border-line-strong bg-surface/90 px-2 text-xs font-semibold leading-[18px] tracking-wide text-white transition-colors group-hover:border-gold-300/60 group-hover:text-gold-200">
        NOVA
      </span>
    </button>
  );
}
