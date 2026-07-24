import { NavLink } from 'react-router';
import { motion } from 'framer-motion';
import { Compass, ListMusic, Star, Info } from 'lucide-react';
import { usePlayer } from '@/store/player';

const TABS = [
  { to: '/', label: '地图', icon: Compass },
  { to: '/stations', label: '电台', icon: ListMusic },
  { to: '/favorites', label: '收藏', icon: Star },
  { to: '/about', label: '关于', icon: Info },
];

/** 底部 TabBar（移动端 <1024px） */
export default function BottomTabBar() {
  const { status } = usePlayer();
  const active = status === 'playing' || status === 'loading';

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 lg:hidden"
      style={{
        background: 'var(--bg-panel)',
        borderTop: '1px solid var(--hairline)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
      aria-label="底部标签栏"
    >
      {/* 播放中频谱装饰线 */}
      {active && (
        <div
          className="absolute -top-[2px] left-0 h-[2px] w-full origin-left"
          style={{ background: 'var(--grad-signal)', opacity: 0.7 }}
        >
          <div className="eq-bar h-full w-full" style={{ background: 'inherit' }} />
        </div>
      )}
      <div className="flex h-14 items-stretch">
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.to === '/'}
            className="relative flex flex-1 flex-col items-center justify-center gap-0.5"
            aria-label={tab.label}
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span
                    className="absolute top-1 h-[3px] w-[3px] rounded-full"
                    style={{ background: 'var(--signal)' }}
                  />
                )}
                <motion.span
                  key={String(isActive)}
                  initial={isActive ? { scale: 0.85 } : false}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                  className="flex items-center justify-center"
                >
                  <tab.icon
                    size={22}
                    style={{ color: isActive ? 'var(--signal)' : 'var(--text-low)' }}
                  />
                </motion.span>
                <span
                  className="text-[10px] font-medium tracking-wide"
                  style={{ color: isActive ? 'var(--signal)' : 'var(--text-low)' }}
                >
                  {tab.label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

/** 左侧竖向导航（≥1024px，72px 宽） */
export function SideRail() {
  return (
    <nav
      className="fixed bottom-0 left-0 top-14 z-40 hidden w-[72px] flex-col items-center gap-1 pt-4 lg:flex"
      style={{
        background: 'var(--bg-panel)',
        borderRight: '1px solid var(--hairline)',
      }}
      aria-label="侧边导航"
    >
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.to === '/'}
          className="relative flex w-full flex-col items-center gap-1 py-2.5"
          aria-label={tab.label}
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <span
                  className="absolute left-0 top-1/2 h-8 w-[3px] -translate-y-1/2 rounded-r-full"
                  style={{ background: 'var(--signal)' }}
                />
              )}
              <tab.icon size={22} style={{ color: isActive ? 'var(--signal)' : 'var(--text-low)' }} />
              <span
                className="text-[10px] font-medium"
                style={{ color: isActive ? 'var(--signal)' : 'var(--text-low)' }}
              >
                {tab.label}
              </span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
