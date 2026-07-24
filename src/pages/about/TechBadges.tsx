import { motion } from 'framer-motion';

const BADGES = [
  'React 19',
  'TypeScript',
  'Vite',
  'Tailwind CSS',
  'ECharts 5',
  'hls.js',
  'Framer Motion',
  'radio-browser API',
  'localStorage',
];

/** 技术栈徽章墙（about.md Section 6） */
export default function TechBadges() {
  return (
    <div className="flex flex-wrap gap-2">
      {BADGES.map((badge, i) => (
        <motion.span
          key={badge}
          className="flex h-[30px] items-center gap-2 rounded-full px-3.5 text-xs font-medium"
          style={{ background: 'var(--bg-elevated)', color: 'var(--text-mid)' }}
          initial={{ opacity: 0, scale: 0.7 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{
            type: 'spring',
            stiffness: 380,
            damping: 28,
            delay: i * 0.04,
          }}
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ background: 'var(--signal)' }}
            aria-hidden
          />
          {badge}
        </motion.span>
      ))}
    </div>
  );
}
