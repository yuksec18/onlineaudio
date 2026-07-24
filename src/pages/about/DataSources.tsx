import { motion } from 'framer-motion';
import { Database, Radio } from 'lucide-react';

interface CardSpec {
  icon: 'radio' | 'database';
  title: string;
  badge: string;
  body: string;
  footer: string;
}

const CARDS: CardSpec[] = [
  {
    icon: 'radio',
    title: 'radio-browser.info',
    badge: '开放 API',
    body: '社区维护的全球电台数据库，免费、开放、无需密钥。本站所有电台流地址与台标均来自该数据库，内容版权归原作者电台所有。',
    footer: 'API ENDPOINT · de1.api.radio-browser.info',
  },
  {
    icon: 'database',
    title: '内置精选清单',
    badge: '离线兜底',
    body: '当网络服务不可用时，应用自动切换至人工整理的中国主流电台清单（中央台及各省台约 40 个），保证基础体验。',
    footer: 'FALLBACK · featured-stations.json',
  },
];

/** 数据来源 — 两张信息卡片（about.md Section 4） */
export default function DataSources() {
  return (
    <div className="flex flex-col gap-3 lg:grid lg:grid-cols-2">
      {CARDS.map((card, i) => (
        <motion.article
          key={card.title}
          initial={{ opacity: 0, y: 24, rotate: 0.5 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ y: -3, boxShadow: '0 0 24px #4ADE8040' }}
          className="rounded-2xl p-5"
          style={{ background: 'var(--bg-panel)', border: '1px solid var(--hairline)' }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-9 w-9 items-center justify-center rounded-xl"
                style={{ background: 'var(--bg-elevated)', color: 'var(--signal)' }}
              >
                {card.icon === 'radio' ? (
                  <Radio size={18} aria-hidden />
                ) : (
                  <Database size={18} aria-hidden />
                )}
              </span>
              <h3 className="text-base font-bold" style={{ color: 'var(--text-hi)' }}>
                {card.title}
              </h3>
            </div>
            <span
              className="rounded-full px-2 py-0.5 text-[10px] font-medium"
              style={{ color: 'var(--signal)', background: 'var(--signal-dim)' }}
            >
              {card.badge}
            </span>
          </div>

          <p className="mt-3 text-[13px] leading-[22px]" style={{ color: 'var(--text-mid)' }}>
            {card.body}
          </p>

          <p
            className="font-mono-data mt-4 text-[10px] uppercase"
            style={{ color: 'var(--text-low)', letterSpacing: '0.08em' }}
          >
            {card.footer}
          </p>
        </motion.article>
      ))}
    </div>
  );
}
