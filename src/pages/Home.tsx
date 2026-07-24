import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, RotateCcw } from 'lucide-react';
import { useStations, groupByCity, groupByProvince, pickFeatured } from '@/lib/radio';
import type { CityGroup } from '@/lib/radio';
import { usePlayer } from '@/store/player';
import ChinaMap from '@/pages/home/ChinaMap';
import CityDrawer from '@/pages/home/CityDrawer';
import StatusBar from '@/pages/home/StatusBar';
import FeaturedRail, { FeaturedRailSkeleton } from '@/pages/home/FeaturedRail';
import StationListItem from '@/components/StationListItem';

/** 地图区域骨架（雷达扫描） */
function MapSkeleton() {
  return (
    <div className="absolute inset-0 flex items-center justify-center" style={{ background: 'var(--bg-deep)' }}>
      <div className="radar-scan h-40 w-40 rounded-full" />
    </div>
  );
}

/** 桌面端右侧常显电台面板 */
function DesktopPanel({
  cities,
  selected,
  onSelect,
  onBack,
}: {
  cities: CityGroup[];
  selected: CityGroup | null;
  onSelect: (c: CityGroup) => void;
  onBack: () => void;
}) {
  if (selected) {
    return (
      <div className="flex h-full flex-col">
        <div className="flex h-14 shrink-0 items-center gap-2 px-4" style={{ borderBottom: '1px solid var(--hairline)' }}>
          <button
            type="button"
            onClick={onBack}
            aria-label="返回城市列表"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/5"
            style={{ color: 'var(--text-mid)' }}
          >
            <ChevronLeft size={18} />
          </button>
          <span className="glow-breathe h-2 w-2 rounded-full" style={{ background: 'var(--signal)' }} aria-hidden />
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-hi)' }}>{selected.city}</h2>
          <span className="text-xs" style={{ color: 'var(--text-mid)' }}>{selected.stations.length} 个电台</span>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {selected.stations.map((s, i) => (
            <StationListItem key={s.stationuuid} station={s} index={i} />
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 shrink-0 items-center px-4" style={{ borderBottom: '1px solid var(--hairline)' }}>
        <h2 className="text-lg font-bold" style={{ color: 'var(--text-hi)' }}>城市电台</h2>
        <span className="ml-2 text-xs" style={{ color: 'var(--text-mid)' }}>点击地图光点或选择城市</span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {cities.map((c) => (
          <button
            key={c.city}
            type="button"
            onClick={() => onSelect(c)}
            className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-left transition-colors hover:bg-white/5"
          >
            <span className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full" style={{ background: 'var(--signal)' }} aria-hidden />
              <span className="text-[15px] font-medium" style={{ color: 'var(--text-hi)' }}>{c.city}</span>
              <span className="text-xs" style={{ color: 'var(--text-low)' }}>{c.province}</span>
            </span>
            <span className="font-mono-data text-[11px]" style={{ color: 'var(--text-mid)' }}>
              {c.stations.length} 台
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const { stations, loading, source, retry } = useStations();
  const { station: playingStation } = usePlayer();
  const [selected, setSelected] = useState<CityGroup | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const cities = useMemo(() => groupByCity(stations), [stations]);
  const featured = useMemo(() => pickFeatured(stations, 10), [stations]);
  const playingCity = playingStation?.city || null;

  // 保证 groupByProvince 被用于省份兜底逻辑（点击空白省份时合并该省全部电台）
  const byProvince = useMemo(() => groupByProvince(stations), [stations]);

  const openCity = (c: CityGroup) => {
    setSelected(c);
    setDrawerOpen(true);
  };

  const openProvince = (province: string) => {
    const list = byProvince.get(province) ?? [];
    if (list.length === 0) return;
    const first = cities.find((c) => c.province === province);
    const group: CityGroup = {
      city: province,
      province,
      lat: first?.lat ?? 35,
      lng: first?.lng ?? 105,
      stations: list,
    };
    setSelected(group);
    setDrawerOpen(true);
  };

  const isError = !loading && source === 'error';

  return (
    <div className="lg:flex lg:h-[calc(100dvh-56px)] lg:overflow-hidden">
      {/* 左：地图区 */}
      <div className="lg:h-full lg:w-[60%] lg:overflow-hidden">
        <StatusBar
          loading={loading}
          source={source}
          stationCount={stations.length}
          cityCount={cities.length}
          onRetry={retry}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative h-[min(52vh,480px)] w-full lg:h-[calc(100%-32px)]"
        >
          <ChinaMap
            cities={cities}
            playingCity={playingCity}
            drawerOpen={drawerOpen}
            onCityClick={openCity}
            onProvinceClick={(province) => openProvince(province)}
          />
          {loading && <MapSkeleton />}
        </motion.div>

        {/* 精选横滑区（桌面端置于地图下方） */}
        <div className="lg:hidden">
          {loading ? (
            <div className="mt-4">
              <FeaturedRailSkeleton />
            </div>
          ) : isError ? (
            <ErrorEmpty onRetry={retry} />
          ) : (
            <FeaturedRail stations={featured} />
          )}
        </div>
      </div>

      {/* 右：桌面常显面板 */}
      <aside
        className="hidden lg:block lg:h-full lg:w-[40%]"
        style={{ borderLeft: '1px solid var(--hairline)', background: 'var(--bg-panel)' }}
      >
        <DesktopPanel
          cities={cities}
          selected={selected}
          onSelect={(c) => setSelected(c)}
          onBack={() => setSelected(null)}
        />
      </aside>

      {/* 移动端精选区下方留白由 Layout 处理 */}

      {/* 移动端底部抽屉 */}
      <CityDrawer
        group={selected}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}

function ErrorEmpty({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 px-4 py-10">
      <img src="./empty-signal.png" alt="暂时没有信号" className="w-full max-w-[280px] rounded-2xl" />
      <p className="text-sm" style={{ color: 'var(--text-mid)' }}>
        电台数据加载失败，请检查网络后重试
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium"
        style={{ background: 'var(--grad-signal)', color: '#0A0F1E' }}
      >
        <RotateCcw size={15} />
        重新加载
      </button>
    </div>
  );
}
