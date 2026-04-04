export default function Loading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-40 rounded-md bg-muted" />
          <div className="h-4 w-56 rounded-md bg-muted/60" />
        </div>
        <div className="h-9 w-36 rounded-md bg-muted" />
      </div>
      <div className="h-9 w-64 rounded-md bg-muted" />
      <div className="rounded-md border overflow-hidden">
        <div className="bg-muted/50 h-11" />
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={`flex gap-4 px-4 py-3 ${i % 2 === 0 ? "bg-white" : "bg-muted/20"}`}>
            <div className="h-4 flex-1 rounded bg-muted" />
            <div className="h-4 flex-1 rounded bg-muted" />
            <div className="h-4 w-20 rounded bg-muted" />
          </div>
        ))}
      </div>
      <div className="flex justify-between">
        <div className="h-4 w-24 rounded bg-muted" />
        <div className="flex gap-1">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-8 w-8 rounded bg-muted" />)}
        </div>
      </div>
    </div>
  );
}
