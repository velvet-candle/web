// Wordmark ported from the Figma nav bar: a rounded brand mark + "TOP" stacked over
// "ONELOGIC", with "ONE" picked out in the brand orange. See figma-shots/F0-Navigation.
export function Logo({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-sm font-black text-white">
        1
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[10px] font-bold tracking-wide text-[var(--text-secondary)]">TOP</span>
        <span className="text-base font-black tracking-tight">
          <span className="text-brand-600">ONE</span>
          <span className="text-[var(--text-primary)]">LOGIC</span>
        </span>
      </span>
    </div>
  )
}
