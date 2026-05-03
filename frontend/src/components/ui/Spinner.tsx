export function Spinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center gap-2 py-10 text-stone-500" role="status">
      <span
        className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-stone-200 border-t-brand-600"
        aria-hidden
      />
      <span className="text-sm">{label}…</span>
    </div>
  );
}
