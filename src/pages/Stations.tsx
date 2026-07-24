import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import type { Station } from '@/lib/radio';
import { groupByProvince, useStations } from '@/lib/radio';
import StationListItem from '@/components/StationListItem';
import SearchBar from '@/pages/stations/SearchBar';
import ProvinceChips from '@/pages/stations/ProvinceChips';
import { ChipsSkeleton, ListSkeleton } from '@/pages/stations/Skeletons';
import SearchEmpty from '@/pages/stations/SearchEmpty';
import { useStationSearch } from '@/pages/stations/useStationSearch';

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];
const BATCH = 30;
const ALL = '全部';
const TITLE = '全部电台';

interface RenderGroup {
  name: string;
  badge?: string;
  items: Station[];
}

/** 分组区块：sticky 分组头 + StationListItem 列表（桌面端双列卡片网格） */
function GroupSection({ group, startIndex }: { group: RenderGroup; startIndex: number }) {
  return (
    <section className="mt-2">
      <div
        className="sticky top-[158px] z-10 flex items-center justify-between px-4 py-2 backdrop-blur-md lg:top-[124px] lg:px-1"
        style={{
          background: 'rgba(10,15,30,0.9)',
          borderBottom: '1px solid var(--hairline)',
        }}
      >
        <span className="flex items-center gap-2 text-[15px] font-bold" style={{ color: 'var(--text-hi)' }}>
          {group.name}
          {group.badge && (
            <span
              className="rounded-full px-2 py-0.5 text-[10px] font-medium"
              style={{ background: 'var(--signal-dim)', color: 'var(--signal)' }}
            >
              {group.badge}
            </span>
          )}
        </span>
        <span className="font-mono-data text-[11px]" style={{ color: 'var(--text-low)' }}>
          {group.items.length}
        </span>
      </div>
      <div className="flex flex-col px-2 py-1 lg:grid lg:grid-cols-2 lg:gap-3 lg:px-0 lg:py-2">
        {group.items.map((s, i) => (
          <div
            key={s.stationuuid}
            className="transition-all duration-200 lg:rounded-2xl lg:border lg:border-[#FFFFFF14] lg:bg-[#101829] lg:py-2 lg:hover:-translate-y-0.5 lg:hover:shadow-[0_0_24px_#4ADE8026]"
          >
            <StationListItem station={s} index={startIndex + i} />
          </div>
        ))}
      </div>
    </section>
  );
}

