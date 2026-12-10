import { useCallback, useEffect, useState } from 'react'

const PREFIX = 'chess-learn:'

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function save<T>(key: string, value: T) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    /* quota / private mode – ignore */
  }
  window.dispatchEvent(new CustomEvent('chess-learn-storage', { detail: key }))
}

export function remove(key: string) {
  localStorage.removeItem(PREFIX + key)
  window.dispatchEvent(new CustomEvent('chess-learn-storage', { detail: key }))
}

/** useState that persists to localStorage and stays in sync across components. */
export function useStored<T>(key: string, fallback: T): [T, (v: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => load(key, fallback))

  useEffect(() => {
    const onChange = (e: Event) => {
      if ((e as CustomEvent).detail === key) setValue(load(key, fallback))
    }
    window.addEventListener('chess-learn-storage', onChange)
    return () => window.removeEventListener('chess-learn-storage', onChange)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const set = useCallback(
    (v: T | ((prev: T) => T)) => {
      const next = typeof v === 'function' ? (v as (p: T) => T)(load(key, fallback)) : v
      save(key, next)
      setValue(next)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  )

  return [value, set]
}

// ───────── Domain data ─────────

export interface LineRecord {
  completions: number
  /** fewest wrong moves in a completed run */
  bestMistakes: number
  lastCompleted: string
}

export type OpeningProgress = Record<string, Record<string, LineRecord>>

export const PROGRESS_KEY = 'openings-progress'

export function recordLineCompletion(openingId: string, lineId: string, mistakes: number) {
  const all = load<OpeningProgress>(PROGRESS_KEY, {})
  const op = (all[openingId] ??= {})
  const prev = op[lineId]
  op[lineId] = {
    completions: (prev?.completions ?? 0) + 1,
    bestMistakes: Math.min(prev?.bestMistakes ?? Infinity, mistakes),
    lastCompleted: new Date().toISOString(),
  }
  save(PROGRESS_KEY, all)
}

export interface GameRecord {
  date: string
  color: 'w' | 'b'
  level: number
  result: string
  moves: number
  counts: Record<string, number>
  takebacks: number
  pgn: string
}

export const GAMES_KEY = 'trainer-games'
