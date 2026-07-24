import { motion } from 'framer-motion';

const LINES = ['广播是最古老的流媒体。', '我们把散落在空中的频率，', '重新标回地图上。'];

function Divider() {
  return (
    <div className="flex items-center justify-center gap-2" aria-hidden>
      <span className="h-px w-10" style={{ background: 'var(--hairline)' }} />
      <span className="h-1 w-1 rounded-full" style={{ background: 'var(--signal)' }} />
      <span className="h-px w-10" style={{ background: 'var(--hairline)' }} />
    </div>
  );
}

/** 引言块 — 衬线大字，模糊渐入（about.md Section 2） */
export default function Quote() {
  return (
    <section className="mx-auto max-w-[320px] px-4 py-12" aria-label="项目引言">
      <Divider />
      <blockquote className="py-8 text-center">
        {LINES.map((line, i) => (
          <motion.p
            key={i}
            className="font-serif-sc text-[19px] font-semibold leading-7"
            style={{ color: 'var(--text-hi)' }}
            initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, delay: i * 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            {line}
          </motion.p>
        ))}
      </blockquote>
      <Divider />
    </section>
  );
}
