import { motion } from 'framer-motion';
import { Scale } from 'lucide-react';

const ITEMS = [
  '本站为个人学习与非盈利演示项目，不提供任何电台内容的存储、录制或转发，仅作为公开流地址的索引与播放器。',
  '所有电台流的版权与内容责任归原电台/权利方所有；如权利方认为索引不妥，请联系删除，我们将在核实后第一时间移除。',
  '电台数据来自 radio-browser.info 开放数据库，本站不对流的可用性与内容负责；部分电台可能因地域或版权原因无法播放。',
  '本站不收集、不上传任何用户数据；收藏仅存储于浏览器 localStorage。',
  '本项目不上架任何小程序/应用商店，仅以网页形式提供。',
];

/** 合规与版权说明 — 琥珀色重点区块（about.md Section 5） */
export default function Compliance() {
  return (
    <motion.section
      initial={{ borderColor: 'rgba(251,191,36,0)' }}
      whileInView={{ borderColor: 'rgba(251,191,36,0.3)' }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl border p-5"
      style={{ background: '#FBBF2408' }}
      aria-label="合规与版权说明"
    >
      <div className="flex items-center gap-2.5">
        <Scale size={20} style={{ color: 'var(--amber)' }} aria-hidden />
        <h2 className="text-lg font-bold" style={{ color: 'rgba(251,191,36,0.9)' }}>
          合规与版权说明
        </h2>
      </div>

      <ul className="mt-4 flex flex-col gap-2.5">
        {ITEMS.map((item, i) => (
          <motion.li
            key={i}
            className="flex items-start gap-2.5 text-[13px] leading-[22px]"
            style={{ color: 'var(--text-mid)' }}
            initial={{ opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.4, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <span
              className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ background: 'var(--amber)' }}
              aria-hidden
            />
            {item}
          </motion.li>
        ))}
      </ul>
    </motion.section>
  );
}
