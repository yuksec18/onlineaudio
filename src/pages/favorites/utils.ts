import type { Station } from '@/lib/radio';
import type { FavoriteSnapshot } from '@/store/favorites';

/** FavoriteSnapshot → Station（补齐缺失字段的默认值） */
export function snapshotToStation(f: FavoriteSnapshot): Station {
  return {
    stationuuid: f.stationuuid,
    name: f.name,
    url_resolved: f.url_resolved,
    favicon: f.favicon,
    tags: f.tags ?? '',
    bitrate: f.bitrate ?? 0,
    votes: 0,
    state: f.state ?? '',
    city: f.city ?? '',
    geo_lat: 0,
    geo_long: 0,
  };
}

/** 相对时间：收藏于 X 前 */
export function formatRelative(ts: number): string {
  const diff = Date.now() - ts;
  const min = Math.floor(diff / 60000);
  if (min < 1) return '刚刚';
  if (min < 60) return `${min} 分钟前`;
  const hour = Math.floor(min / 60);
  if (hour < 24) return `${hour} 小时前`;
  const day = Math.floor(hour / 24);
  if (day < 30) return `${day} 天前`;
  const month = Math.floor(day / 30);
  if (month < 12) return `${month} 个月前`;
  return `${Math.floor(month / 12)} 年前`;
}
