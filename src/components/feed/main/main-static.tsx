export function MainStatic({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-w-0 flex-1 overflow-hidden rounded-md border border-white/60 bg-black/10 px-2 shadow-lg/50 lg:rounded-lg lg:border-2">
      <main className="h-full scrollbar-thin scrollbar-thumb-white/60 scrollbar-track-transparent scrollbar-gutter-stable overflow-y-auto">
        <div className="mr-3 h-full lg:mr-0">{children}</div>
      </main>
    </div>
  );
}
