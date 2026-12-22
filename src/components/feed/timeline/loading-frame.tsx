export function LoadingTimeline() {
  return (
    <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-md border border-white/60 bg-black/10 px-2 shadow-lg/50 lg:rounded-lg lg:border-2">
      <main className="min-h-0 flex-1">
        <div className="flex h-full flex-col items-center justify-center">
          <p className="animate-pulse text-2xl font-semibold text-white/30 lg:text-4xl">
            Loading posts...
          </p>
        </div>
      </main>
    </div>
  );
}
