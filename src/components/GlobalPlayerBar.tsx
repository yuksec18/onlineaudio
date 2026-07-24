import { memo, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Play, Pause, RotateCcw, Volume2, X, Loader2, ChevronDown, Radio } from 'lucide-react';
import { usePlayer } from '@/store/player';

/** 4 条声波 eq 动画（仅播放中显示） */
export const EqBars = memo(function EqBars({ color = 'var(--signal)', size = 14 }: { color?: string; size?: number }) {
  const delays = [0, 0.15, 0.3, 0.45];
  return (
    <span className="flex items-end gap-[2px]" style={{ height: size }} aria-hidden>
      {delays.map((d) => (
        <span
          key={d}
          className="eq-bar w-[2.5px] rounded-full"
          style={{ background: color, height: size, animationDelay: `${d}s` }}
        />
      ))}
    </span>
  );
});

function StationFavicon({ src, playing }: { src: string; playing: boolean }) {
  const [errSrc, setErrSrc] = useState('');
  const err = errSrc === src;
  return (
    <span className="relative block h-10 w-10 shrink-0">
      {playing && (
        <>
          {[0, 0.6, 1.2].map((d) => (
            <span
              key={d}
              className="ripple-ring absolute inset-0 rounded-[10px]"
              style={{ border: '1.5px solid var(--signal)', animationDelay: `${d}s` }}
              aria-hidden
            />
          ))}
        </>
      )}
      <img
        src={!src || err ? './station-fallback.png' : src}
        alt=""
        className="h-10 w-10 rounded-[10px] object-cover"
        style={playing ? { boxShadow: '0 0 0 2px var(--signal)' } : undefined}
        onError={() => setErrSrc(src)}
        loading="lazy"
      />
    </span>
  );
}

