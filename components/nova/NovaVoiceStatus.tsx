import React from "react";

export type VoiceStatus = "listening" | "processing" | "speaking" | null;

interface NovaVoiceStatusProps {
  status: VoiceStatus;
  error: string | null;
  onStopListening: () => void;
  onStopSpeaking: () => void;
}

const STATUS = {
  listening: { label: "Listening", color: "text-emerald-300", bars: "nova-bar--listening" },
  processing: { label: "Working out what you said", color: "text-cyan-300", bars: "nova-bar--processing" },
  speaking: { label: "Speaking", color: "text-violet-300", bars: "nova-bar--speaking" },
};

/** One line above the input that says what NOVA's voice is doing, with a way to stop it. */
export default function NovaVoiceStatus({ status, error, onStopListening, onStopSpeaking }: NovaVoiceStatusProps) {
  if (!status && !error) return null;

  const action =
    status === "listening"
      ? { label: "Done", onClick: onStopListening }
      : status === "speaking"
        ? { label: "Stop", onClick: onStopSpeaking }
        : null;

  return (
    <div
      role="status"
      data-voice-status={status ?? "error"}
      className="animate-fadeIn flex min-h-11 items-center gap-3 border-t border-purple-500/20 bg-[#0c0817] px-4 text-[13px]"
    >
      {status ? (
        <>
          <span className={`flex h-4 items-center gap-[3px] ${STATUS[status].color}`} aria-hidden="true">
            {[0, 1, 2, 3, 4].map((n) => (
              <span
                key={n}
                className={`nova-bar ${STATUS[status].bars} h-full w-[3px] rounded-full bg-current`}
                style={{ animationDelay: `${n * 110}ms` }}
              />
            ))}
          </span>
          <span className={`font-medium ${STATUS[status].color}`}>{STATUS[status].label}</span>
        </>
      ) : (
        <span className="py-2 text-amber-200">{error}</span>
      )}
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="ml-auto min-h-11 cursor-pointer px-3 font-medium text-purple-100 hover:text-white sm:min-h-9"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
