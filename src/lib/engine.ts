/**
 * Thin promise-based wrapper around the Stockfish (lite, single-threaded)
 * WASM build running in a Web Worker. Jobs are executed one at a time.
 */

export interface PvLine {
  /** first move of the line, UCI (e.g. e2e4, e7e8q) */
  move: string
  /** score from the side-to-move's perspective, in centipawns (mate mapped to ±10000) */
  score: number
  mate: number | null
  depth: number
  pv: string[]
}

export interface SearchResult {
  bestmove: string | null
  lines: PvLine[]
}

export interface SearchJob {
  fen: string
  go: string
  options?: Record<string, string | number>
}

const MATE = 10000

export function mateToCp(mate: number): number {
  return mate > 0 ? MATE - mate : -MATE - mate
}

class Engine {
  private worker: Worker | null = null
  private ready: Promise<void> | null = null
  private chain: Promise<unknown> = Promise.resolve()
  private listener: ((line: string) => void) | null = null
  /** bumped by cancelAll(); queued jobs from an older generation are skipped */
  private generation = 0

  private start(): Promise<void> {
    if (this.ready) return this.ready
    const url = `${import.meta.env.BASE_URL}engine/stockfish-19-lite-single.js`
    this.worker = new Worker(url)
    this.worker.onmessage = (e: MessageEvent) => {
      const text = typeof e.data === 'string' ? e.data : String(e.data)
      for (const line of text.split('\n')) this.listener?.(line)
    }
    this.ready = new Promise<void>((resolve) => {
      this.listener = (line) => {
        if (line === 'uciok') this.send('isready')
        if (line === 'readyok') {
          this.listener = null
          resolve()
        }
      }
      this.send('uci')
    })
    return this.ready
  }

  private send(cmd: string) {
    this.worker?.postMessage(cmd)
  }

  /** Stop the running search and drop everything queued. */
  cancelAll() {
    this.generation++
    this.send('stop')
  }

  search(job: SearchJob): Promise<SearchResult | null> {
    const gen = this.generation
    const run = async (): Promise<SearchResult | null> => {
      await this.start()
      if (gen !== this.generation) return null
      return new Promise<SearchResult | null>((resolve) => {
        const lines = new Map<number, PvLine>()
        this.listener = (line) => {
          if (line.startsWith('info') && line.includes(' pv ') && line.includes(' score ')) {
            if (line.includes('lowerbound') || line.includes('upperbound')) return
            const parsed = parseInfo(line)
            if (parsed) lines.set(parsed.idx, parsed.line)
          } else if (line.startsWith('bestmove')) {
            this.listener = null
            const bm = line.split(/\s+/)[1]
            resolve(
              gen !== this.generation
                ? null
                : {
                    bestmove: bm && bm !== '(none)' ? bm : null,
                    lines: [...lines.entries()].sort((a, b) => a[0] - b[0]).map(([, l]) => l),
                  },
            )
          }
        }
        for (const [k, v] of Object.entries(job.options ?? {})) {
          this.send(`setoption name ${k} value ${v}`)
        }
        this.send(`position fen ${job.fen}`)
        this.send(job.go)
      })
    }
    const p = this.chain.then(run, run)
    this.chain = p
    return p
  }
}

function parseInfo(line: string): { idx: number; line: PvLine } | null {
  const t = line.split(/\s+/)
  let idx = 1
  let depth = 0
  let score: number | null = null
  let mate: number | null = null
  let pv: string[] = []
  for (let i = 0; i < t.length; i++) {
    switch (t[i]) {
      case 'multipv':
        idx = Number(t[++i])
        break
      case 'depth':
        depth = Number(t[++i])
        break
      case 'score':
        if (t[i + 1] === 'cp') score = Number(t[i + 2])
        else if (t[i + 1] === 'mate') {
          mate = Number(t[i + 2])
          score = mateToCp(mate)
        }
        i += 2
        break
      case 'pv':
        pv = t.slice(i + 1).filter(Boolean)
        i = t.length
        break
    }
  }
  if (score === null || pv.length === 0) return null
  return { idx, line: { move: pv[0], score, mate, depth, pv } }
}

export const engine = new Engine()
