import { useState } from 'react';
import type { RefObject } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';

interface Props {
  value: string;
  onChange: (v: string) => void;
  inputRef: RefObject<HTMLInputElement | null>;
}

/** 搜索框 — stations.md §Section 2：44px 胶囊、focus 边框透明→signal、× 清空弹簧入场 */
export default function SearchBar({ value, onChange, inputRef }: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <div
      className="relative flex h-11 items-center rounded-full transition-[border-color] duration-200"
      style={{
        background: 'var(--bg-elevated)',
        border: `1px solid ${focused ? 'var(--signal)' : 'transparent'}`,
      }}
    >
      <Search
        size={16}
        className="pointer-events-none absolute left-3.5"
        style={{ color: 'var(--text-low)' }}
        aria-hidden
      />
      <input
        ref={inputRef}
        type="text"
        inputMode="search"
        enterKeyHint="search"
        aria-label="搜索电台"
        value={value}
        placeholder="搜索台名 / 城市 / 标签…"
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="h-full w-full bg-transparent pl-9 pr-10 text-sm outline-none"
        style={{ color: 'var(--text-hi)', caretColor: 'var(--signal)' }}
      />
      <AnimatePresence>
        {value.length > 0 && (
          <motion.button
            key="clear"
            type="button"
            aria-label="清空搜索"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 24 }}
            onClick={() => {
              onChange('');
              inputRef.current?.focus();
            }}
            className="absolute right-1.5 flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/5"
            style={{ color: 'var(--text-low)' }}
          >
            <X size={15} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
