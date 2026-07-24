import { motion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

interface Props {
  query: string;
  onClear: () => void;
}

/** 搜索无结果空态 — stations.md §Section 5：empty-signal.png + 清空搜索按钮 */
export default function SearchEmpty({ query, onClear }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="flex flex-col items-center px-8 py-14 text-center"
    >
      <motion.img
        src="/empty-signal.png"
        alt="暂时没有信号"
        className="w-[220px]"
        animate={{ scale: [1, 1.02, 1] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <p className="mt-6 text-[15px] font-medium" style={{ color: 'var(--text-hi)' }}>
        没有找到「{query}」相关的电台
      </p>
      <p className="mt-2 text-[13px]" style={{ color: 'var(--text-low)' }}>
        试试搜索中央台、交通、音乐等关键词
      </p>
      <button
        type="button"
        onClick={onClear}
        className="mt-6 h-10 cursor-pointer rounded-full px-5 text-[13px] font-medium transition-colors hover:bg-white/5"
        style={{ border: '1px solid var(--hairline)', color: 'var(--text-mid)' }}
      >
        清空搜索
      </button>
    </motion.div>
  );
}
