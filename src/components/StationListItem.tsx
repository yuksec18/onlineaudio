import { memo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Play, Copy, Info } from 'lucide-react';
import type { Station } from '@/lib/radio';
import { usePlayer } from '@/store/player';
import { useFavorites } from '@/store/favorites';
import { toast } from '@/components/Toast';
import { EqBars } from '@/components/GlobalPlayerBar';

interface Props {
  station: Station;
  index?: number;
}

/** 电台列表项 — design.md §6.4（全站复用） */
const StationListItem = memo(function StationListItem({ station, index = 0 }: Props) {
  const { station: current, status, play } = usePlayer();
  const { isFavorite, toggle } = useFavorites();
  const [favErr, setFavErr] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pressTimer = useRef<number | null>(null);

  const isCurrent = current?.stationuuid === station.stationuuid;
  const playing = isCurrent && status === 'playing';
  const fav = isFavorite(station.stationuuid);

  const handlePlay = () => {
    play(station);
  };

  const handleFav = (e: React.MouseEvent) => {
    e.stopPropagation();
    const added = toggle(station);
    toast(added ? '已收藏' : '已取消收藏', added ? 'success' : 'info');
  };

  const copyUrl = () => {
    navigator.clipboard
      ?.writeText(station.url_resolved)
      .then(() => toast('流地址已复制'))
      .catch(() => toast('复制失败', 'error'));
    setMenuOpen(false);
  };

  const showDetail = () => {
    toast(`${station.name} · ${station.city || station.state || '未知地区'} · ${station.bitrate || '--'} kbps`, 'info');
    setMenuOpen(false);
  };

  // 长按（移动端）/ 右键（桌面）操作菜单
  const onPressStart = () => {
    pressTimer.current = window.setTimeout(() => setMenuOpen(true), 500);
  };
  const onPressEnd = () => {
    if (pressTimer.current !== null) {
      window.clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: Math.min(index, 10) * 0.04 }}
      className="relative"
    >
      <div
        role="button"
        tabIndex={0}
        aria-label={`播放 ${station.name}`}
        onClick={handlePlay}
        onKeyDown={(e) => e.key === 'Enter' && handlePlay()}
        onContextMenu={(e) => {
          e.preventDefault();
          setMenuOpen(true);
        }}
        onPointerDown={onPressStart}
        onPointerUp={onPressEnd}
        onPointerLeave={onPressEnd}
        className="relative flex h-[68px] w-full cursor-pointer items-center gap-3 rounded-xl px-3 transition-colors"
        style={{ background: isCurrent ? 'var(--bg-elevated)' : 'transparent' }}
      >
        {isCurrent && (
          <span
            className="absolute left-0 top-1/2 h-8 w-[3px] -translate-y-1/2 rounded-r-full"
            style={{ background: 'var(--signal)' }}
            aria-hidden
          />
        )}

        <img
          src={!station.favicon || favErr ? './station-fallback.png' : station.favicon}
          alt=""
          className="h-11 w-11 shrink-0 rounded-[10px] object-cover"
          loading="lazy"
          onError={() => setFavErr(true)}
        />

        <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
          <span className="w-full truncate text-left text-[15px] font-medium" style={{ color: 'var(--text-hi)' }}>
            {station.name}
          </span>
          <span className="w-full truncate text-left text-xs" style={{ color: 'var(--text-low)' }}>
            {[station.city || station.state, station.tags.split(',').slice(0, 2).join(' · ')]
              .filter(Boolean)
              .join(' · ')}
          </span>
        </span>

        {playing && <EqBars />}

        {isCurrent && status === 'paused' && (
          <Play size={16} style={{ color: 'var(--signal)' }} aria-hidden />
        )}

        <motion.button
          type="button"
          aria-label={fav ? '取消收藏' : '收藏'}
          aria-pressed={fav}
          whileTap={{ scale: 1.3 }}
          transition={{ type: 'spring', stiffness: 380, damping: 20 }}
          onClick={handleFav}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-white/5"
        >
          <Star
            size={19}
            style={{ color: fav ? 'var(--amber)' : 'var(--text-low)' }}
            fill={fav ? 'var(--amber)' : 'none'}
          />
        </motion.button>
      </div>

      {/* 操作菜单 */}
      {menuOpen && (
        <>
          <button
            type="button"
            aria-label="关闭菜单"
            className="fixed inset-0 z-[60] cursor-default bg-black/30"
            onClick={() => setMenuOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.15 }}
            className="absolute right-2 top-14 z-[61] w-44 overflow-hidden rounded-xl py-1 shadow-xl"
            style={{ background: 'var(--bg-elevated)', border: '1px solid var(--hairline)' }}
          >
            <button
              type="button"
              className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-[13px] hover:bg-white/5"
              style={{ color: 'var(--text-hi)' }}
              onClick={(e) => {
                e.stopPropagation();
                handleFav(e);
                setMenuOpen(false);
              }}
            >
              <Star size={15} style={{ color: 'var(--amber)' }} />
              {fav ? '取消收藏' : '收藏'}
            </button>
            <button
              type="button"
              className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-[13px] hover:bg-white/5"
              style={{ color: 'var(--text-hi)' }}
              onClick={copyUrl}
            >
              <Copy size={15} style={{ color: 'var(--text-mid)' }} />
              复制流地址
            </button>
            <button
              type="button"
              className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-[13px] hover:bg-white/5"
              style={{ color: 'var(--text-hi)' }}
              onClick={showDetail}
            >
              <Info size={15} style={{ color: 'var(--text-mid)' }} />
              电台详情
            </button>
          </motion.div>
        </>
      )}
    </motion.div>
  );
});

export default StationListItem;
