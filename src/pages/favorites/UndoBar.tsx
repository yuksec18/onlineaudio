import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, Trash2 } from 'lucide-react';

export interface UndoPayload {
  key: number;
  label: string;
  count: number;
  onUndo: () => void;
}

interface Props {
  payload: UndoPayload | null;
  onExpire: () => void;
}

/** 移除确认条 — 底部胶囊，3s 内可撤销（favorites.md Section 3） */
export default function UndoBar({ payload, onExpire }: Props) {
  const key = payload?.key;

  useEffect(() => {
    if (key === undefined) return;
    const t = window.setTimeout(onExpire, 3000);
    return () => window.clearTimeout(t);
  }, [key, onExpire]);

  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-[85] flex justify-center px-4"
      style={{ bottom: 'calc(148px + env(safe-area-inset-bottom))' }}
      aria-live="polite"
    >
      <AnimatePresence>
        {payload && (
          <motion.div
            key={payload.key}
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto flex max-w-[92vw] items-center gap-3 rounded-full py-2 pl-4 pr-2 shadow-xl backdrop-blur-md"
            style={{
              background: 'rgba(16,24,41,0.95)',
              border: '1px solid var(--hairline)',
            }}
          >
            <Trash2 size={15} style={{ color: 'var(--danger)' }} aria-hidden />
            <span
              className="max-w-[46vw] truncate text-[13px] font-medium"
              style={{ color: 'var(--text-hi)' }}
            >
              {payload.count > 1 ? `已移除 ${payload.count} 个电台` : `已移除「${payload.label}」`}
            </span>
            <button
              type="button"
              onClick={() => {
                payload.onUndo();
                onExpire();
              }}
              className="flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-colors hover:bg-white/10"
              style={{ color: 'var(--signal)' }}
              aria-label="撤销移除"
            >
              <RotateCcw size={13} aria-hidden />
              撤销
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
