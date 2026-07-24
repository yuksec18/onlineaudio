import { useEffect } from 'react';
import type { ReactNode } from 'react';
import Lenis from 'lenis';
import { motion } from 'framer-motion';
import Hero from '@/pages/about/Hero';
import Quote from '@/pages/about/Quote';
import DataSources from '@/pages/about/DataSources';
import Compliance from '@/pages/about/Compliance';
import TechBadges from '@/pages/about/TechBadges';
import Faq from '@/pages/about/Faq';
import Footer from '@/pages/about/Footer';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10" aria-label={title}>
      <h2 className="mb-4 text-lg font-bold" style={{ color: 'var(--text-hi)' }}>
        {title}
      </h2>
      {children}
    </section>
  );
}

const HL = ({ children }: { children: ReactNode }) => (
  <span style={{ color: 'var(--signal)' }}>{children}</span>
);

/** 关于页 — /about（about.md，全站唯一 Lenis 平滑滚动页） */
export default function About() {
  // Lenis 平滑滚动仅用于本页长文，卸载时销毁
  useEffect(() => {
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="w-full">
      <Hero />

      <div className="mx-auto max-w-[680px] px-4">
        <Quote />

        {/* Section 3 · 这是什么 */}
        <Section title="这是什么">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-4 text-[15px] leading-[26px]"
            style={{ color: 'var(--text-mid)' }}
          >
            <p>
              声波中国是一个非盈利的个人实验项目，灵感来自 <HL>radio.garden</HL>
              。我们在中国地图上标注出可以在线收听的广播电台——点击地图上的<HL>光点</HL>
              ，就能听到那座城市此刻的声音。
            </p>
            <p>
              无需注册、没有广告、不收集任何个人信息。<HL>收藏</HL>
              数据只保存在你自己的浏览器里。
            </p>
          </motion.div>
        </Section>

        {/* Section 4 · 数据来源 */}
        <Section title="数据来源">
          <DataSources />
        </Section>

        {/* Section 5 · 合规与版权说明 */}
        <Section title="合规与版权">
          <Compliance />
        </Section>

        {/* Section 6 · 技术栈 */}
        <Section title="技术栈">
          <TechBadges />
        </Section>

        {/* Section 7 · 常见问题 */}
        <Section title="常见问题">
          <Faq />
        </Section>

        <Footer />
      </div>
    </div>
  );
}
