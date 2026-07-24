import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import featuredStations from '@/data/featured-stations.json';
import cityCoords from '@/data/city-coords.json';

export interface Station {
  stationuuid: string;
  name: string;
  url_resolved: string;
  favicon: string;
  tags: string;
  bitrate: number;
  votes: number;
  state: string;
  city: string;
  geo_lat: number;
  geo_long: number;
}

export interface CityGroup {
  city: string;
  province: string;
  lat: number;
  lng: number;
  stations: Station[];
}

export type StationsSource = 'api' | 'fallback' | 'error';

interface CityCoord {
  city: string;
  province: string;
  lat: number;
  lng: number;
}

const API_URL =
  'https://de1.api.radio-browser.info/json/stations/bycountrycodeexact/CN?limit=200&order=votes&reverse=true&hidebroken=true';
const SEARCH_URL = 'https://de1.api.radio-browser.info/json/stations/search?countrycode=CN&hidebroken=true&limit=60&name=';
const FETCH_TIMEOUT = 8000;

const COORDS = cityCoords as CityCoord[];
const FEATURED = featuredStations as Station[];

/** radio-browser 返回的英文/旧邮政式省名 → 中文省名 */
const STATE_ALIAS: Record<string, string> = {
  beijing: '北京', peking: '北京',
  shanghai: '上海',
  tianjin: '天津', tientsin: '天津',
  chongqing: '重庆', chungking: '重庆',
  kwangtung: '广东', guangdong: '广东', canton: '广东',
  kiangsu: '江苏', jiangsu: '江苏',
  chekiang: '浙江', zhejiang: '浙江',
  szechuan: '四川', szechwan: '四川', sichuan: '四川',
  hupeh: '湖北', hubei: '湖北',
  hunan: '湖南',
  shensi: '陕西', shaanxi: '陕西', 'shensi province': '陕西',
  shantung: '山东', shandong: '山东',
  fukien: '福建', fujian: '福建',
  liaoning: '辽宁', fengtien: '辽宁',
  heilungkiang: '黑龙江', heilongjiang: '黑龙江',
  kirin: '吉林', jilin: '吉林',
  honan: '河南', henan: '河南',
  hopei: '河北', hopeh: '河北', hebei: '河北',
  anhwei: '安徽', anhui: '安徽',
  kiangsi: '江西', jiangxi: '江西',
  kwangsi: '广西', guangxi: '广西',
  yunnan: '云南',
  kweichow: '贵州', guizhou: '贵州',
  shansi: '山西', shanxi: '山西',
  kansu: '甘肃', gansu: '甘肃',
  sinkiang: '新疆', xinjiang: '新疆',
  hainan: '海南',
  'inner mongolia': '内蒙古', 'nei mongol': '内蒙古', neimenggu: '内蒙古',
  ningsia: '宁夏', ningxia: '宁夏',
  tsinghai: '青海', qinghai: '青海',
  tibet: '西藏', xizang: '西藏',
  'hong kong': '香港', hongkong: '香港',
  macau: '澳门', macao: '澳门',
  taiwan: '台湾',
};

function normalizeState(raw: string): string {
  const s = (raw || '').trim();
  if (!s) return '';
  if (/[一-龥]/.test(s)) return s.replace(/(省|市|自治区|壮族自治区|回族自治区|维吾尔自治区|特别行政区)$/, '');
  const mapped = STATE_ALIAS[s.toLowerCase()];
  if (mapped) return mapped;
  // 尝试部分匹配
  const lower = s.toLowerCase();
  for (const key of Object.keys(STATE_ALIAS)) {
    if (lower.includes(key)) return STATE_ALIAS[key];
  }
  return s;
}

/** 三级坐标匹配：state → 城市名 → name 关键词 */
export function resolveCoords(stateRaw: string, name: string): { city: string; province: string; lat: number; lng: number } | null {
  const province = normalizeState(stateRaw);
  // 1. state 直接命中省份 → 省会/代表城市
  if (province) {
    const byProvince = COORDS.filter((c) => c.province === province);
    if (byProvince.length > 0) {
      // 2. name 中含该省某城市名
      for (const c of byProvince) {
        if (name.includes(c.city)) return { city: c.city, province: c.province, lat: c.lat, lng: c.lng };
      }
      const cap = byProvince[0];
      return { city: cap.city, province: cap.province, lat: cap.lat, lng: cap.lng };
    }
  }
  // 3. name 关键词匹配任意城市
  for (const c of COORDS) {
    if (name.includes(c.city)) return { city: c.city, province: c.province, lat: c.lat, lng: c.lng };
  }
  return null;
}

interface RawStation {
  stationuuid?: string;
  name?: string;
  url_resolved?: string;
  url?: string;
  favicon?: string;
  tags?: string;
  bitrate?: number;
  votes?: number;
  state?: string;
  geo_lat?: number | null;
  geo_long?: number | null;
}

