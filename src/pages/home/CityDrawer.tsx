import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion, useDragControls } from 'framer-motion';
import { X, Shuffle } from 'lucide-react';
import type { CityGroup, Station } from '@/lib/radio';
import { usePlayer } from '@/store/player';
import StationListItem from '@/components/StationListItem';

export type DrawerSnap = 'collapsed' | 'half' | 'full';

interface Props {
  group: CityGroup | null; // 当前城市（或省份聚合）
  title?: string;
  open: boolean;
  onClose: () => void;
  onSnapChange?: (snap: DrawerSnap) => void;
}

const DRAWER_H = 0.85; // 85vh

function snapToY(snap: DrawerSnap, vh: number): number {
  if (snap === 'full') return 0;
  if (snap === 'half') return vh * (DRAWER_H - 0.45);
  return vh * DRAWER_H - 120;
}

/** 城市电台底部抽屉 — home.md Section 3（三档吸附） */
export default function CityDrawer({ group, title, open, onClose, onSnapChange }: Props) {
  return (
    <AnimatePresence>
      {open && group && (
        <DrawerPanel group={group} title={title} onClose={onClose} onSnapChange={onSnapChange} />
      )}
    </AnimatePresence>
  );
}

function DrawerPanel({
  group,
  title,
  onClose,
  onSnapChange,
}: {
  group: CityGroup;
  title?: string;
  onClose: () => void;
  onSnapChange?: (snap: DrawerSnap) => void;
}) {
  const { play } = usePlayer();
  const [snap, setSnap] = useState<DrawerSnap>('half');
  const dragControls = useDragControls();
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const yRef = useRef(vh * DRAWER_H);

  const applySnap = useCallback(
    (next: DrawerSnap) => {
      setSnap(next);
      onSnapChange?.(next);
    },
    [onSnapChange],
  );

  const shuffle = () => {
    if (group.stations.length === 0) return;
    const pick: Station = group.stations[Math.floor(Math.random() * group.stations.length)];
    play(pick);
  };

  const name = title ?? group.city;
  const count = group.stations.length;

  return (
    <>
      {/* 半透明遮罩（仅全开时） */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: snap === 'full' ? 0.4 : 0 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[35] bg-black lg:hidden"
        style={{ pointerEvents: snap === 'full' ? 'auto' : 'none' }}
        onClick={onClose}
        aria-hidden
      />
      <motion.div
        key="city-drawer"
        initial={{ y: vh }}
        animate={{ y: snapToY(snap, vh) }}
        exit={{ y: vh }}
        transition={{ type: 'spring', stiffness: 400, damping: 35 }}
        drag="y"
        dragListener={false}
        dragControls={dragControls}
        dragConstraints={{ top: 0, bottom: snapToY('collapsed', vh) }}
        dragElastic={0.1}
        onDrag={(_e, info) => {
          yRef.current = info.point.y;
        }}
        onDragEnd={(_e, info) => {
          const current = Math.min(Math.max(yRef.current, 0), snapToY('collapsed', vh));
          const targets: Array<[DrawerSnap, number]> = [
            ['full', snapToY('full', vh)],
            ['half', snapToY('half', vh)],
            ['collapsed', snapToY('collapsed', vh)],
          ];
          // 快速下甩直接收起
          if (info.velocity.y > 800 && snap === 'half') {
            applySnap('collapsed');
            return;
          }
          let best: DrawerSnap = 'half';
          let bestDist = Infinity;
          for (const [s, y] of targets) {
            const d = Math.abs(current - y);
            if (d < bestDist) {
              bestDist = d;
              best = s;
            }
          }
          applySnap(best);
        }}
        className="fixed inset-x-0 bottom-0 z-[36] flex flex-col rounded-t-[20px] lg:hidden"
        style={{
          height: `${DRAWER_H * 100}vh`,
          background: 'var(--bg-panel)',
          borderTop: '1px solid var(--hairline)',
          boxShadow: '0 -12px 40px rgba(0,0,0,0.5)',
        }}
        role="dialog"
        aria-label={`${name} 电台列表`}
      >
        {/* 拖拽把手 */}
        <div
          className="flex shrink-0 cursor-grab justify-center pb-1 pt-2.5 active:cursor-grabbing"
          style={{ touchAction: 'none' }}
          onPointerDown={(e) => dragControls.start(e)}
        >
          <span className="h-1 w-9 rounded-full" style={{ background: 'var(--text-low)' }} />
        </div>

        {/* 头部行（可拖拽） */}
        <div
          className="flex h-[52px] shrink-0 items-center justify-between px-4"
          style={{ touchAction: 'none' }}
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest('button')) return;
            dragControls.start(e);
          }}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="glow-breathe h-2 w-2 shrink-0 rounded-full" style={{ background: 'var(--signal)' }} aria-hidden />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={name}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.15 }}
                className="truncate text-lg font-bold"
                style={{ color: 'var(--text-hi)' }}
              >
                {name}
              </motion.span>
            </AnimatePresence>
            <span className="shrink-0 text-xs" style={{ color: 'var(--text-mid)' }}>
              {count} 个电台
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={shuffle}
              className="flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium"
              style={{ border: '1px solid var(--signal)', color: 'var(--signal)' }}
              aria-label="随机播放"
            >
              <Shuffle size={13} />
              随机播放
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭"
              className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/5"
              style={{ color: 'var(--text-mid)' }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* 电台列表 */}
        <div
          className="min-h-0 flex-1 overflow-y-auto px-2 pb-4"
          style={{ touchAction: 'pan-y', overscrollBehavior: 'contain' }}
        >
          {group.stations.map((s, i) => (
            <StationListItem key={s.stationuuid} station={s} index={i} />
          ))}
          {snap === 'collapsed' && (
            <button
              type="button"
              className="mt-1 w-full rounded-xl py-3 text-center text-xs"
              style={{ color: 'var(--signal)' }}
              onClick={() => applySnap('half')}
            >
              展开全部 {count} 个电台
            </button>
          )}
        </div>
      </motion.div>
    </>
  );
}