/** 电台浏览页（/stations）— 搜索 + 省份分组浏览全部电台，见 stations.md */
export default function Stations() {
  const { stations, loading, source, retry } = useStations();
  const search = useStationSearch(stations);
  const [province, setProvince] = useState<string>(ALL);
  const [visibleCount, setVisibleCount] = useState(BATCH);
  const [stuck, setStuck] = useState(false);
  const [searchParams] = useSearchParams();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const stuckSentinelRef = useRef<HTMLDivElement>(null);
  const batchSentinelRef = useRef<HTMLDivElement>(null);

  // 从 TopAppBar 搜索图标进入（?focus=search）时自动聚焦搜索框
  useEffect(() => {
    if (searchParams.get('focus') !== 'search') return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 300);
    return () => window.clearTimeout(t);
  }, [searchParams]);

  // 吸顶状态检测（滚动越过标题区后加深背景）
  useEffect(() => {
    const el = stuckSentinelRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => setStuck(!entries[0].isIntersecting),
      { rootMargin: '-57px 0px 0px 0px', threshold: 0 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const selectProvince = useCallback((name: string) => {
    setProvince(name);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // 省份 chips：全部 + 按电台数降序
  const provinces = useMemo(() => {
    const grouped = groupByProvince(stations);
    return [
      { name: ALL, count: stations.length },
      ...[...grouped.entries()].map(([name, arr]) => ({ name, count: arr.length })),
    ];
  }, [stations]);

  const cityCount = useMemo(
    () => new Set(stations.map((s) => s.city || s.state).filter(Boolean)).size,
    [stations],
  );

  const viewKey = `${province}|${search.debouncedQuery}`;

  // 视图切换：渲染期间重置分批渲染（React 推荐的 adjust-state-during-render 模式）
  const [lastViewKey, setLastViewKey] = useState(viewKey);
  if (lastViewKey !== viewKey) {
    setLastViewKey(viewKey);
    setVisibleCount(BATCH);
  }

  // 组装分组：搜索模式（本地/远程）或浏览模式（省份过滤）
  const mode: 'local' | 'remote' | 'remote-loading' | 'empty' | 'browse' = search.active
    ? search.localResults.length > 0
      ? 'local'
      : !search.remoteFinished
        ? 'remote-loading'
        : search.remoteResults && search.remoteResults.length > 0
          ? 'remote'
          : 'empty'
    : 'browse';

  const groups = useMemo<RenderGroup[]>(() => {
    if (mode === 'remote') {
      return [{ name: '网络结果', badge: '来自 radio-browser', items: search.remoteResults ?? [] }];
    }
    const base = mode === 'local' ? search.localResults : stations;
    const filtered = province === ALL ? base : base.filter((s) => (s.state || '其他') === province);
    return [...groupByProvince(filtered).entries()].map(([name, items]) => ({ name, items }));
  }, [mode, stations, search.localResults, search.remoteResults, province]);

  const totalFiltered = useMemo(() => groups.reduce((n, g) => n + g.items.length, 0), [groups]);

  // 分批渲染：仅全国浏览模式；选中省份 / 搜索时全部展示
  const unlimited = mode !== 'browse' || province !== ALL;
  const renderedGroups = useMemo(() => {
    let remaining = unlimited ? Number.POSITIVE_INFINITY : visibleCount;
    const out: RenderGroup[] = [];
    for (const g of groups) {
      if (remaining <= 0) break;
      const items = g.items.slice(0, remaining);
      out.push({ ...g, items });
      remaining -= items.length;
    }
    return out;
  }, [groups, unlimited, visibleCount]);

  const renderedCount = renderedGroups.reduce((n, g) => n + g.items.length, 0);
  const hasMore = !unlimited && renderedCount < totalFiltered;

  // IntersectionObserver 触底加载下一批
  useEffect(() => {
    const el = batchSentinelRef.current;
    if (!el || !hasMore) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) setVisibleCount((c) => c + BATCH);
      },
      { rootMargin: '400px 0px 0px 0px' },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [hasMore, viewKey]);

  const showError = !loading && source === 'error' && stations.length === 0;

  return (
    <div>
      {/* Section 1 · 页面标题区 */}
      <div className="flex items-end justify-between px-4 pb-3 pt-6 lg:px-1">
        <h1
          className="font-serif-sc text-2xl font-semibold"
          style={{ color: 'var(--text-hi)' }}
          aria-label={TITLE}
        >
          {TITLE.split('').map((ch, i) => (
            <motion.span
              key={i}
              className="inline-block"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.45, ease: EASE, delay: i * 0.05 }}
              aria-hidden
            >
              {ch}
            </motion.span>
          ))}
        </h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="font-mono-data text-[11px] tracking-[0.08em]"
          style={{ color: 'var(--text-low)' }}
        >
          {stations.length} 个频率 · {cityCount} 座城市
        </motion.p>
      </div>

      {/* 吸顶检测哨兵 */}
      <div ref={stuckSentinelRef} className="h-px" aria-hidden />

      {/* Section 2+3 · 吸顶搜索框 + 省份 chips */}
      <div
        className="sticky top-14 z-30 transition-[background-color,border-color] duration-200"
        style={{
          background: stuck ? 'rgba(16,24,41,0.92)' : 'transparent',
          borderBottom: stuck ? '1px solid var(--hairline)' : '1px solid transparent',
          backdropFilter: stuck ? 'blur(12px)' : undefined,
          WebkitBackdropFilter: stuck ? 'blur(12px)' : undefined,
        }}
      >
        <div className="px-4 py-2 lg:px-1 lg:py-3">
          <div className="lg:max-w-[480px]">
            <SearchBar value={search.query} onChange={search.setQuery} inputRef={inputRef} />
          </div>
          <div className="mt-2 lg:hidden">
            {loading ? (
              <ChipsSkeleton />
            ) : (
              <ProvinceChips items={provinces} active={province} onSelect={selectProvince} />
            )}
          </div>
        </div>
      </div>

      {/* Section 4 · 内容区：桌面端左省份竖列表 + 右电台网格 */}
      <div className="lg:flex lg:gap-8">
        <aside className="hidden lg:block lg:w-[260px] lg:shrink-0" aria-label="省份列表">
          <div className="no-scrollbar sticky top-[124px] max-h-[calc(100dvh-148px)] overflow-y-auto py-2 pl-1">
            {loading
              ? Array.from({ length: 10 }).map((_, i) => (
                  <div
                    key={i}
                    className="skeleton-pulse mb-1 h-11 rounded-lg"
                    style={{ background: 'var(--bg-elevated)' }}
                  />
                ))
              : provinces.map((p) => {
                  const selected = p.name === province;
                  return (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => selectProvince(p.name)}
                      aria-pressed={selected}
                      className="relative flex h-11 w-full cursor-pointer items-center justify-between rounded-lg px-3 text-left text-[14px] transition-colors duration-150 hover:bg-white/5"
                      style={{
                        background: selected ? 'var(--bg-elevated)' : 'transparent',
                        color: selected ? 'var(--text-hi)' : 'var(--text-mid)',
                      }}
                    >
                      {selected && (
                        <span
                          className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full"
                          style={{ background: 'var(--signal)' }}
                          aria-hidden
                        />
                      )}
                      <span className="truncate">{p.name}</span>
                      <span className="font-mono-data text-[11px]" style={{ color: 'var(--text-low)' }}>
                        {p.count}
                      </span>
                    </button>
                  );
                })}
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {loading ? (
            <ListSkeleton count={8} />
          ) : showError ? (
            <div className="flex flex-col items-center px-8 py-14 text-center">
              <img src="/empty-signal.png" alt="暂时没有信号" className="w-[220px]" />
              <p className="mt-6 text-[15px] font-medium" style={{ color: 'var(--text-hi)' }}>
                电台数据加载失败
              </p>
              <p className="mt-2 text-[13px]" style={{ color: 'var(--text-low)' }}>
                网络似乎不太稳定，请稍后重试
              </p>
              <button
                type="button"
                onClick={retry}
                className="mt-6 h-10 cursor-pointer rounded-full px-5 text-[13px] font-medium transition-colors hover:bg-white/5"
                style={{ border: '1px solid var(--hairline)', color: 'var(--text-mid)' }}
              >
                重新加载
              </button>
            </div>
          ) : mode === 'remote-loading' ? (
            <ListSkeleton count={6} />
          ) : mode === 'empty' ? (
            <SearchEmpty query={search.debouncedQuery} onClear={search.clear} />
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={viewKey}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                {(() => {
                  let acc = 0;
                  return renderedGroups.map((g) => {
                    const el = <GroupSection key={g.name} group={g} startIndex={acc} />;
                    acc += g.items.length;
                    return el;
                  });
                })()}

                {hasMore && <div ref={batchSentinelRef} className="h-px" aria-hidden />}

                {!hasMore && totalFiltered > 0 && (
                  <p
                    className="mx-4 mt-6 pt-6 text-center text-xs lg:mx-1"
                    style={{ color: 'var(--text-low)', borderTop: '1px solid var(--hairline)' }}
                  >
                    已经到底啦 · 共 {totalFiltered} 个电台
                  </p>
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}
