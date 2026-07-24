import { motion } from 'framer-motion';
import { ExternalLink, Heart } from 'lucide-react';
import { toast } from '@/components/Toast';

/** 页脚（about.md Section 8） */
export default function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.4 }}
      className="mt-12 px-4 pb-10 pt-8 text-center"
      style={{ borderTop: '1px solid var(--hairline)' }}
    >
      <div className="flex items-center justify-center gap-2">
        <img src="/logo.svg" alt="声波中国 Logo" className="h-5 w-5" />
        <span className="text-[13px] font-semibold" style={{ color: 'var(--text-hi)' }}>
          声波中国
        </span>
      </div>

      <p
        className="mt-2 flex items-center justify-center gap-1 text-[11px]"
        style={{ color: 'var(--text-low)' }}
      >
        点哪里，听哪里 · Made with
        <Heart size={11} style={{ color: 'var(--amber)' }} fill="var(--amber)" aria-hidden />
        and open data
      </p>

      <nav className="mt-3 flex items-center justify-center gap-4 text-xs" aria-label="相关链接">
        <a
          href="https://www.radio-browser.info"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-0.5 hover:underline"
          style={{ color: 'var(--text-mid)' }}
        >
          radio-browser
          <ExternalLink size={11} aria-hidden />
        </a>
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline"
          style={{ color: 'var(--text-mid)' }}
        >
          GitHub
        </a>
        <button
          type="button"
          onClick={() => toast('感谢关注！可在 radio-browser 社区提交电台问题', 'info')}
          className="hover:underline"
          style={{ color: 'var(--text-mid)' }}
        >
          意见建议
        </button>
      </nav>
    </motion.footer>
  );
}
