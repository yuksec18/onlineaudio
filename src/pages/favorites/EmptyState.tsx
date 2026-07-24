import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

/** 空态 — empty-signal.png 插画 + 引导 CTA（favorites.md Section 4） */
export default function EmptyState() {
  return (
    <div className="flex flex-col items-center px-4" style={{ paddingTop: '15vh' }}>
      <motion.img
        src="/empty-signal.png"
        alt="暂时没有信号插画"
        className="w-60 rounded-2xl"
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.h2
        className="mt-6 text-[17px] font-semibold"
        style={{ color: 'var(--text-hi)' }}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
      >
        还没有收藏任何电台
      </motion.h2>
      <motion.p
        className="mt-2 max-w-[260px] text-center text-[13px] leading-[22px]"
        style={{ color: 'var(--text-mid)' }}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      >
        在地图或列表里点亮 ☆，把喜欢的频率收进口袋
      </motion.p>

      <motion.div
        className="mt-6 flex flex-col items-center gap-3"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <Link to="/" aria-label="去探索电台地图">
          <motion.span
            whileTap={{ scale: 0.95 }}
            className="shimmer-btn flex h-11 items-center gap-1.5 rounded-full px-6 text-[14px] font-semibold"
            style={{
              background: 'linear-gradient(135deg, #4ADE80, #22D3EE, #4ADE80)',
              backgroundSize: '200% 100%',
              color: '#0A0F1E',
            }}
          >
            去探索电台地图
            <ArrowRight size={16} aria-hidden />
          </motion.span>
        </Link>
        <Link
          to="/stations"
          className="text-[13px] underline-offset-4 hover:underline"
          style={{ color: 'var(--text-mid)' }}
        >
          浏览全部电台
        </Link>
      </motion.div>

      {/* 主按钮渐变 4s 缓慢流光 */}
      <style>{`
        @keyframes fav-shimmer {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .shimmer-btn { animation: fav-shimmer 4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .shimmer-btn { animation: none; }
        }
      `}</style>
    </div>
  );
}
