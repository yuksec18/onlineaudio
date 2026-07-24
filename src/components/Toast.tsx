/* eslint-disable react-refresh/only-export-components -- toast() 工具函数与 ToastHost 同源导出 */
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

let seq = 0;
const listeners = new Set<(t: ToastItem) => void>();

/** 轻量全局 toast：任意处调用 toast('已收藏') */
export function toast(message: string, type: ToastType = 'success') {
  const item: ToastItem = { id: ++seq, message, type };
  listeners.forEach((fn) => fn(item));
}

export function ToastHost() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    const push = (item: ToastItem) => {
      setItems((prev) => [...prev.slice(-2), item]);
      window.setTimeout(() => {
        setItems((prev) => prev.filter((t) => t.id !== item.id));
      }, 2200);
    };
    listeners.add(push);
    return () => {
      listeners.delete(push);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-[90] flex flex-col items-center gap-2 px-4"
      style={{ bottom: 'calc(148px + env(safe-area-inset-bottom))' }}
      aria-live="polite"
    >
      <AnimatePresence>
        {items.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-medium shadow-lg backdrop-blur-md"
            style={{
              background: 'rgba(16,24,41,0.92)',
              border: '1px solid var(--hairline)',
              color: 'var(--text-hi)',
            }}
          >
            {t.type === 'success' && <CheckCircle2 size={16} style={{ color: 'var(--signal)' }} />}
            {t.type === 'error' && <AlertCircle size={16} style={{ color: 'var(--danger)' }} />}
            {t.type === 'info' && <AlertCircle size={16} style={{ color: 'var(--amber)' }} />}
            <span className="max-w-[70vw] truncate">{t.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
