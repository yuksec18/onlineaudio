/* eslint-disable react-refresh/only-export-components -- Provider 与 hook 同源导出 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { Station } from '@/lib/radio';

export type PlayerStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export interface PlayerContextValue {
  status: PlayerStatus;
  station: Station | null;
  volume: number;
  minimized: boolean;
  play: (station: Station) => void;
  pause: () => void;
  resume: () => void;
  toggle: () => void;
  retry: () => void;
  close: () => void;
  setVolume: (v: number) => void;
  setMinimized: (m: boolean) => void;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

const LOAD_TIMEOUT = 8000;
const VOLUME_KEY = 'sc:volume';

export function PlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hlsRef = useRef<{ destroy: () => void } | null>(null);
  const timerRef = useRef<number | null>(null);
  const statusRef = useRef<PlayerStatus>('idle');

  const [status, setStatus] = useState<PlayerStatus>('idle');
  const [station, setStation] = useState<Station | null>(null);
  const [volume, setVolumeState] = useState<number>(() => {
    const saved = Number(localStorage.getItem(VOLUME_KEY));
    return Number.isFinite(saved) && saved >= 0 && saved <= 1 ? saved : 0.8;
  });
  const [minimized, setMinimized] = useState(false);

  const setStatusSafe = useCallback((s: PlayerStatus) => {
    statusRef.current = s;
    setStatus(s);
  }, []);

  if (!audioRef.current && typeof window !== 'undefined') {
    const audio = new Audio();
    audio.preload = 'none';
    audio.volume = volume;
    audioRef.current = audio;
  }

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const destroyHls = useCallback(() => {
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }
  }, []);

  const attachSource = useCallback(
    async (s: Station) => {
      const audio = audioRef.current;
      if (!audio) return;
      destroyHls();
      const isHls = /\.m3u8($|\?)/i.test(s.url_resolved);
      const canNativeHls = audio.canPlayType('application/vnd.apple.mpegurl') !== '';
      if (isHls && !canNativeHls) {
        try {
          const { default: Hls } = await import('hls.js');
          if (Hls.isSupported()) {
            const hls = new Hls({ maxBufferLength: 20 });
            hlsRef.current = hls;
            hls.on(Hls.Events.ERROR, (_evt: unknown, data: { fatal?: boolean }) => {
              if (data?.fatal && statusRef.current === 'loading') {
                clearTimer();
                setStatusSafe('error');
              }
            });
            hls.loadSource(s.url_resolved);
            hls.attachMedia(audio);
            return;
          }
        } catch {
          // 动态 import 失败，走原生尝试
        }
      }
      audio.src = s.url_resolved;
    },
    [clearTimer, destroyHls, setStatusSafe],
  );

  const startPlayback = useCallback(
    (s: Station) => {
      const audio = audioRef.current;
      if (!audio) return;
      clearTimer();
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      setStation(s);
      setStatusSafe('loading');
      timerRef.current = window.setTimeout(() => {
        if (statusRef.current === 'loading') setStatusSafe('error');
      }, LOAD_TIMEOUT);
      void attachSource(s).then(() => {
        audio.play().catch(() => {
          clearTimer();
          setStatusSafe('error');
        });
      });
    },
    [attachSource, clearTimer, setStatusSafe],
  );

  const play = useCallback((s: Station) => startPlayback(s), [startPlayback]);

  const pause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    if (statusRef.current === 'playing' || statusRef.current === 'loading') {
      clearTimer();
      setStatusSafe('paused');
    }
  }, [clearTimer, setStatusSafe]);

  const resume = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !station) return;
    audio.play().catch(() => setStatusSafe('error'));
  }, [setStatusSafe, station]);

  const toggle = useCallback(() => {
    if (statusRef.current === 'playing' || statusRef.current === 'loading') pause();
    else if (statusRef.current === 'paused') resume();
    else if (statusRef.current === 'error' && station) startPlayback(station);
  }, [pause, resume, startPlayback, station]);

  const retry = useCallback(() => {
    if (station) startPlayback(station);
  }, [startPlayback, station]);

  const close = useCallback(() => {
    const audio = audioRef.current;
    clearTimer();
    destroyHls();
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    setStation(null);
    setStatusSafe('idle');
    setMinimized(false);
  }, [clearTimer, destroyHls, setStatusSafe]);

  const setVolume = useCallback((v: number) => {
    const clamped = Math.min(1, Math.max(0, v));
    setVolumeState(clamped);
    localStorage.setItem(VOLUME_KEY, String(clamped));
    if (audioRef.current) audioRef.current.volume = clamped;
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onPlaying = () => {
      clearTimer();
      setStatusSafe('playing');
    };
    const onError = () => {
      if (statusRef.current === 'idle') return;
      clearTimer();
      setStatusSafe('error');
    };
    const onStalled = () => {
      // 直播流 stalled 常见，不直接判错；交由 8s 超时与 error 事件处理
    };
    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('error', onError);
    audio.addEventListener('stalled', onStalled);
    return () => {
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('error', onError);
      audio.removeEventListener('stalled', onStalled);
    };
  }, [clearTimer, setStatusSafe]);

  useEffect(() => () => {
    clearTimer();
    destroyHls();
  }, [clearTimer, destroyHls]);

  const value = useMemo<PlayerContextValue>(
    () => ({
      status, station, volume, minimized,
      play, pause, resume, toggle, retry, close, setVolume, setMinimized,
    }),
    [status, station, volume, minimized, play, pause, resume, toggle, retry, close, setVolume],
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer(): PlayerContextValue {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
}
