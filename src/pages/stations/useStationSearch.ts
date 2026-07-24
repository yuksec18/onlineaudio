import { useEffect, useMemo, useRef, useState } from 'react';
import type { Station } from '@/lib/radio';
import { searchStations, searchStationsRemote } from '@/lib/radio';

export interface StationSearch {
  query: string;
  debouncedQuery: string;
  /** 是否有生效的搜索词（防抖后） */
  active: boolean;
  /** 本地模糊过滤结果（name/state/city/tags） */
  localResults: Station[];
  /** 本地无结果时的远程搜索回退结果（null = 请求失败/无远程结果） */
  remoteResults: Station[] | null;
  remoteLoading: boolean;
  /** 针对当前搜索词的远程请求是否已结束（用于区分"未开始"与"失败/为空"） */
  remoteFinished: boolean;
  setQuery: (q: string) => void;
  clear: () => void;
}

const DEBOUNCE_MS = 150;

/**
 * 搜索逻辑：150ms 防抖 → 本地过滤优先 → 本地无结果再调用
 * radio-browser 远程搜索（stations.md §Section 2）。远程请求带序号防竞态。
 */
export function useStationSearch(stations: Station[]): StationSearch {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [remoteResults, setRemoteResults] = useState<Station[] | null>(null);
  const [remoteLoading, setRemoteLoading] = useState(false);
  const [remoteFinished, setRemoteFinished] = useState(false);
  const seq = useRef(0);

  // 防抖 + 远程回退触发（setState 均在定时器回调中，避免级联渲染）
  useEffect(() => {
    const t = window.setTimeout(() => {
      const q = query.trim();
      const id = ++seq.current;
      setDebouncedQuery(q);
      setRemoteResults(null);
      setRemoteFinished(false);
      // 本地过滤优先：有结果则不触发远程
      const local = q ? searchStations(stations, q) : [];
      if (!q || local.length > 0) {
        setRemoteLoading(false);
        return;
      }
      setRemoteLoading(true);
      void searchStationsRemote(q).then((res) => {
        if (id !== seq.current) return;
        setRemoteResults(res);
        setRemoteLoading(false);
        setRemoteFinished(true);
      });
    }, DEBOUNCE_MS);
    return () => window.clearTimeout(t);
  }, [query, stations]);

  const active = debouncedQuery.length > 0;

  const localResults = useMemo(
    () => (active ? searchStations(stations, debouncedQuery) : []),
    [stations, debouncedQuery, active],
  );

  const clear = () => setQuery('');

  return {
    query,
    debouncedQuery,
    active,
    localResults,
    remoteResults,
    remoteLoading,
    remoteFinished,
    setQuery,
    clear,
  };
}
