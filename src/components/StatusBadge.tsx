import type { PhotoProcessingState } from "@/types/photo";

const labels: Record<PhotoProcessingState["status"], string> = {
  idle: "Ready to check",
  queued: "Queued",
  reading: "Reading metadata",
  resizing: "Creating AI preview",
  analyzing: "Analyzing preview",
  analyzed: "Analyzed (not saved)",
  tagged: "Already tagged",
  error: "Error",
  cancelled: "Cancelled",
  skipped: "Skipped",
};

export function StatusBadge({ state }: { state: PhotoProcessingState }) {
  return (
    <span
      role="status"
      className={`rounded-md px-2 py-1 text-[11px] font-medium ${
        state.status === "error" ? "bg-red-50 text-[#b42335]" : "bg-[#eef0ff] text-[#514fba]"
      }`}
    >
      {labels[state.status]}
    </span>
  );
}