function normalizeApiStation(raw: RawStation): Station | null {
  const name = (raw.name || '').trim();
  const url = (raw.url_resolved || raw.url || '').trim();
  if (!name || !url) return null;
  let lat = typeof raw.geo_lat === 'number' ? raw.geo_lat : 0;
  let lng = typeof raw.geo_long === 'number' ? raw.geo_long : 0;
  let city = '';
  let province = normalizeState(raw.state || '');
  if (!lat && !lng) {
    const resolved = resolveCoords(raw.state || '', name);
    if (resolved) {
      lat = resolved.lat;
      lng = resolved.lng;
      city = resolved.city;
      province = resolved.province;
    }
  } else {
    // API 自带坐标时仍尽量解析城市名
    const resolved = resolveCoords(raw.state || '', name);
    if (resolved) {
      city = resolved.city;
      province = resolved.province || province;
    }
  }
  return {
    stationuuid: raw.stationuuid || `api-${name}`,
    name,
    url_resolved: url,
    favicon: raw.favicon || '',
    tags: raw.tags || '',
    bitrate: raw.bitrate || 0,
    votes: raw.votes || 0,
    state: province,
    city,
    geo_lat: lat,
    geo_long: lng,
  };
}

async function fetchWithTimeout(url: string, timeout = FETCH_TIMEOUT): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchApiStations(): Promise<Station[]> {
  const res = await fetchWithTimeout(API_URL);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as RawStation[];
  if (!Array.isArray(data)) throw new Error('bad payload');
  return data.map(normalizeApiStation).filter((s): s is Station => s !== null);
}

export function searchStations(stations: Station[], query: string): Station[] {
  const q = query.trim().toLowerCase();
  if (!q) return stations;
  return stations.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.tags.toLowerCase().includes(q) ||
      s.city.includes(q) ||
      s.state.includes(q),
  );
}

/** 远程搜索（API），失败返回 null */
export async function searchStationsRemote(query: string): Promise<Station[] | null> {
  try {
    const res = await fetchWithTimeout(`${SEARCH_URL}${encodeURIComponent(query)}`);
    if (!res.ok) return null;
    const data = (await res.json()) as RawStation[];
    if (!Array.isArray(data)) return null;
    return data.map(normalizeApiStation).filter((s): s is Station => s !== null);
  } catch {
    return null;
  }
}

/** 按城市聚合（仅有坐标的电台上地图） */
export function groupByCity(stations: Station[]): CityGroup[] {
  const map = new Map<string, CityGroup>();
  for (const s of stations) {
    if (!s.geo_lat && !s.geo_long) continue;
    const key = s.city || s.state || `${s.geo_lat.toFixed(1)},${s.geo_long.toFixed(1)}`;
    const existing = map.get(key);
    if (existing) {
      existing.stations.push(s);
    } else {
      map.set(key, {
        city: s.city || s.state || '未知城市',
        province: s.state,
        lat: s.geo_lat,
        lng: s.geo_long,
        stations: [s],
      });
    }
  }
  return [...map.values()].sort((a, b) => b.stations.length - a.stations.length);
}

/** 按省份聚合 */
export function groupByProvince(stations: Station[]): Map<string, Station[]> {
  const map = new Map<string, Station[]>();
  for (const s of stations) {
    const key = s.state || '其他';
    const arr = map.get(key);
    if (arr) arr.push(s);
    else map.set(key, [s]);
  }
  for (const arr of map.values()) arr.sort((a, b) => b.votes - a.votes);
  return new Map([...map.entries()].sort((a, b) => b[1].length - a[1].length));
}

/** 精选：votes 最高的前 N 个 */
export function pickFeatured(stations: Station[], n = 10): Station[] {
  return [...stations].sort((a, b) => b.votes - a.votes).slice(0, n);
}

export interface UseStationsResult {
  stations: Station[];
  loading: boolean;
  source: StationsSource;
  retry: () => void;
}

export function useStations(): UseStationsResult {
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<StationsSource>('api');
  const seq = useRef(0);

  const load = useCallback(async () => {
    const id = ++seq.current;
    setLoading(true);
    try {
      const api = await fetchApiStations();
      if (id !== seq.current) return;
      if (api.length > 0) {
        setStations(api);
        setSource('api');
      } else {
        setStations(FEATURED);
        setSource('fallback');
      }
    } catch {
      if (id !== seq.current) return;
      if (FEATURED.length > 0) {
        setStations(FEATURED);
        setSource('fallback');
      } else {
        setStations([]);
        setSource('error');
      }
    } finally {
      if (id === seq.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return useMemo(() => ({ stations, loading, source, retry: load }), [stations, loading, source, load]);
}
