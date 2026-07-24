import { useCallback, useEffect, useState } from 'react';
import type { Station } from '@/lib/radio';

export interface FavoriteSnapshot {
  stationuuid: string;
  name: string;
  url_resolved: string;
  favicon: string;
  tags?: string;
  city?: string;
  state?: string;
  bitrate?: number;
  addedAt: number;
}

const KEY = 'sc:favorites';
const EVENT = 'sc:favorites-changed';

function readAll(): FavoriteSnapshot[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as FavoriteSnapshot[]) : [];
  } catch {
    return [];
  }
}

function writeAll(list: FavoriteSnapshot[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function getFavorites(): FavoriteSnapshot[] {
  return readAll();
}

export function isFavorite(stationuuid: string): boolean {
  return readAll().some((f) => f.stationuuid === stationuuid);
}

export function addFavorite(station: Station): void {
  const list = readAll();
  if (list.some((f) => f.stationuuid === station.stationuuid)) return;
  list.unshift({
    stationuuid: station.stationuuid,
    name: station.name,
    url_resolved: station.url_resolved,
    favicon: station.favicon,
    tags: station.tags,
    city: station.city,
    state: station.state,
    bitrate: station.bitrate,
    addedAt: Date.now(),
  });
  writeAll(list);
}

export function removeFavorite(stationuuid: string): void {
  writeAll(readAll().filter((f) => f.stationuuid !== stationuuid));
}

export function toggleFavorite(station: Station): boolean {
  if (isFavorite(station.stationuuid)) {
    removeFavorite(station.stationuuid);
    return false;
  }
  addFavorite(station);
  return true;
}

/** 导出收藏为 JSON 文件下载 */
export function exportFavorites(): void {
  const data = JSON.stringify(readAll(), null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sonic-china-favorites-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<FavoriteSnapshot[]>(() => readAll());

  useEffect(() => {
    const sync = () => setFavorites(readAll());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const toggle = useCallback((station: Station) => toggleFavorite(station), []);
  const remove = useCallback((uuid: string) => removeFavorite(uuid), []);
  const check = useCallback((uuid: string) => favorites.some((f) => f.stationuuid === uuid), [favorites]);

  return { favorites, toggle, remove, isFavorite: check, exportAll: exportFavorites };
}
