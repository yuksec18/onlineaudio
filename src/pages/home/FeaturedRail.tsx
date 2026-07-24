import { useState } from 'react';
import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import type { Station } from '@/lib/radio';
import { usePlayer } from '@/store/player';
import { EqBars } from '@/components/GlobalPlayerBar';

function FeaturedCard({ station, index }: { station: Station; index: number }) {
  const { station: current, status, play, pause } = usePlayer();
  const [err, setErr] = useState(false);
  const isCurrent = current?.stationuuid === station.stationuuid;
  const playing = isCurrent && status === 'playing';

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, x: 40 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: index * 0.06 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => (playing ? pause() : play(station))}
      aria-label={`播放 ${station.name}`}
      className="flex h-[180px] w-[148px] shrink-0 snap-start flex-col items-center rounded-2xl p-3 text-left"
      style={{
        background: 'var(--bg-panel)',
        border: `1px solid ${isCurrent ? 'var(--signal)' : 'var(--hairline)'}`,
        scrollSnapAlign: 'start',
      }}
    >
      <img
        src={!station.favicon || err ? './station-fallback.png' : station.favicon}
        alt=""
        className="h-14 w-14 rounded-[14px] object-cover"
        loading="lazy"
        onError={() => setErr(true)}
      />
      <span
        className="mt-2.5 line-clamp-2 w-full text-center text-sm font-medium leading-snug"
        style={{ color: 'var(--text-hi)' }}
      >
        {station.name}
      </span>
      <span className="mt-1 w-full truncate text-center text-[11px]" style={{ color: 'var(--text-low)' }}>
        {[station.city || station.state, station.tags.split(',')[0]].filter(Boolean).join(' · ')}
      </span>
      <span className="mt-auto flex h-8 w-full items-center justify-center">
        {playing ? (
          <EqBars size={16} />
        ) : (
          <span
            className="flex h-8 w-8 items-center justify-center rounded-full"
            style={{ background: 'var(--grad-signal)', color: '#0A0F1E' }}
          >
            <Play size={14} fill="currentColor" className="ml-0.5" />
          </span>
        )}
      </span>
    </motion.button>
  );
}

export function FeaturedRailSkeleton() {
  return (
    <div className="flex gap-3 overflow-hidden px-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="skeleton-pulse h-[180px] w-[148px] shrink-0 rounded-2xl"
          style={{ background: 'var(--bg-elevated)' }}
        />
      ))}
    </div>
  );
}

/** 为你精选 横滑卡片区 — home.md Section 4 */
export default function FeaturedRail({ stations }: { stations: Station[] }) {
  return (
    <section className="mt-2" aria-label="为你精选">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 1.1, ease: [0.22, 1, 0.36, 1] }}
        className="mb-3 flex items-center justify-between px-4"
      >
        <h2 className="text-lg font-bold" style={{ color: 'var(--text-hi)' }}>
          为你精选
        </h2>
        <Link to="/stations" className="text-xs font-medium" style={{ color: 'var(--signal)' }}>
          查看全部 →
        </Link>
      </motion.div>
      <div
        className="no-scrollbar flex gap-3 overflow-x-auto px-4 pb-2"
        style={{ scrollSnapType: 'x mandatory', WebkitOverflowScrolling: 'touch' }}
      >
        {stations.map((s, i) => (
          <FeaturedCard key={s.stationuuid} station={s} index={i} />
        ))}
        <span className="w-1 shrink-0" aria-hidden />
      </div>
    </section>
  );
}
