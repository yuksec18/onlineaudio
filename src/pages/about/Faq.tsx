import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: '为什么有的电台播不了？',
    a: '电台流由第三方提供，可能临时失效、达到并发上限或限制跨地区访问。播放器会在 8 秒超时后提示重试，也可以试试同城的其他电台。',
  },
  {
    q: '收藏会同步到其他设备吗？',
    a: '不会。收藏保存在当前浏览器的 localStorage 中，可在收藏页底部「导出」备份。',
  },
  {
    q: '地图上的点位是怎么确定的？',
    a: '根据电台数据库中的省份/城市字段与内置城市坐标表匹配；无法精确定位的电台会出现在「全部电台」列表中但不显示在地图上。',
  },
  {
    q: '流播放消耗流量吗？',
    a: '是的，电台流通常码率为 64–128 kbps，约每小时 30–60MB，建议在 Wi-Fi 下长时间收听。',
  },
];

/** 常见问题手风琴 — 同时仅一项展开（about.md Section 7） */
export default function Faq() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="flex flex-col gap-2">
      {FAQS.map((item, i) => {
        const expanded = open === i;
        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.4, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden rounded-xl"
            style={{ background: 'var(--bg-panel)', border: '1px solid var(--hairline)' }}
          >
            <button
              type="button"
              onClick={() => setOpen(expanded ? null : i)}
              aria-expanded={expanded}
              aria-controls={`faq-panel-${i}`}
              className="flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-3 text-left"
            >
              <span className="text-[14px] font-medium" style={{ color: 'var(--text-hi)' }}>
                {item.q}
              </span>
              <motion.span
                animate={{ rotate: expanded ? 180 : 0 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="shrink-0"
              >
                <ChevronDown size={18} style={{ color: 'var(--text-low)' }} aria-hidden />
              </motion.span>
            </button>

            <AnimatePresence initial={false}>
              {expanded && (
                <motion.div
                  id={`faq-panel-${i}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                >
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25, delay: 0.1 }}
                    className="px-4 pb-4 text-[13px] leading-[22px]"
                    style={{ color: 'var(--text-mid)' }}
                  >
                    {item.a}
                  </motion.p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
