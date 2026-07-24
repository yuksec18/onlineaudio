import { Link } from 'react-router';
import { Radio } from 'lucide-react';

export default function Footer() {
  return (
    <footer
      className="mt-8 px-4 py-8 lg:pl-[88px]"
      style={{ borderTop: '1px solid var(--hairline)' }}
    >
      <div className="mx-auto flex max-w-[1400px] flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2.5">
          <img src="./logo.svg" alt="" className="h-5 w-5" />
          <span className="font-serif-sc text-sm font-semibold" style={{ color: 'var(--text-hi)' }}>
            声波中国
          </span>
          <span className="text-xs" style={{ color: 'var(--text-low)' }}>
            点哪里，听哪里
          </span>
        </div>
        <nav className="flex items-center gap-5 text-xs" style={{ color: 'var(--text-mid)' }} aria-label="页脚导航">
          <Link to="/stations" className="hover:opacity-80">电台浏览</Link>
          <Link to="/favorites" className="hover:opacity-80">我的收藏</Link>
          <Link to="/about" className="hover:opacity-80">关于项目</Link>
        </nav>
        <p className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-low)' }}>
          <Radio size={12} style={{ color: 'var(--signal)' }} />
          数据来源：Radio Browser 开放社区 · 流版权归各电台所有
        </p>
      </div>
    </footer>
  );
}
