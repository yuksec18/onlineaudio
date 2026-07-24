import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { DndContext, PointerSensor, KeyboardSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import { HardDrive, ListChecks, Play, Shuffle, Download } from 'lucide-react';
import { usePlayer } from '@/store/player';
import { useFavorites, getFavorites, addFavorite, removeFavorite } from '@/store/favorites';
import type { FavoriteSnapshot } from '@/store/favorites';
import { toast } from '@/components/Toast';
import FavoriteRow from '@/pages/favorites/FavoriteRow';
import { snapshotToStation } from '@/pages/favorites/utils';
import type { UndoPayload } from '@/pages/favorites/UndoBar';
import UndoBar from '@/pages/favorites/UndoBar';
import EmptyState from '@/pages/favorites/EmptyState';
import ManageBar from '@/pages/favorites/ManageBar';

const ORDER_KEY = 'sc:favorites-order';

function loadOrder(): string[] {
  try {
    const raw = localStorage.getItem(ORDER_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function saveOrder(ids: string[]) {
  try {
    localStorage.setItem(ORDER_KEY, JSON.stringify(ids));
  } catch {
    // 存储失败不影响功能
  }
}

interface RemovedRecord {
  favs: FavoriteSnapshot[];
  orderIds: string[]; // 移除前的完整展示顺序
}

/** 收藏页 — /favorites（favorites.md） */
export default function Favorites() {
  const { favorites, exportAll } = useFavorites();
  const { play, status, station } = usePlayer();

  const [order, setOrder] = useState<string[]>(loadOrder);
  const [manageMode, setManageMode] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [undo, setUndo] = useState<UndoPayload | null>(null);
  const removedRef = useRef<RemovedRecord | null>(null);
  const undoKeyRef = useRef(0);
  const dndActiveRef = useRef(false);
  const suppressClickRef = useRef(false);
  const playAllRef = useRef<{ ids: string[]; idx: number } | null>(null);
  const [shuffleSpin, setShuffleSpin] = useState(0);

  // 展示顺序：新收藏（未参与排序的）在最前，其后按用户拖拽顺序
  const displayed = useMemo(() => {
    const map = new Map(favorites.map((f) => [f.stationuuid, f]));
    const ordered = order.filter((id) => map.has(id)).map((id) => map.get(id)!);
    const fresh = favorites.filter((f) => !order.includes(f.stationuuid));
    return [...fresh, ...ordered];
  }, [favorites, order]);

  const displayedIds = useMemo(() => displayed.map((f) => f.stationuuid), [displayed]);

  /* ---------------- 移除 + 撤销 ---------------- */

  const commitRemoval = useCallback(
    (favs: FavoriteSnapshot[], orderIds: string[]) => {
      removedRef.current = { favs, orderIds };
      setUndo({
        key: ++undoKeyRef.current,
        label: favs[0]?.name ?? '',
        count: favs.length,
        onUndo: () => {
          const rec = removedRef.current;
          if (!rec) return;
          rec.favs.forEach((f) => addFavorite(snapshotToStation(f)));
          setOrder(rec.orderIds);
          saveOrder(rec.orderIds);
          removedRef.current = null;
          toast('已恢复收藏');
        },
      });
    },
    [],
  );

  const removeOne = useCallback(
    (uuid: string) => {
      const fav = displayed.find((f) => f.stationuuid === uuid);
      if (!fav) return;
      const orderIds = displayedIds;
      removeFavorite(uuid);
      commitRemoval([fav], orderIds);
    },
    [displayed, displayedIds, commitRemoval],
  );

  const expireUndo = useCallback(() => {
    setUndo(null);
    removedRef.current = null;
  }, []);

  /* ---------------- 管理模式 ---------------- */

  const toggleSelect = useCallback((uuid: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(uuid)) next.delete(uuid);
      else next.add(uuid);
      return next;
    });
  }, []);

  const exitManage = useCallback(() => {
    setManageMode(false);
    setSelected(new Set());
  }, []);

  const selectAll = useCallback(() => {
    setSelected((prev) =>
      prev.size === displayed.length ? new Set() : new Set(displayedIds),
    );
  }, [displayed.length, displayedIds]);

  const removeSelected = useCallback(() => {
    const favs = displayed.filter((f) => selected.has(f.stationuuid));
    if (favs.length === 0) return;
    const orderIds = displayedIds;
    favs.forEach((f) => removeFavorite(f.stationuuid));
    commitRemoval(favs, orderIds);
    exitManage();
  }, [displayed, displayedIds, selected, commitRemoval, exitManage]);

  /* ---------------- 拖拽排序 ---------------- */

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { delay: 250, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const onDragStart = useCallback(() => {
    dndActiveRef.current = true;
  }, []);

  const onDragEnd = useCallback(
    (e: DragEndEvent) => {
      dndActiveRef.current = false;
      // 抑制拖拽结束后的误触点击
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 200);
      const { active, over } = e;
      if (!over || active.id === over.id) return;
      const oldIndex = displayedIds.indexOf(String(active.id));
      const newIndex = displayedIds.indexOf(String(over.id));
      if (oldIndex < 0 || newIndex < 0) return;
      const next = arrayMove(displayedIds, oldIndex, newIndex);
      setOrder(next);
      saveOrder(next);
    },
    [displayedIds],
  );

  /* ---------------- 播放全部 / 随机一台 ---------------- */

  const playAll = useCallback(() => {
    if (displayed.length === 0) return;
    playAllRef.current = { ids: displayedIds, idx: 0 };
    play(snapshotToStation(displayed[0]));
    toast(`开始播放全部收藏（共 ${displayed.length} 台）`);
  }, [displayed, displayedIds, play]);

  // 播放全部进行中：失败自动跳下一台
  useEffect(() => {
    const session = playAllRef.current;
    if (!session) return;
    if (status === 'error' && station) {
      const nextIdx = session.idx + 1;
      if (nextIdx < session.ids.length) {
        toast(`「${station.name}」无法播放，已跳过`, 'info');
        const nextFav = favorites.find((f) => f.stationuuid === session.ids[nextIdx]);
        session.idx = nextIdx;
        if (nextFav) {
          play(snapshotToStation(nextFav));
        } else {
          playAllRef.current = null;
        }
      } else {
        playAllRef.current = null;
        toast('收藏列表已全部尝试完毕', 'info');
      }
    } else if (status === 'paused' || status === 'idle') {
      // 用户主动暂停/关闭，结束连播
      playAllRef.current = null;
    }
  }, [status, station, favorites, play]);

  // 用户手动切到队列外电台时取消连播
  useEffect(() => {
    const session = playAllRef.current;
    if (session && station && !session.ids.includes(station.stationuuid)) {
      playAllRef.current = null;
    }
  }, [station]);

  // 连播中当前播放项自动滚动入视口
  useEffect(() => {
    if (!playAllRef.current || !station) return;
    document
      .getElementById(`fav-item-${station.stationuuid}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [station]);

  const playRandom = useCallback(() => {
    if (displayed.length === 0) return;
    setShuffleSpin((s) => s + 360);
    playAllRef.current = null;
    const pick = displayed[Math.floor(Math.random() * displayed.length)];
    // 图标旋转后再切台，反馈更连贯
    window.setTimeout(() => {
      play(snapshotToStation(pick));
      toast(`随机播放「${pick.name}」`);
    }, 380);
  }, [displayed, play]);

  /* ---------------- 导出 ---------------- */

  const handleExport = useCallback(() => {
    const data = JSON.stringify(getFavorites(), null, 2);
    try {
      navigator.clipboard?.writeText(data).catch(() => undefined);
    } catch {
      // 剪贴板不可用时仅下载文件
    }
    exportAll();
    toast('收藏数据已复制，可粘贴保存');
  }, [exportAll]);

  /* ---------------- 渲染 ---------------- */

  const title = '我的收藏';

  return (
    <div className="mx-auto w-full max-w-[720px] px-4 pt-6">
      {/* Section 1 · 标题区 */}
      <h1
        className="font-serif-sc text-2xl font-semibold"
        style={{ color: 'var(--text-hi)' }}
        aria-label={title}
      >
        {title.split('').map((ch, i) => (
          <motion.span
            key={i}
            className="inline-block"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden
          >
            {ch}
          </motion.span>
        ))}
      </h1>
      <motion.p
        className="mt-1.5 flex items-center gap-1.5 text-xs"
        style={{ color: 'var(--text-mid)' }}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      >
        <HardDrive size={13} aria-hidden />
        {favorites.length} 个珍藏的频率 · 保存在本设备
      </motion.p>

      {favorites.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          {/* Section 2 · 快捷操作条 */}
          <div className="mt-5 flex items-center gap-2">
            <motion.button
              type="button"
              onClick={playAll}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.35, delay: 0, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-9 items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold"
              style={{ background: 'var(--grad-signal)', color: '#0A0F1E' }}
              aria-label="从第一台开始顺序播放全部收藏"
            >
              <Play size={15} fill="currentColor" aria-hidden />
              播放全部
            </motion.button>

            <motion.button
              type="button"
              onClick={playRandom}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.35, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-9 items-center gap-1.5 rounded-full border px-4 text-[13px] font-medium"
              style={{ borderColor: 'var(--signal)', color: 'var(--signal)' }}
              aria-label="随机播放一台收藏电台"
            >
              <motion.span
                className="flex"
                animate={{ rotate: shuffleSpin }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <Shuffle size={15} aria-hidden />
              </motion.span>
              随机一台
            </motion.button>

            <motion.button
              type="button"
              onClick={() => (manageMode ? exitManage() : setManageMode(true))}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.35, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-9 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium"
              style={{
                background: manageMode ? 'var(--signal-dim)' : 'var(--bg-elevated)',
                color: manageMode ? 'var(--signal)' : 'var(--text-mid)',
              }}
              aria-pressed={manageMode}
              aria-label="切换收藏管理模式"
            >
              <ListChecks size={15} aria-hidden />
              {manageMode ? '完成' : '管理'}
            </motion.button>
          </div>

          {/* Section 3 · 收藏列表 */}
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis]}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            onDragCancel={() => {
              dndActiveRef.current = false;
            }}
          >
            <SortableContext items={displayedIds} strategy={verticalListSortingStrategy}>
              <div className="mt-3 flex flex-col" role="list" aria-label="收藏的电台列表">
                <AnimatePresence initial={false}>
                  {displayed.map((fav, i) => (
                    <FavoriteRow
                      key={fav.stationuuid}
                      fav={fav}
                      index={i}
                      manageMode={manageMode}
                      selected={selected.has(fav.stationuuid)}
                      dndActiveRef={dndActiveRef}
                      suppressClickRef={suppressClickRef}
                      onToggleSelect={toggleSelect}
                      onRemove={removeOne}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </SortableContext>
          </DndContext>

          {/* Section 5 · 数据说明脚注 */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.3 }}
            className="mt-6 flex items-start justify-between gap-4 pt-4"
            style={{ borderTop: '1px solid var(--hairline)' }}
          >
            <p className="text-[11px] leading-5" style={{ color: 'var(--text-low)' }}>
              收藏仅保存在当前浏览器 localStorage
              <br />
              清除浏览器数据会导致收藏丢失
            </p>
            <button
              type="button"
              onClick={handleExport}
              className="flex h-11 shrink-0 items-center gap-1.5 rounded-full px-2 text-[12px] font-medium transition-colors hover:bg-white/5"
              style={{ color: 'var(--text-mid)' }}
              aria-label="导出收藏为 JSON"
            >
              <Download size={14} aria-hidden />
              导出
            </button>
          </motion.div>
        </>
      )}

      {/* 管理模式底部操作条 */}
      <ManageBar
        open={manageMode && favorites.length > 0}
        total={displayed.length}
        selectedCount={selected.size}
        onSelectAll={selectAll}
        onRemoveSelected={removeSelected}
        onCancel={exitManage}
      />

      {/* 移除撤销条 */}
      <UndoBar payload={undo} onExpire={expireUndo} />
    </div>
  );
}
