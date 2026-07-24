import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Radio, RefreshCw, AlertTriangle } from 'lucide-react';
import type { StationsSource } from '@/lib/radio';

function useCountUp(target: number, duration = 800, start = false) {
  const [value, setValue] = useState(0);
  const raf = useRef(0);
  useEffect(() => {
    if (!start) return;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min((t - t0) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(target * eased));
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration, start]);
  return value;
}

interface Props {
  loading: boolean;
  source: StationsSource;
  stationCount: number;
  cityCount: number;
  onRetry: () => void;
}

/** 数据状态条 — home.md Section 1 */
export default function StatusBar({ loading, source, stationCount, cityCount, onRetry }: Props) {
  const stations = useCountUp(stationCount, 800, !loading);
  const cities = useCountUp(cityCount, 800, !loading);

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="flex h-8 items-center justify-center gap-1.5 text-xs"
      role="status"
    >
      {loading ? (
        <span className="flex items-center gap-1.5" style={{ color: 'var(--text-mid)' }}>
          <Radio size={14} style={{ color: 'var(--signal)' }} />
          正在连接全球电台数据库
          <span className="flex gap-0.5" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className="dot-blink" style={{ animationDelay: `${i * 0.2}s` }}>·</span>
            ))}
          </span>
        </span>
      ) : source === 'fallback' ? (
        <button
          type="button"
          onClick={onRetry}
          className="flex items-center gap-1.5 rounded-full px-2 py-1"
          style={{ color: 'var(--amber)' }}
          aria-label="重试连接电台数据库"
        >
          <RefreshCw size={13} />
          网络受限，已切换至内置精选清单（点击重试）
        </button>
      ) : source === 'error' ? (
        <span className="flex items-center gap-1.5" style={{ color: 'var(--danger)' }}>
          <AlertTriangle size={13} />
          电台数据加载失败
        </span>
      ) : (
        <span className="flex items-center gap-1.5" style={{ color: 'var(--text-mid)' }}>
          <Radio size={14} style={{ color: 'var(--signal)' }} />
          已收录&nbsp;
          <span className="font-mono-data" style={{ color: 'var(--text-hi)' }}>{stations}</span>
          &nbsp;个电台 · 覆盖&nbsp;
          <span className="font-mono-data" style={{ color: 'var(--text-hi)' }}>{cities}</span>
          &nbsp;个城市
        </span>
      )}
    </motion.div>
  );
}
