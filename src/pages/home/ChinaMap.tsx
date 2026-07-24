import { useEffect, useRef, useState } from 'react';
import * as echarts from 'echarts/core';
import { MapChart, EffectScatterChart } from 'echarts/charts';
import { GeoComponent, TooltipComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import type { CityGroup } from '@/lib/radio';
import { toast } from '@/components/Toast';

echarts.use([MapChart, EffectScatterChart, GeoComponent, TooltipComponent, CanvasRenderer]);

const GEO_URL = `${import.meta.env.BASE_URL}china.json`;

interface Props {
  cities: CityGroup[];
  playingCity: string | null;
  drawerOpen: boolean;
  onCityClick: (city: CityGroup) => void;
  onProvinceClick: (province: string, stations: CityGroup[]) => void;
  onReady?: () => void;
}

let geoJsonPromise: Promise<unknown> | null = null;
function loadChinaGeo() {
  if (!geoJsonPromise) {
    geoJsonPromise = fetch(GEO_URL).then((r) => {
      if (!r.ok) throw new Error('geo load failed');
      return r.json();
    });
  }
  return geoJsonPromise;
}

export default function ChinaMap({ cities, playingCity, drawerOpen, onCityClick, onProvinceClick, onReady }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);
  const [geoReady, setGeoReady] = useState(false);
  const [flash, setFlash] = useState(false);
  const citiesRef = useRef(cities);
  const onCityClickRef = useRef(onCityClick);
  const onProvinceClickRef = useRef(onProvinceClick);
  const onReadyRef = useRef(onReady);
  useEffect(() => {
    citiesRef.current = cities;
    onCityClickRef.current = onCityClick;
    onProvinceClickRef.current = onProvinceClick;
    onReadyRef.current = onReady;
  });

  const isDesktop = typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;

  // 加载 GeoJSON 并注册
  useEffect(() => {
    let cancelled = false;
    loadChinaGeo()
      .then((geo) => {
        if (cancelled) return;
        echarts.registerMap('china', geo as Parameters<typeof echarts.registerMap>[1]);
        setGeoReady(true);
      })
      .catch(() => toast('地图数据加载失败', 'error'));
    return () => {
      cancelled = true;
    };
  }, []);

  // 初始化图表
  useEffect(() => {
    if (!geoReady || !containerRef.current) return;
    const chart = echarts.init(containerRef.current, undefined, { renderer: 'canvas' });
    chartRef.current = chart;

    chart.on('click', (params) => {
      const p = params as unknown as { seriesType?: string; name?: string; componentType?: string };
      if (p.seriesType === 'effectScatter' && p.name) {
        const city = citiesRef.current.find((c) => c.city === p.name);
        if (city) onCityClickRef.current(city);
        return;
      }
      if (p.name && (p.componentType === 'geo' || p.seriesType === 'map')) {
        const province = p.name.replace(/(省|市|自治区|壮族自治区|回族自治区|维吾尔自治区|特别行政区)$/, '');
        const groups = citiesRef.current.filter((c) => c.province === province);
        if (groups.length > 0) onProvinceClickRef.current(province, groups);
        else toast('该地区暂无可收听电台', 'info');
      }
    });

    // 缩放时点位视觉恒定
    chart.on('georoam', () => {
      const opt = chart.getOption() as { geo?: Array<{ zoom?: number }> };
      const zoom = opt.geo?.[0]?.zoom ?? 1;
      chart.setOption(
        { series: [{ id: 'city-points', symbolSize: makeSymbolSize(zoom) }] },
        { lazyUpdate: true },
      );
    });

    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(containerRef.current);
    onReadyRef.current?.();
    return () => {
      ro.disconnect();
      chart.dispose();
      chartRef.current = null;
    };
  }, [geoReady]);

  // 数据/状态更新
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart || !geoReady) return;
    const playingGroup = playingCity ? cities.find((c) => c.city === playingCity) : null;

    chart.setOption(
      {
        geo: {
          map: 'china',
          roam: true,
          layoutCenter: ['50%', drawerOpen ? '42%' : '50%'],
          layoutSize: '100%',
          scaleLimit: { min: 0.8, max: 6 },
          itemStyle: {
            areaColor: '#131E33',
            borderColor: '#2A3B5C',
            borderWidth: 1,
          },
          emphasis: {
            itemStyle: { areaColor: '#1B2A47', borderColor: '#4ADE80' },
            label: { show: false },
          },
          select: { itemStyle: { areaColor: '#1B2A47' }, label: { show: false } },
          silent: false,
        },
        series: [
          {
            id: 'city-points',
            type: 'effectScatter',
            coordinateSystem: 'geo',
            data: cities
              .filter((c) => c.city !== playingCity)
              .map((c) => ({ name: c.city, value: [c.lng, c.lat, c.stations.length] })),
            symbolSize: makeSymbolSize(1),
            rippleEffect: { period: 4, scale: 3.5, brushType: 'stroke' },
            itemStyle: { color: '#4ADE80', shadowBlur: 10, shadowColor: '#4ADE8066' },
            label: {
              show: isDesktop,
              formatter: '{b}',
              position: 'right',
              fontSize: 10,
              color: '#94A3B8',
              distance: 6,
            },
            animationDelay: (idx: number) => 900 + idx * 30,
            zlevel: 2,
          },
          ...(playingGroup
            ? [
                {
                  id: 'playing-point',
                  type: 'effectScatter' as const,
                  coordinateSystem: 'geo' as const,
                  data: [{ name: playingGroup.city, value: [playingGroup.lng, playingGroup.lat, playingGroup.stations.length] }],
                  symbolSize: 14,
                  rippleEffect: { period: 2, scale: 4.5, brushType: 'stroke' as const },
                  itemStyle: { color: '#FBBF24', shadowBlur: 14, shadowColor: '#FBBF2480' },
                  label: {
                    show: isDesktop,
                    formatter: '{b}',
                    position: 'right' as const,
                    fontSize: 10,
                    color: '#FBBF24',
                    distance: 6,
                  },
                  zlevel: 3,
                },
              ]
            : []),
        ],
      },
      { notMerge: false },
    );
  }, [cities, playingCity, drawerOpen, geoReady, isDesktop]);

  // 首次数据到达：中心扩散光圈提示
  const hasCities = cities.length > 0;
  useEffect(() => {
    if (!hasCities) return;
    const t0 = window.setTimeout(() => setFlash(true), 0);
    const t1 = window.setTimeout(() => setFlash(false), 900);
    return () => {
      window.clearTimeout(t0);
      window.clearTimeout(t1);
    };
  }, [hasCities]);

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* 底光 */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at 50% 60%, #22D3EE14, transparent 70%)' }}
        aria-hidden
      />
      {/* 四角雷达刻度角标 */}
      {['left-2 top-2 border-l border-t', 'right-2 top-2 border-r border-t', 'left-2 bottom-2 border-l border-b', 'right-2 bottom-2 border-r border-b'].map(
        (cls) => (
          <span key={cls} className={`pointer-events-none absolute h-5 w-5 ${cls}`} style={{ borderColor: 'var(--hairline)' }} aria-hidden />
        ),
      )}
      <div ref={containerRef} className="h-full w-full" />
      {flash && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden>
          <span
            className="block h-24 w-24 rounded-full"
            style={{
              border: '2px solid #22D3EE',
              animation: 'map-flash 0.8s ease-out forwards',
            }}
          />
        </div>
      )}
      <style>{`@keyframes map-flash { from { transform: scale(0.3); opacity: 0.9; } to { transform: scale(6); opacity: 0; } }`}</style>
    </div>
  );
}

function makeSymbolSize(zoom: number) {
  return (val: unknown) => {
    const v = val as [number, number, number];
    const base = 8 + Math.min(v[2] ?? 1, 8);
    return base / Math.sqrt(Math.max(zoom, 0.8));
  };
}
