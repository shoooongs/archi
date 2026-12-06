export default function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="px-5 py-14 text-center">
      <p className="text-sm text-black/25 dark:text-white/30">{title}</p>
      {hint && <p className="mt-1.5 text-xs text-black/20 dark:text-white/20">{hint}</p>}
    </div>
  );
}
