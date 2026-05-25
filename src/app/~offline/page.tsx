import { Droplets, WifiOff } from "lucide-react";

export default function OfflinePage() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-ft-surface-muted px-6 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-ft-accent-soft text-ft-accent">
        <Droplets className="h-8 w-8" />
      </div>
      <h1 className="text-2xl font-bold tracking-tight text-ft-text">
        You&apos;re offline
      </h1>
      <div className="mt-2 flex items-center gap-1.5 text-sm text-ft-text-mute">
        <WifiOff className="h-4 w-4" />
        No internet connection
      </div>
      <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-ft-text-mute">
        FlowTrack needs a connection to load fresh data. Cached pages may still
        be available — try navigating back.
      </p>
    </div>
  );
}
