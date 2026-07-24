const CHIP_WIDTHS = [64, 80, 56, 72, 64];

/** 省份 chips 骨架（5 个胶囊） */
export function ChipsSkeleton() {
  return (
    <div className="flex gap-2 overflow-hidden" aria-hidden>
      {CHIP_WIDTHS.map((w, i) => (
        <div
          key={i}
          className="skeleton-pulse h-[34px] shrink-0 rounded-full"
          style={{ width: w, background: 'var(--bg-elevated)' }}
        />
      ))}
    </div>
  );
}

/** 列表骨架 — design.md §6.6：favicon 圆角块 + 两条文字条 */
export function ListSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-1 px-4 py-2 lg:grid lg:grid-cols-2 lg:gap-3 lg:px-0" aria-label="加载中">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex h-[68px] items-center gap-3 px-3">
          <div
            className="skeleton-pulse h-11 w-11 shrink-0 rounded-[10px]"
            style={{ background: 'var(--bg-elevated)' }}
          />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div
              className="skeleton-pulse h-3.5 w-2/5 rounded"
              style={{ background: 'var(--bg-elevated)' }}
            />
            <div
              className="skeleton-pulse h-3 w-3/5 rounded"
              style={{ background: 'var(--bg-elevated)' }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
