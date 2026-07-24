import { Outlet } from 'react-router';
import Navbar from '@/components/Navbar';
import BottomTabBar, { SideRail } from '@/components/BottomTabBar';
import GlobalPlayerBar from '@/components/GlobalPlayerBar';
import { ToastHost } from '@/components/Toast';
import { usePlayer } from '@/store/player';

/**
 * 全站布局：TopAppBar + 内容槽(<Outlet/>) + BottomTabBar(移动端)/SideRail(≥1024px) + 常驻 GlobalPlayerBar。
 * 底部预留：TabBar 56 + 播放器 64 + 间隙（播放器显示时）。
 */
export default function Layout() {
  const { station, minimized } = usePlayer();
  const playerVisible = station !== null && !minimized;

  return (
    <div className="flex min-h-[100dvh] flex-col" style={{ background: 'var(--bg-deep)' }}>
      <Navbar />
      <main
        className="mx-auto w-full max-w-[1400px] flex-1 lg:pl-[72px]"
        style={{
          paddingBottom: playerVisible
            ? 'calc(148px + env(safe-area-inset-bottom))'
            : 'calc(72px + env(safe-area-inset-bottom))',
        }}
      >
        <Outlet />
      </main>
      <SideRail />
      <BottomTabBar />
      <GlobalPlayerBar />
      <ToastHost />
    </div>
  );
}