/** 全局悬浮播放器条 — design.md §6.3 */
export default function GlobalPlayerBar() {
  const { status, station, volume, minimized, pause, resume, retry, close, setVolume, setMinimized } = usePlayer();
  const [volOpen, setVolOpen] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  // 点击外部关闭音量弹层
  useEffect(() => {
    if (!volOpen) return;
    const onDown = (e: PointerEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) setVolOpen(false);
    };
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, [volOpen]);

  const visible = station !== null && status !== 'idle';
  const playing = status === 'playing';
  const loading = status === 'loading';
  const error = status === 'error';

  if (!visible) return null;

  const subline = error
    ? '流加载失败 · 点击重试'
    : [station.city || station.state, station.bitrate ? `${station.bitrate} kbps` : '', station.tags.split(',')[0]]
        .filter(Boolean)
        .join(' · ');

  return (
    <>
      {/* 收起态：48px 圆形悬浮球 */}
      <AnimatePresence>
        {minimized && (
          <motion.button
            key="mini-ball"
            type="button"
            aria-label="展开播放器"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            onClick={() => setMinimized(false)}
            className="fixed z-50 flex h-12 w-12 items-center justify-center rounded-full"
            style={{
              right: 16,
              bottom: 'calc(72px + env(safe-area-inset-bottom))',
              background: 'var(--bg-panel)',
              border: '1px solid var(--hairline)',
              boxShadow: playing ? '0 0 24px #4ADE8040' : '0 8px 24px rgba(0,0,0,0.4)',
            }}
          >
            {playing ? <EqBars size={18} /> : <Radio size={20} style={{ color: 'var(--signal)' }} />}
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!minimized && (
          <motion.div
            key="player-bar"
            ref={barRef}
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={(_e, info) => {
              if (info.offset.x > 80 || info.velocity.x > 500) setMinimized(true);
            }}
            className="fixed z-50 flex h-16 items-center gap-3 rounded-2xl px-3 backdrop-blur-md lg:left-auto lg:right-6 lg:w-[400px]"
            style={{
              left: 12,
              right: 12,
              bottom: 'calc(64px + env(safe-area-inset-bottom))',
              background: 'rgba(16,24,41,0.92)',
              border: '1px solid var(--hairline)',
              boxShadow: playing ? '0 0 24px #4ADE8040' : '0 8px 32px rgba(0,0,0,0.45)',
            }}
          >
            {/* 错误态左缘红条 */}
            {error && (
              <span
                className="absolute left-0 top-1/2 h-9 w-[3px] -translate-y-1/2 rounded-r-full"
                style={{ background: 'var(--danger)' }}
                aria-hidden
              />
            )}

            <StationFavicon src={station.favicon} playing={playing} />

            {/* 台名 + 副信息（点击错误重试） */}
            <button
              type="button"
              className="flex min-w-0 flex-1 flex-col items-start gap-0.5 text-left"
              onClick={() => error && retry()}
              aria-label={error ? '重试播放' : undefined}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={station.stationuuid}
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -10, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="w-full truncate text-[15px] font-medium"
                  style={{ color: 'var(--text-hi)' }}
                >
                  {station.name}
                </motion.span>
              </AnimatePresence>
              <span className="flex w-full items-center gap-2">
                <span
                  className="truncate text-xs"
                  style={{ color: error ? 'var(--danger)' : 'var(--text-mid)' }}
                >
                  {subline}
                </span>
                {playing && <EqBars />}
              </span>
            </button>

            {/* 音量（桌面滑杆 / 移动弹层） */}
            <div className="relative">
              <button
                type="button"
                aria-label="音量"
                className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/5 lg:hidden"
                style={{ color: 'var(--text-mid)' }}
                onClick={() => setVolOpen((v) => !v)}
              >
                <Volume2 size={19} />
              </button>
              <span className="hidden h-11 items-center gap-2 lg:flex">
                <Volume2 size={17} style={{ color: 'var(--text-mid)' }} />
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={volume}
                  aria-label="音量"
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="h-1 w-20 cursor-pointer appearance-none rounded-full"
                  style={{
                    background: `linear-gradient(to right, var(--amber) ${volume * 100}%, var(--bg-elevated) ${volume * 100}%)`,
                  }}
                />
              </span>
              {volOpen && (
                <div
                  className="absolute bottom-12 left-1/2 flex h-28 w-10 -translate-x-1/2 items-center justify-center rounded-xl py-2"
                  style={{ background: 'var(--bg-elevated)', border: '1px solid var(--hairline)' }}
                >
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={volume}
                    aria-label="音量"
                    onChange={(e) => setVolume(Number(e.target.value))}
                    className="h-20 w-1 cursor-pointer appearance-none rounded-full"
                    style={{
                      writingMode: 'vertical-lr',
                      direction: 'rtl',
                      background: `linear-gradient(to top, var(--amber) ${volume * 100}%, var(--bg-deep) ${volume * 100}%)`,
                    }}
                  />
                </div>
              )}
            </div>

            {/* 播放/暂停/重试 主按钮 */}
            <button
              type="button"
              aria-label={error ? '重试' : playing || loading ? '暂停' : '播放'}
              onClick={() => {
                if (error) retry();
                else if (playing || loading) pause();
                else resume();
              }}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-transform active:scale-95"
              style={
                error
                  ? { background: 'var(--amber)', color: '#0A0F1E' }
                  : { background: 'var(--grad-signal)', color: '#0A0F1E' }
              }
            >
              {loading ? (
                <Loader2 size={19} className="animate-spin" />
              ) : error ? (
                <RotateCcw size={19} />
              ) : playing ? (
                <Pause size={19} fill="currentColor" />
              ) : (
                <Play size={19} fill="currentColor" className="ml-0.5" />
              )}
            </button>

            {/* 收起 / 关闭 */}
            <button
              type="button"
              aria-label="收起播放器"
              onClick={() => setMinimized(true)}
              className="hidden h-11 w-6 items-center justify-center rounded-full hover:bg-white/5 sm:flex"
              style={{ color: 'var(--text-low)' }}
            >
              <ChevronDown size={16} />
            </button>
            <button
              type="button"
              aria-label="关闭播放器"
              onClick={close}
              className="flex h-11 w-6 shrink-0 items-center justify-center rounded-full hover:bg-white/5"
              style={{ color: 'var(--text-low)' }}
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
