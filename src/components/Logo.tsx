export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display text-xl font-semibold tracking-tight ${className}`}>
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#0f766e" />
        <path d="M7 22 L13 10 L19 22" fill="none" stroke="#fbf8f2" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="23.5" cy="12" r="3" fill="#f3a45b" />
        <path d="M21 22 h6" stroke="#fbf8f2" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <span>
        Math<span className="text-brand">IO</span>
      </span>
    </span>
  );
}
