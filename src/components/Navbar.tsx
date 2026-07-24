import { Link, NavLink, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: '地图' },
  { to: '/stations', label: '电台' },
  { to: '/favorites', label: '收藏' },
  { to: '/about', label: '关于' },
];

/** TopAppBar — sticky top-0 z-50，高 56px 毛玻璃 */
export default function Navbar() {
  const navigate = useNavigate();

  return (
    <motion.header
      initial={{ y: -8, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-50 h-14 backdrop-blur-[12px]"
      style={{
        background: 'rgba(10,15,30,0.8)',
        borderBottom: '1px solid var(--hairline)',
      }}
    >
      <div className="mx-auto flex h-full max-w-[1400px] items-center justify-between px-4 lg:pl-[88px]">
        <Link to="/" className="flex items-center gap-2.5" aria-label="声波中国首页">
          <img src="./logo.svg" alt="声波中国 Logo" className="h-6 w-6" />
          <span className="font-serif-sc text-[17px] font-semibold" style={{ color: 'var(--text-hi)' }}>
            声波中国
          </span>
        </Link>

        {/* 桌面端导航 */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="主导航">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                  isActive ? '' : 'hover:bg-white/5'
                }`
              }
              style={({ isActive }) => ({
                color: isActive ? 'var(--signal)' : 'var(--text-mid)',
                background: isActive ? 'var(--signal-dim)' : undefined,
              })}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          aria-label="搜索电台"
          onClick={() => navigate('/stations?focus=search')}
          className="flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-white/5"
          style={{ color: 'var(--text-mid)' }}
        >
          <Search size={20} />
        </button>
      </div>
    </motion.header>
  );
}
