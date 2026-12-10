import type { Opening } from '../data/openings'

export interface BookMove {
  san: string
  comment?: string
}

export interface BookNode {
  san: string | null
  comment?: string
  children: BookNode[]
  /** ids of lines passing through this node */
  lineIds: string[]
}

const TOKEN = /([^\s{]+)(?:\s*\{([^}]*)\})?/g

export function parseLine(moves: string): BookMove[] {
  const out: BookMove[] = []
  for (const m of moves.matchAll(TOKEN)) {
    out.push({ san: m[1], comment: m[2]?.trim() })
  }
  return out
}

export function buildTree(opening: Opening): BookNode {
  const root: BookNode = { san: null, children: [], lineIds: [] }
  for (const line of opening.lines) {
    let node = root
    root.lineIds.push(line.id)
    for (const mv of parseLine(line.moves)) {
      let child = node.children.find((c) => c.san === mv.san)
      if (!child) {
        child = { san: mv.san, children: [], lineIds: [] }
        node.children.push(child)
      }
      if (mv.comment && !child.comment) child.comment = mv.comment
      child.lineIds.push(line.id)
      node = child
    }
  }
  return root
}

export function lineLength(opening: Opening, lineId: string): number {
  const line = opening.lines.find((l) => l.id === lineId)
  return line ? parseLine(line.moves).length : 0
}
