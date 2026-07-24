import { AnimatePresence, motion } from 'framer-motion';
import { Trash2, X } from 'lucide-react';

interface Props {
  open: boolean;
  total: number;
  selectedCount: number;
  onSelectAll: () => void;
  onRemoveSelected: () => void;
  onCancel: () => void;
}

/** 管理模式底部操作条 — 浮于 TabBar 上方（favorites.md Section 3） */
export default function ManageBar({
  open,
  total,
  selectedCount,
  onSelectAll,
  onRemoveSelected,
  onCancel,
}: Props) {
  const allSelected = selectedCount === total && total > 0;
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ y: 64, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 64, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          className="fixed inset-x-3 z-[70] flex h-[52px] items-center justify-between gap-2 rounded-2xl px-2 backdrop-blur-[12px]"
          style={{
            bottom: 'calc(64px + env(safe-area-inset-bottom) + 8px)',
            background: 'rgba(16,24,41,0.92)',
            border: '1px solid var(--hairline)',
          }}
          role="toolbar"
          aria-label="收藏管理操作条"
        >
          <button
            type="button"
            onClick={onSelectAll}
            className="flex h-11 items-center rounded-full px-3 text-[13px] font-medium transition-colors hover:bg-white/5"
            style={{ color: 'var(--text-mid)' }}
          >
            {allSelected ? '取消全选' : '全选'}
          </button>

          <button
            type="button"
            onClick={onRemoveSelected}
            disabled={selectedCount === 0}
            className="flex h-11 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-colors hover:bg-white/5 disabled:opacity-40"
            style={{ color: 'var(--danger)' }}
            aria-label={`移除所选 ${selectedCount} 个电台`}
          >
            <Trash2 size={15} aria-hidden />
            移除所选{selectedCount > 0 ? ` (${selectedCount})` : ''}
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="flex h-11 items-center gap-1 rounded-full px-3 text-[13px] font-medium transition-colors hover:bg-white/5"
            style={{ color: 'var(--text-mid)' }}
          >
            <X size={15} aria-hidden />
            取消
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
