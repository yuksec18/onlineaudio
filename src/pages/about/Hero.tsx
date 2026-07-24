import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

const TITLE = '点哪里，听哪里';

/** Hero 横幅 — about-hero.png Ken Burns + 滚动视差（about.md Section 1） */
export default function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });
  // 视差：图片随滚动向下补偿，视觉上以约 0.4 倍速上移（图片加高 220%，补偿不露头）
  const y = useTransform(scrollYProgress, [0, 1], [0, 140]);

  return (
    <div
      ref={ref}
      className="relative h-60 overflow-hidden lg:h-[380px]"
      aria-label="关于声波中国"
    >
      <motion.img
        src="/about-hero.png"
        alt="夜空下由绿色光点与连线构成的中国轮廓"
        className="absolute left-0 top-[-60%] h-[220%] w-full object-cover"
        style={{ y }}
        initial={{ scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
      />
      {/* 底部渐变融入页面 */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, transparent 30%, var(--bg-deep) 100%)',
        }}
        aria-hidden
      />

      <div className="absolute inset-x-0 bottom-0 px-4 pb-6 lg:mx-auto lg:max-w-[680px]">
        <motion.span
          className="font-mono-data block text-[11px] font-medium uppercase"
          style={{ color: 'var(--signal)' }}
          initial={{ opacity: 0, letterSpacing: '0.5em' }}
          animate={{ opacity: 1, letterSpacing: '0.2em' }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          ABOUT / 关于
        </motion.span>
        <h1
          className="font-serif-sc mt-2 text-[28px] font-black leading-9 lg:text-[40px] lg:leading-[48px]"
          style={{ color: 'var(--text-hi)' }}
          aria-label={TITLE}
        >
          {TITLE.split('').map((ch, i) => (
            <span key={i} className="inline-block overflow-hidden align-bottom" aria-hidden>
              <motion.span
                className="inline-block"
                initial={{ y: 30, rotate: 2, opacity: 0 }}
                animate={{ y: 0, rotate: 0, opacity: 1 }}
                transition={{
                  duration: 0.6,
                  delay: 0.15 + i * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {ch}
              </motion.span>
            </span>
          ))}
        </h1>
      </div>
    </div>
  );
}
