import { memo, useEffect, useRef } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Check, Trash2 } from 'lucide-react';
import type { FavoriteSnapshot } from '@/store/favorites';
import StationListItem from '@/components/StationListItem';
import { snapshotToStation, formatRelative } from '@/pages/favorites/utils';

interface Props {
  fav: FavoriteSnapshot;
  index: number;
  manageMode: boolean;
  selected: boolean;
  dndActiveRef: React.RefObject<boolean>;
  suppressClickRef: React.RefObject<boolean>;
  onToggleSelect: (uuid: string) => void;
  onRemove: (uuid: string) => void;
}

const SWIPE_THRESHOLD = -72;
const SWIPE_MAX = -120;

/** 收藏列表行 — 复用 StationListItem，叠加滑动删除 / 长按拖拽 / 管理勾选（favorites.md Section 3） */
const FavoriteRow = memo(function FavoriteRow({
  fav,
  index,
  manageMode,
  selected,
  dndActiveRef,
  suppressClickRef,
  onToggleSelect,
  onRemove,
}: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: fav.stationuuid });

  const x = useMotionValue(0);
  const deleteOpacity = useTransform(x, [SWIPE_THRESHOLD, 0], [1, 0]);

  const press = useRef<{ x: number; y: number; t: number; id: number } | null>(null);
  const swiping = useRef(false);
  const swiped = useRef(false); // 用于抑制滑动后的 click
  const manageRef = useRef(manageMode);
  useEffect(() => {
    manageRef.current = manageMode;
  }, [manageMode]);

  // 拖拽排序进行中时归位滑动层
  useEffect(() => {
    if (isDragging) {
      swiping.current = false;
      x.set(0);
    }
  }, [isDragging, x]);

  const onPointerDown = (e: React.PointerEvent) => {
    press.current = { x: e.clientX, y: e.clientY, t: Date.now(), id: e.pointerId };
    swiping.current = false;
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const p = press.current;
    if (!p || p.id !== e.pointerId || manageRef.current || dndActiveRef.current) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (!swiping.current) {
      // 仅识别快速左滑（长按留给 dnd-kit 排序）
      if (Date.now() - p.t < 260 && dx < -8 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        swiping.current = true;
        swiped.current = true;
      } else {
        return;
      }
    }
    x.set(Math.max(SWIPE_MAX, Math.min(0, dx)));
  };

  const endSwipe = () => {
    if (!swiping.current) {
      press.current = null;
      return;
    }
    swiping.current = false;
    press.current = null;
    if (x.get() < SWIPE_THRESHOLD) {
      animate(x, SWIPE_MAX, { duration: 0.12 }).then(() => onRemove(fav.stationuuid));
    } else {
      animate(x, 0, { type: 'spring', stiffness: 380, damping: 28 });
    }
  };

  const onClickCapture = (e: React.MouseEvent) => {
    // 滑动 / 拖拽后抑制整行点击播放
    if (swiped.current || suppressClickRef.current) {
      swiped.current = false;
      e.preventDefault();
      e.stopPropagation();
      swiped.current = false;
      return;
    }
    if (manageMode) {
      e.preventDefault();
      e.stopPropagation();
      onToggleSelect(fav.stationuuid);
      return;
    }
    // 拦截 StationListItem 星标：本页星标点击 = 移除（带撤销），不走 toggle
    const btn = (e.target as HTMLElement).closest('button');
    if (btn?.getAttribute('aria-label') === '取消收藏') {
      e.preventDefault();
      e.stopPropagation();
      onRemove(fav.stationuuid);
    }
  };

  return (
    <motion.div
      ref={setNodeRef}
      id={`fav-item-${fav.stationuuid}`}
      exit={{ height: 0, opacity: 0, x: -60, marginBottom: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden"
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 30 : undefined,
      }}
    >
      {/* 滑动删除背景 */}
      <motion.div
        aria-hidden
        className="absolute inset-0 flex items-center justify-end rounded-xl pr-5"
        style={{ background: 'rgba(248,113,113,0.16)', opacity: deleteOpacity }}
      >
        <Trash2 size={20} style={{ color: 'var(--danger)' }} />
      </motion.div>

      {/* 滑动层 */}
      <motion.div
        style={{ x, background: 'var(--bg-deep)' }}
        animate={{ scale: isDragging ? 1.03 : 1 }}
        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
        className="relative rounded-xl"
      >
        <div
          className="group relative flex items-center"
          style={{
            boxShadow: isDragging ? '0 12px 32px rgba(0,0,0,0.5), 0 0 24px #4ADE8040' : undefined,
            borderRadius: 12,
            background: isDragging ? 'var(--bg-panel)' : undefined,
          }}
          {...attributes}
          {...listeners}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endSwipe}
          onPointerCancel={endSwipe}
          onClickCapture={onClickCapture}
        >
          {/* 管理模式勾选框（左侧滑入） */}
          <motion.span
            initial={false}
            animate={{
              width: manageMode ? 32 : 0,
              x: manageMode ? 0 : -28,
              opacity: manageMode ? 1 : 0,
            }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            className="flex shrink-0 items-center justify-center overflow-hidden"
            aria-hidden={!manageMode}
          >
            <span
              className="flex h-5 w-5 items-center justify-center rounded-full border transition-colors"
              style={{
                borderColor: selected ? 'var(--signal)' : 'var(--text-low)',
                background: selected ? 'var(--signal)' : 'transparent',
              }}
            >
              {selected && <Check size={12} strokeWidth={3} style={{ color: '#0A0F1E' }} />}
            </span>
          </motion.span>

          <div className="min-w-0 flex-1">
            <StationListItem station={snapshotToStation(fav)} index={index} />
            <p
              className="-mt-1 pb-1.5 pl-[60px] text-left text-[11px]"
              style={{ color: 'var(--text-low)' }}
            >
              收藏于 {formatRelative(fav.addedAt)}
            </p>
          </div>

          {/* 桌面端 hover 出现的「移除」按钮 */}
          {!manageMode && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRemove(fav.stationuuid);
              }}
              className="absolute right-12 top-1/2 hidden h-8 -translate-y-1/2 rounded-full px-2 text-[11px] font-medium transition-colors hover:bg-white/5 lg:group-hover:block"
              style={{ color: 'var(--danger)' }}
              aria-label={`移除收藏 ${fav.name}`}
            >
              移除
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
});

export default FavoriteRow;
