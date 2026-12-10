// Validates that every opening line is legal chess. Run: npx tsx scripts/validate-openings.ts
import { Chess } from 'chess.js'
import { OPENINGS } from '../src/data/openings'
import { parseLine } from '../src/lib/openingTree'

let errors = 0
for (const o of OPENINGS) {
  for (const l of o.lines) {
    const c = new Chess()
    for (const [i, m] of parseLine(l.moves).entries()) {
      try {
        const mv = c.move(m.san)
        if (mv.san !== m.san) { console.error(`${o.id}/${l.id} ply ${i + 1}: "${m.san}" normalises to "${mv.san}"`); errors++ }
      } catch {
        console.error(`${o.id}/${l.id} ply ${i + 1}: illegal move "${m.san}" in ${c.fen()}`); errors++; break
      }
    }
  }
}
if (errors) { console.error(`${errors} error(s)`); process.exit(1) }
console.log(`All ${OPENINGS.reduce((n, o) => n + o.lines.length, 0)} lines are legal.`)
