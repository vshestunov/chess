/**
 * Opening repertoire.
 *
 * Each line is a space-separated list of SAN moves from the initial position.
 * A move may be followed by a `{comment}` that explains the idea behind it;
 * the trainer shows it as the step-by-step suggestion.
 *
 * `color` is the side YOU play. The computer plays the other side and
 * branches between the lines of an opening.
 */
export type Side = 'w' | 'b'

export interface OpeningLine {
  id: string
  name: string
  moves: string
}

export interface Opening {
  id: string
  name: string
  eco: string
  color: Side
  summary: string
  lines: OpeningLine[]
}

export const OPENINGS: Opening[] = [
  // ───────────────────────────── WHITE ─────────────────────────────
  {
    id: 'italian',
    name: 'Italian Game',
    eco: 'C50–C54',
    color: 'w',
    summary:
      'Quick development aimed at f7 and the center. Classic, principled and great for learning open-game ideas.',
    lines: [
      {
        id: 'giuoco-piano-main',
        name: 'Giuoco Piano – c3 & d4',
        moves:
          'e4 {Claim the center and open lines for the queen and light bishop.} e5 Nf3 {Develop with tempo – the knight attacks e5.} Nc6 Bc4 {Aim at f7, the weakest square in Black\'s camp.} Bc5 c3 {Prepare d4 to build a big pawn center.} Nf6 d4 {Strike in the center right now.} exd4 cxd4 Bb4+ Bd2 {Simplest: block the check and offer a trade.} Bxd2+ Nbxd2 d5 {Black must hit back at the center.} exd5 Nxd5 Qb3 {Pressure on d5 and b7 at the same time.} Nce7 O-O {King to safety, rook comes to e1.} O-O Rfe1 c6',
      },
      {
        id: 'giuoco-pianissimo',
        name: 'Giuoco Pianissimo – slow d3',
        moves:
          'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 {Prepares d4 later and gives the bishop a retreat.} Nf6 d3 {Quiet and solid: protect e4, keep the tension, maneuver.} d6 O-O O-O Re1 {Rook behind the e-pawn, ready for d4.} a6 Bb3 {Pre-empt ...Na5 and keep the bishop on the a2–g8 diagonal.} Ba7 Nbd2 {Classic Italian maneuver: Nd2–f1–g3.}',
      },
      {
        id: 'two-knights-d3',
        name: 'Two Knights – d3 setup',
        moves:
          'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 {Defend e4 calmly and avoid the sharp Ng5 lines.} Be7 O-O O-O Re1 d6 c3 {Prepare d4 and give the bishop a c2 retreat.} Na5 Bb5 {Keep the bishop instead of allowing ...Nxc4.} a6 Ba4 b5 Bc2 {The bishop is safe on c2, still eyeing the kingside.} c5 Nbd2',
      },
    ],
  },
  {
    id: 'ruy-lopez',
    name: 'Ruy Lopez (Spanish)',
    eco: 'C60–C99',
    color: 'w',
    summary:
      'Pressure on the knight that defends e5. Rich strategic play – one of the deepest openings in chess.',
    lines: [
      {
        id: 'closed',
        name: 'Closed Variation',
        moves:
          'e4 e5 Nf3 Nc6 Bb5 {Pressure the defender of e5.} a6 Ba4 {Keep the pin – no need to trade yet.} Nf6 O-O {Castle: e4 is indirectly protected.} Be7 Re1 {Now e4 is truly defended and Bxc6 + Nxe5 is a threat.} b5 Bb3 d6 c3 {Prepare d4 and give the bishop the c2 square.} O-O h3 {Stop ...Bg4 before playing d4.} Na5 Bc2 c5 d4 {Finally the central break.}',
      },
      {
        id: 'berlin',
        name: 'Berlin Defense',
        moves:
          'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O {Ignore the attack on e4 – you can win it back.} Nxe4 d4 {Open the center while Black\'s king is uncastled.} Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ {The famous Berlin endgame.} Kxd8 Nc3 {Develop; your kingside pawn majority is the long-term trump.} Ke8 h3',
      },
      {
        id: 'exchange',
        name: 'Exchange Variation',
        moves:
          'e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 {Give the bishop pair for a healthier pawn structure.} dxc6 O-O {Now Nxe5 is a real threat.} f6 d4 exd4 Nxd4 c5 Nb3 Qxd1 Rxd1 {Endgame-like play: your 4 vs 3 kingside majority matters.} Bg4 f3 Be6',
      },
    ],
  },
  {
    id: 'scotch',
    name: 'Scotch Game',
    eco: 'C44–C45',
    color: 'w',
    summary: 'Open the center immediately with d4. Direct, active and easy to understand.',
    lines: [
      {
        id: 'mieses',
        name: 'Mieses Variation',
        moves:
          'e4 e5 Nf3 Nc6 d4 {Open the center at once.} exd4 Nxd4 Nf6 Nxc6 {Damage Black\'s pawn structure.} bxc6 e5 {Kick the knight from f6.} Qe7 Qe2 {Pin the e5 pawn to the queen to defend it.} Nd5 c4 {Chase the knight again.} Ba6 b3 {Defend c4 solidly.}',
      },
      {
        id: 'classical',
        name: 'Classical 4...Bc5',
        moves:
          'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 {Support the knight on d4.} Qf6 c3 {Solid: protects d4 a second time.} Nge7 Bc4 O-O O-O Bb6',
      },
    ],
  },
  {
    id: 'queens-gambit',
    name: "Queen's Gambit",
    eco: 'D06–D69',
    color: 'w',
    summary: 'Challenge d5 with the c-pawn. Positional, solid, and a cornerstone of 1.d4 play.',
    lines: [
      {
        id: 'qgd-orthodox',
        name: 'Declined – Orthodox',
        moves:
          'd4 {Claim the center with the queen\'s pawn.} d5 c4 {The gambit: attack d5 from the side.} e6 Nc3 Nf6 Bg5 {Pin the knight that defends d5.} Be7 e3 O-O Nf3 Nbd7 Rc1 {Rook to the c-file, where it will open up.} c6 Bd3 dxc4 Bxc4 Nd5',
      },
      {
        id: 'qga',
        name: 'Accepted',
        moves:
          'd4 d5 c4 dxc4 Nf3 {Don\'t rush to win the pawn back – stop ...e5 first.} Nf6 e3 {Open the bishop to recapture on c4.} e6 Bxc4 c5 O-O a6 dxc5 Qxd1 Rxd1 Bxc5',
      },
      {
        id: 'slav',
        name: 'Slav Defense',
        moves:
          'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 {Stop ...b5, which would hold the extra pawn.} Bf5 e3 e6 Bxc4 {Pawn regained, development finished soon.} Bb4 O-O O-O Qe2',
      },
    ],
  },
  {
    id: 'london',
    name: 'London System',
    eco: 'D02 / A46',
    color: 'w',
    summary:
      'A system: d4, Bf4, e3, Nf3, c3, Bd3, Nbd2. Same setup against almost anything – low theory, solid play.',
    lines: [
      {
        id: 'vs-d5-c5',
        name: 'vs ...d5 & ...c5',
        moves:
          'd4 d5 Bf4 {Develop the bishop BEFORE playing e3.} Nf6 e3 e6 Nf3 c5 c3 {The pyramid: d4 is rock-solid.} Nc6 Nbd2 Bd6 Bg3 {Keep the bishop – if Black takes, hxg3 opens your h-file.} O-O Bd3',
      },
      {
        id: 'vs-kid',
        name: "vs King's Indian setup",
        moves:
          'd4 Nf6 Bf4 g6 Nf3 Bg7 e3 O-O Be2 {Modest but safe square for the bishop.} d6 h3 {Give the bishop an h2 retreat and stop ...Bg4.} Nbd7 O-O',
      },
      {
        id: 'vs-qb6',
        name: 'vs early ...Qb6',
        moves:
          'd4 d5 Bf4 c5 e3 Nc6 c3 Qb6 Qb3 {Offer the trade to neutralise pressure on b2.} c4 Qc2 {Keep queens on; Black\'s c4 pawn can become a target.}',
      },
    ],
  },

  // ───────────────────────────── BLACK ─────────────────────────────
  {
    id: 'sicilian-najdorf',
    name: 'Sicilian – Najdorf',
    eco: 'B90–B99',
    color: 'b',
    summary:
      'The fighting answer to 1.e4. Imbalanced positions where Black plays for a win.',
    lines: [
      {
        id: 'english-attack',
        name: 'English Attack (Be3)',
        moves:
          'e4 c5 {Fight for d4 without symmetry.} Nf3 d6 d4 cxd4 {Trade a wing pawn for a center pawn.} Nxd4 Nf6 {Hit e4, forcing Nc3.} Nc3 a6 {The Najdorf: control b5, prepare ...e5 or ...b5.} Be3 e5 {Kick the knight and grab central space.} Nb3 Be6 {Control d5, the key square.} f3 Be7 Qd2 O-O O-O-O Nbd7 g4 b5 {Opposite-side castling: race to attack!}',
      },
      {
        id: 'opocensky',
        name: 'Positional 6.Be2',
        moves:
          'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5 {Standard reply: space and tempo.} Nb3 Be7 O-O O-O Be3 Be6 {All pieces aim at d5.}',
      },
      {
        id: 'bg5',
        name: 'Main line 6.Bg5',
        moves:
          'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 {Solid: covers d5 and prepares ...Be7. Now Bxf6 can be met by ...Qxf6.} f4 Be7 Qf3 Qc7 {Develop the queen, watching e5.} O-O-O Nbd7',
      },
      {
        id: 'alapin',
        name: 'vs Alapin 2.c3',
        moves:
          'e4 c5 c3 Nf6 {Hit e4 immediately.} e5 Nd5 {Centralised knight, hard to dislodge.} d4 cxd4 Nf3 Nc6 cxd4 d6 {Challenge the e5 pawn.} Bc4 Nb6 Bb5 dxe5 Nxe5 Bd7',
      },
    ],
  },
  {
    id: 'french',
    name: 'French Defense',
    eco: 'C00–C19',
    color: 'b',
    summary:
      'Solid pawn chain e6–d5. Counter-attack the base of White\'s chain with ...c5 and ...f6.',
    lines: [
      {
        id: 'winawer',
        name: 'Winawer – Poisoned Pawn',
        moves:
          'e4 e6 {Prepare ...d5 with solid support.} d4 d5 Nc3 Bb4 {Pin the knight and pressure e4.} e5 c5 {Strike at the base of the pawn chain.} a3 Bxc3+ bxc3 Ne7 Qg4 Qc7 {Counter-attack: let White take g7, you get play in the center.} Qxg7 Rg8 Qxh7 cxd4 Ne2 Nbc6 f4 dxc3',
      },
      {
        id: 'advance',
        name: 'Advance Variation',
        moves:
          'e4 e6 d4 d5 e5 c5 {Hit the d4 pawn – the base of the chain.} c3 Nc6 Nf3 Qb6 {Pile up on d4.} a3 c4 {Grab space and stop b4.} Nbd2 Na5 {Knight heads for b3.}',
      },
      {
        id: 'exchange',
        name: 'Exchange Variation',
        moves:
          'e4 e6 d4 d5 exd5 exd5 {Symmetrical – your light bishop is now free!} Nf3 Nf6 Bd3 Bd6 O-O O-O Bg5 Bg4',
      },
      {
        id: 'tarrasch',
        name: 'Tarrasch 3.Nd2',
        moves:
          'e4 e6 d4 d5 Nd2 c5 {Challenge the center at once.} exd5 Qxd5 {Recapture with the queen – Nd2 can\'t attack it.} Ngf3 cxd4 Bc4 Qd6 O-O Nf6 Nb3 Nc6 Nbxd4 Nxd4 Nxd4 a6',
      },
    ],
  },
  {
    id: 'caro-kann',
    name: 'Caro-Kann Defense',
    eco: 'B10–B19',
    color: 'b',
    summary:
      'Like the French, but the c8 bishop gets out before ...e6. Very solid with a healthy structure.',
    lines: [
      {
        id: 'classical',
        name: 'Classical 4...Bf5',
        moves:
          'e4 c6 {Prepare ...d5 without locking in the c8 bishop.} d4 d5 Nc3 dxe4 Nxe4 Bf5 {Develop the bishop outside the pawn chain.} Ng3 Bg6 h4 h6 {Keep the bishop: give it h7.} Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3 e6 Bd2 Ngf6 O-O-O Be7',
      },
      {
        id: 'advance',
        name: 'Advance Variation',
        moves:
          'e4 c6 d4 d5 e5 Bf5 {Get the bishop out before ...e6.} Nf3 e6 Be2 c5 {Classic break against d4.} O-O Nc6 c3 cxd4 cxd4 Nge7 {Heading for f5 or c6–the knight hits d4.}',
      },
      {
        id: 'exchange',
        name: 'Exchange Variation',
        moves:
          'e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4 Bg4 {Active bishop before ...e6.} Qb3 Qd7 {Defend b7 and d5.} Nd2 e6 Ngf3 Bxf3 Nxf3 Bd6',
      },
      {
        id: 'two-knights',
        name: 'Two Knights 2.Nc3',
        moves:
          'e4 c6 Nc3 d5 Nf3 Bg4 {Pin the knight.} h3 Bxf3 Qxf3 e6 {Solid: d5 is protected, bishop f8 free.} d3 Nf6 Be2 Nbd7 O-O Bd6',
      },
    ],
  },
  {
    id: 'kings-indian',
    name: "King's Indian Defense",
    eco: 'E60–E99',
    color: 'b',
    summary:
      'Let White build a big center, then attack it with ...e5 or ...c5. Dynamic, with kingside attacking chances.',
    lines: [
      {
        id: 'classical',
        name: 'Classical – Mar del Plata',
        moves:
          'd4 Nf6 c4 g6 {Fianchetto: let White take the center and then hit it.} Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 {The key strike against d4.} O-O Nc6 d5 Ne7 {Knight heads to the kingside to support ...f5.} Ne1 Nd7 {Clear the way for the f-pawn.} Be3 f5 {Kingside attack begins.}',
      },
      {
        id: 'samisch',
        name: 'Sämisch 5.f3',
        moves:
          'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 e5 d5 c6 {Open the c-file for counterplay.} Qd2 cxd5 cxd5 a6',
      },
      {
        id: 'fianchetto',
        name: 'Fianchetto Variation',
        moves:
          'd4 Nf6 c4 g6 Nf3 Bg7 g3 O-O Bg2 d6 O-O Nbd7 Nc3 e5 e4 c6 {Support ...exd4 and prepare ...Qb6.} h3 Qb6',
      },
    ],
  },
  {
    id: 'petrov',
    name: 'Petrov Defense',
    eco: 'C42–C43',
    color: 'b',
    summary:
      'Counter-attack e4 instead of defending e5. Very solid and drawish at top level, but rich in traps to know.',
    lines: [
      {
        id: 'main',
        name: 'Main line 3.Nxe5',
        moves:
          'e4 e5 Nf3 Nf6 {Counter-attack e4 instead of defending e5.} Nxe5 d6 {Do NOT take e4 yet – 3...Nxe4? 4.Qe2! is unpleasant.} Nf3 Nxe4 {Now it is safe.} d4 d5 {Support the knight on e4.} Bd3 Nc6 O-O Be7 c4 Nb4 {Hit the d3 bishop.}',
      },
      {
        id: 'nc3',
        name: '5.Nc3',
        moves:
          'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Nc3 Nxc3 {Trade – White gets doubled pawns but quick development.} dxc3 Be7 Be3 O-O Qd2 Nd7 O-O-O',
      },
      {
        id: 'steinitz',
        name: 'Steinitz 3.d4',
        moves:
          'e4 e5 Nf3 Nf6 d4 Nxe4 {Take the pawn – it is the point of the Petrov.} Bd3 d5 Nxe5 Nd7 {Challenge the strong e5 knight.} Nxd7 Bxd7 O-O Bd6 c4 c6',
      },
    ],
  },
  {
    id: 'slav',
    name: 'Slav Defense',
    eco: 'D10–D19',
    color: 'b',
    summary: 'Defend d5 with ...c6, keeping the c8 bishop free. A reliable answer to 1.d4 2.c4.',
    lines: [
      {
        id: 'main',
        name: 'Main line 4.Nc3 dxc4',
        moves:
          'd4 d5 c4 c6 {Support d5 while keeping the light bishop free.} Nf3 Nf6 Nc3 dxc4 {Take now that a4 is needed to stop ...b5.} a4 Bf5 {Develop the bishop before ...e6.} e3 e6 Bxc4 Bb4 O-O O-O Qe2 Nbd7',
      },
      {
        id: 'exchange',
        name: 'Exchange Variation',
        moves:
          'd4 d5 c4 c6 cxd5 cxd5 {Symmetrical structure.} Nc3 Nf6 Bf4 Nc6 e3 Bf5 {Mirror White\'s development.} Nf3 e6',
      },
      {
        id: 'e3',
        name: 'Quiet 3.Nf3 & 4.e3',
        moves:
          'd4 d5 c4 c6 Nf3 Nf6 e3 Bf5 {Out before ...e6 – the whole point of the Slav.} Nc3 e6 Nh4 Bg6 {Keep the bishop; hxg6 would open your h-file.} Nxg6 hxg6',
      },
    ],
  },
]

export const getOpening = (id: string) => OPENINGS.find((o) => o.id === id)
