export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse bg-surface-subtle rounded-lg ${className}`}
      aria-hidden="true"
    />
  );
}
