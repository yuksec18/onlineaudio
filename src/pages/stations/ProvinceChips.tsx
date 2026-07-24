import { motion } from 'framer-motion';

export interface ProvinceChipItem {
  name: string;
  count: number;
}

interface Props {
  items: ProvinceChipItem[];
  active: string;
  onSelect: (name: string) => void;
}

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

/** 省份 chips 横滑条 — stations.md §Section 3：layoutId 选中指示、stagger 从右滑入 */
export default function ProvinceChips({ items, active, onSelect }: Props) {
  return (
    <div
      className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4"
      role="tablist"
      aria-label="按省份筛选"
    >
      {items.map((item, i) => {
        const selected = item.name === active;
        return (
          <motion.button
            key={item.name}
            type="button"
            role="tab"
            aria-selected={selected}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, ease: EASE, delay: Math.min(i, 12) * 0.03 }}
            onClick={() => onSelect(item.name)}
            className="relative flex h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors duration-200"
            style={{
              color: selected ? '#0A0F1E' : 'var(--text-mid)',
              background: selected ? 'transparent' : 'var(--bg-elevated)',
            }}
          >
            {selected && (
              <motion.span
                layoutId="chip-indicator"
                className="absolute inset-0 rounded-full"
                style={{ background: 'var(--grad-signal)' }}
                transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                aria-hidden
              />
            )}
            <span className="relative z-10">{item.name}</span>
            <span className="font-mono-data relative z-10 text-[11px]">{item.count}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
