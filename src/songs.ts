import type { L } from "./i18n";

/**
 * Biblioteca de músicas, cada uma com duas mãos:
 * - `notes` é a mão direita (melodia): "C4" = Dó central, "#" sobe meio tom, ":2" = duração em tempos (padrão 1).
 * - `left` é a mão esquerda (acordes): "Am:4" = Lá menor por 4 tempos, "-:2" = 2 tempos de pausa.
 * As duas partes precisam ter a mesma duração total (o teste em scripts confere isso).
 * Para adicionar uma música, basta incluir um item em SONGS.
 */

export type SongNote = { midi: number; beats: number };
/** `symbol` null = pausa da mão esquerda. */
export type SongChord = { symbol: string | null; beats: number };
export type Song = { id: string; title: L; subtitle: L; tempo: number; notes: SongNote[]; left: SongChord[] };

const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function parseSong(source: string): SongNote[] {
  return source.trim().split(/\s+/).map((token) => {
    const match = /^([A-G])(#?)(\d)(?::(\d*\.?\d+))?$/.exec(token);
    if (!match) throw new Error(`Invalid melody note: ${token}`);
    const [, letter, sharp, octave, beats] = match;
    return { midi: (Number(octave) + 1) * 12 + SEMITONES[letter] + (sharp ? 1 : 0), beats: beats ? Number(beats) : 1 };
  });
}

export function parseLeft(source: string): SongChord[] {
  return source.trim().split(/\s+/).map((token) => {
    const match = /^(-|[A-G][#b]?(?:maj7|m7|m|dim)?)(?::(\d*\.?\d+))?$/.exec(token);
    if (!match) throw new Error(`Invalid left-hand chord: ${token}`);
    return { symbol: match[1] === "-" ? null : match[1], beats: match[2] ? Number(match[2]) : 1 };
  });
}

const define = (id: string, title: L, subtitle: L, tempo: number, melody: string, left: string): Song =>
  ({ id, title, subtitle, tempo, notes: parseSong(melody), left: parseLeft(left) });

export const SONGS: Song[] = [
  // Originais no clima dreamscape
  define("vagalume", { pt: "Vaga-lume", en: "Firefly" }, { pt: "Original, Fmaj7 Em7 Dm7 Cmaj7", en: "Original, Fmaj7 Em7 Dm7 Cmaj7" }, 76,
    "A4:2 C5 E5 D5:2 B4:2 A4:2 F4 A4 G4:4 A4 C5 E5:2 G5:2 E5:2 F5:2 D5 C5 E5:4",
    "Fmaj7:4 Em7:4 Dm7:4 Cmaj7:4 Fmaj7:4 Em7:4 Dm7:4 Cmaj7:4"),
  define("neon", { pt: "Neon Noturno", en: "Night Neon" }, { pt: "Original, Am7 Fmaj7 Cmaj7 G", en: "Original, Am7 Fmaj7 Cmaj7 G" }, 84,
    "E5 D5 C5 A4 C5:2 A4:2 G4 B4 C5 E5 D5:4 E5 G5 E5 C5 A4:3 C5 B4:2 G4:2 A4:4",
    "Am7:4 Fmaj7:4 Cmaj7:4 G:4 Am7:4 Fmaj7:4 G:4 Am7:4"),
  define("oceano", { pt: "Oceano", en: "Ocean" }, { pt: "Original, D A Bm G", en: "Original, D A Bm G" }, 80,
    "F#4:2 A4:2 E4:2 C#5:2 D5:2 B4:2 A4:4 F#5 E5 D5:2 C#5:2 E5:2 D5 C#5 B4:2 B4:2 A4:2 F#4:4",
    "D:4 A:4 Bm:4 G:4 D:4 A:4 Bm:4 G:4 D:4"),
  define("estrelas", { pt: "Poeira de Estrelas", en: "Stardust" }, { pt: "Original, Em C G D", en: "Original, Em C G D" }, 78,
    "B4:2 G4 E4 E4:2 G4:2 D5:2 B4:2 A4:4 B4 D5 E5:2 G5:2 E5:2 D5 B4 G4:2 F#4:2 A4:2 E4:4",
    "Em:4 C:4 G:4 D:4 Em:4 C:4 G:4 D:4 Em:4"),
  define("aurora", "Aurora", { pt: "Original, C G Am F", en: "Original, C G Am F" }, 92,
    "E4:2 G4:2 A4:3 G4:1 E4:2 D4:2 C4:4 D4:2 E4:2 G4:3 E4:1 D4:2 C4:2 A3:4",
    "C:4 G:4 Am:4 F:4 C:4 G:4 Am:4 F:4"),
  define("mare", { pt: "Maré", en: "Tide" }, { pt: "Original, Am G Em F C", en: "Original, Am G Em F C" }, 88,
    "A4:2 C5:2 B4:2 G4:2 A4:4 E4:4 G4:2 A4:2 C5:2 D5:2 E5:4 C5:4 B4:2 A4:2 G4:2 E4:2 A4:8",
    "Am:4 G:4 Am:4 Em:4 Am:4 F:4 C:4 Am:4 G:4 Em:4 Am:8"),
  define("neblina", { pt: "Neblina", en: "Mist" }, { pt: "Original, Dm F C Bb", en: "Original, Dm F C Bb" }, 88,
    "D4:2 F4:2 A4:2 C5:2 A4:2 F4:2 E4:4 D4:2 F4:2 G4:2 A4:2 G4:2 F4:2 D4:4 E4:2 F4:2 A4:2 C5:2 D5:8",
    "Dm:8 F:4 C:4 Bb:8 C:4 Dm:4 C:4 F:4 Bb:4 Dm:4"),
  // Domínio público
  define("canon", { pt: "Cânone em Ré", en: "Canon in D" }, { pt: "Pachelbel", en: "Pachelbel" }, 66,
    "F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2 D5:2 C#5:2 B4:2 A4:2 G4:2 F#4:2 G4:2 E4:2",
    "D:2 A:2 Bm:2 F#m:2 G:2 D:2 G:2 A:2 D:2 A:2 Bm:2 F#m:2 G:2 D:2 G:2 A:2"),
  define("escala", { pt: "Escala de Dó", en: "C major scale" }, { pt: "Dó Ré Mi Fá Sol Lá Si Dó", en: "C D E F G A B C" }, 84,
    "C4 D4 E4 F4 G4 A4 B4 C5 B4 A4 G4 F4 E4 D4 C4:2",
    "C:4 F:2 G:2 G:2 F:2 C:1 G:1 C:2"),
  define("estrelinha", { pt: "Brilha, Brilha, Estrelinha", en: "Twinkle, Twinkle, Little Star" }, { pt: "Cantiga tradicional", en: "Traditional nursery song" }, 100,
    "C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2 " +
    "C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2",
    "C:2 C:2 F:2 C:2 F:2 C:2 G:2 C:2 C:2 F:2 C:2 G:2 C:2 F:2 C:2 G:2 C:2 C:2 F:2 C:2 F:2 C:2 G:2 C:2"),
  define("ode", { pt: "Ode à Alegria", en: "Ode to Joy" }, "Beethoven", 108,
    "E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2 " +
    "E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2",
    "C:4 G:4 C:4 G:4 C:4 G:4 C:4 G:2 C:2"),
  define("parabens", { pt: "Parabéns pra Você", en: "Happy Birthday" }, { pt: "Tradicional", en: "Traditional" }, 100,
    "G4:.75 G4:.25 A4 G4 C5 B4:2 G4:.75 G4:.25 A4 G4 D5 C5:2 " +
    "G4:.75 G4:.25 G5 E5 C5 B4 A4:2 F5:.75 F5:.25 E5 C5 D5 C5:2",
    "C:1 C:3 G:3 G:3 C:3 C:3 F:3 C:3 G:1 C:2"),
  define("jingle", "Jingle Bells", { pt: "Refrão", en: "Chorus" }, 120,
    "E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:4 F4 F4 F4:1.5 F4:.5 F4 E4 E4 E4:.5 E4:.5 E4 D4 D4 E4 D4:2 G4:2",
    "C:4 C:4 C:4 C:4 F:4 C:4 D:4 G:4"),
  define("jacques", "Frère Jacques", { pt: "Cantiga francesa", en: "French nursery song" }, 100,
    "C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 " +
    "G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 C4 G3 C4:2 C4 G3 C4:2",
    "C:4 C:4 C:4 C:4 C:4 C:4 C:1 G:1 C:2 C:1 G:1 C:2"),
  define("luar", { pt: "Ao Luar", en: "Au clair de la lune" }, "Au clair de la lune", 100,
    "C4 C4 C4 D4 E4:2 D4:2 C4 E4 D4 D4 C4:4 C4 C4 C4 D4 E4:2 D4:2 C4 E4 D4 D4 C4:4",
    "C:4 C:2 G:2 C:2 G:2 C:4 C:4 C:2 G:2 C:2 G:2 C:4"),
  define("elisa", { pt: "Para Elisa", en: "Für Elise" }, { pt: "Beethoven, tema", en: "Beethoven, theme" }, 124,
    "E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 A4:1.5 C4:.5 E4:.5 A4:.5 B4:1.5 E4:.5 G#4:.5 B4:.5 C5:1.5 " +
    "E4:.5 E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 A4:1.5 C4:.5 E4:.5 A4:.5 B4:1.5 E4:.5 C5:.5 B4:.5 A4:2",
    "-:4 Am:3 E:3 Am:2 -:4 Am:3 E:3 Am:2")
];

export const totalBeats = (parts: { beats: number }[]) => parts.reduce((sum, part) => sum + part.beats, 0);

/** Tempo (em batidas) em que cada nota da melodia começa. */
export function noteStarts(song: Song): number[] {
  let cursor = 0;
  return song.notes.map((note) => { const start = cursor; cursor += note.beats; return start; });
}

/** Índice do acorde da mão esquerda que está soando no tempo `beat`. */
export function leftIndexAt(song: Song, beat: number): number {
  let cursor = 0;
  for (let index = 0; index < song.left.length; index++) {
    cursor += song.left[index].beats;
    if (beat < cursor - 1e-6) return index;
  }
  return song.left.length - 1;
}

export function songRange(song: Song): { low: number; high: number; hasSharps: boolean } {
  const pitches = song.notes.map((note) => note.midi);
  const low = Math.min(...pitches);
  const high = Math.max(...pitches);
  return { low, high, hasSharps: pitches.some((pitch) => [1, 3, 6, 8, 10].includes(pitch % 12)) };
}

/** Alturas distintas da música, da mais grave à mais aguda: viram as faixas do modo partitura. */
export function staffPitches(song: Song): number[] {
  return [...new Set(song.notes.map((note) => note.midi))].sort((a, b) => a - b);
}
