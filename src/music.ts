import { midiFrequency } from "./notes";
import { t, type L } from "./i18n";

export type RecordedEvent = {
  type: "chord" | "note";
  symbol: string;
  pitchesMidi: number[];
  startBeat: number;
  durationBeats: number;
  velocity: number;
};

export type Project = {
  schemaVersion: 1;
  title: string;
  mode: "chords" | "performance";
  tempoBpm: number;
  scale: { tonic: "C" | "E"; type: "major" };
  events: RecordedEvent[];
};

export type SoundGroup = "pad" | "keys" | "synth";
export const SOUND_GROUPS: SoundGroup[] = ["pad", "keys", "synth"];

export type SoundPreset = {
  id: string;
  group: SoundGroup;
  name: L;
  mood: L;
  wave: OscillatorType;
  attack: number;
  /** Tempo (s) para cair até o nível de sustentação. */
  decay: number;
  /** 0..1: nível mantido enquanto o gesto segura a nota. */
  sustain: number;
  release: number;
  cutoff: number;
  echo: number;
  space: number;
  /** Vozes desafinadas por nota (supersaw). Padrão 2. */
  unison?: number;
  /** Abertura em cents entre as vozes. */
  spread?: number;
  /** 0..1: brilho de uma oitava acima, para o som "dreamscape". */
  shimmer?: number;
  /** Amplitude dos harmônicos (1º, 2º, 3º…). Quando presente, substitui a forma de onda. */
  partials?: number[];
  /** 0..1: reforço senoidal uma oitava abaixo da nota mais grave. */
  sub?: number;
  /** Profundidade do vibrato em cents. */
  vibrato?: number;
};

export const PRESETS: SoundPreset[] = [
  { id: "abyss", group: "pad", name: { pt: "Abismo", en: "Abyss" }, mood: { pt: "pad dark ambient", en: "dark ambient pad" }, wave: "sawtooth", attack: 0.9, decay: 1.2, sustain: 0.85, release: 3.4, cutoff: 650, echo: 0.38, space: 0.88 },
  { id: "dream", group: "pad", name: "Dreamscape", mood: { pt: "sonho e brilho", en: "dream and shimmer" }, wave: "triangle", unison: 3, spread: 9, shimmer: 0.38, attack: 0.5, decay: 1.6, sustain: 0.7, release: 2.8, cutoff: 3400, echo: 0.4, space: 0.86 },
  { id: "mist", group: "pad", name: { pt: "Névoa", en: "Mist" }, mood: { pt: "pad aberto e frio", en: "open, cold pad" }, wave: "triangle", attack: 0.7, decay: 1, sustain: 0.85, release: 3, cutoff: 1300, echo: 0.42, space: 0.8 },
  { id: "choir", group: "pad", name: { pt: "Coro", en: "Choir" }, mood: { pt: "vozes ao longe", en: "distant voices" }, wave: "sine", partials: [1, 0.5, 0.32, 0.12, 0.2, 0.08], unison: 3, spread: 11, vibrato: 9, attack: 0.55, decay: 1.2, sustain: 0.85, release: 2.2, cutoff: 2800, echo: 0.25, space: 0.82 },
  { id: "strings", group: "pad", name: { pt: "Cordas", en: "Strings" }, mood: { pt: "orquestra suave", en: "soft ensemble" }, wave: "sawtooth", unison: 4, spread: 12, vibrato: 7, attack: 0.38, decay: 1, sustain: 0.85, release: 1.7, cutoff: 2300, echo: 0.15, space: 0.62 },
  { id: "drone", group: "pad", name: { pt: "Subsolo", en: "Underground" }, mood: { pt: "drone grave", en: "deep drone" }, wave: "sine", unison: 3, spread: 6, sub: 0.8, attack: 1.4, decay: 1.5, sustain: 0.95, release: 4, cutoff: 520, echo: 0.3, space: 0.8 },
  { id: "glow", group: "pad", name: "Glow", mood: { pt: "brilho etéreo", en: "ethereal glow" }, wave: "triangle", attack: 0.05, decay: 0.8, sustain: 0.8, release: 1.1, cutoff: 3600, echo: 0.34, space: 0.5 },
  { id: "haze", group: "pad", name: "Haze", mood: { pt: "névoa e textura", en: "haze and texture" }, wave: "sawtooth", attack: 0.12, decay: 0.8, sustain: 0.7, release: 1.4, cutoff: 1500, echo: 0.26, space: 0.6 },
  { id: "void", group: "pad", name: "Void", mood: { pt: "escuro e profundo", en: "dark and deep" }, wave: "sine", attack: 0.18, decay: 0.5, sustain: 0.9, release: 2.2, cutoff: 1100, echo: 0.36, space: 0.72 },
  { id: "piano", group: "keys", name: "Piano", mood: { pt: "claro e direto", en: "clear and direct" }, wave: "triangle", attack: 0.006, decay: 1.6, sustain: 0.28, release: 0.45, cutoff: 5200, echo: 0.1, space: 0.22 },
  { id: "snow", group: "keys", name: { pt: "Neve", en: "Snowfall" }, mood: { pt: "piano macio no eco", en: "soft piano in the hall" }, wave: "sine", partials: [1, 0.28, 0.08, 0.03], unison: 2, spread: 7, shimmer: 0.1, attack: 0.02, decay: 2.8, sustain: 0.2, release: 2.6, cutoff: 1800, echo: 0.3, space: 0.9 },
  { id: "rhodes", group: "keys", name: "Rhodes", mood: { pt: "elétrico e quente", en: "warm electric" }, wave: "sine", partials: [1, 0.12, 0, 0.22, 0, 0.05], vibrato: 5, attack: 0.008, decay: 2.2, sustain: 0.25, release: 0.7, cutoff: 3800, echo: 0.15, space: 0.32 },
  { id: "lofi", group: "keys", name: "Lo-fi", mood: { pt: "fita gasta", en: "worn tape" }, wave: "sine", partials: [1, 0.4, 0.15], unison: 2, spread: 18, vibrato: 14, attack: 0.02, decay: 1.6, sustain: 0.4, release: 0.8, cutoff: 1400, echo: 0.18, space: 0.36 },
  { id: "organ", group: "keys", name: { pt: "Órgão", en: "Organ" }, mood: { pt: "catedral", en: "cathedral" }, wave: "sine", partials: [1, 0.7, 0.5, 0.35, 0, 0.25, 0, 0.15], attack: 0.03, decay: 0.3, sustain: 0.95, release: 0.5, cutoff: 4500, echo: 0.12, space: 0.62 },
  { id: "bell", group: "keys", name: { pt: "Sino", en: "Bell" }, mood: { pt: "cristalino", en: "crystalline" }, wave: "sine", attack: 0.004, decay: 2.4, sustain: 0.05, release: 1.2, cutoff: 7000, echo: 0.3, space: 0.45 },
  { id: "synthwave", group: "synth", name: "Synthwave", mood: { pt: "neon e retrô", en: "neon and retro" }, wave: "sawtooth", unison: 5, spread: 16, attack: 0.05, decay: 1.4, sustain: 0.72, release: 1.5, cutoff: 2600, echo: 0.42, space: 0.55 },
  { id: "lead", group: "synth", name: { pt: "Lead 80s", en: "80s Lead" }, mood: { pt: "solo de fliperama", en: "arcade solo" }, wave: "square", unison: 2, spread: 10, sub: 0.3, vibrato: 10, attack: 0.015, decay: 0.6, sustain: 0.55, release: 0.5, cutoff: 2300, echo: 0.35, space: 0.35 },
  { id: "pluck", group: "synth", name: "Pluck", mood: { pt: "gotas no eco", en: "drops in echo" }, wave: "triangle", attack: 0.003, decay: 0.5, sustain: 0.03, release: 0.35, cutoff: 4200, echo: 0.45, space: 0.35 },
  { id: "analog", group: "synth", name: { pt: "Baixo analógico", en: "Analog bass" }, mood: { pt: "grave redondo", en: "round low end" }, wave: "sawtooth", sub: 0.9, attack: 0.01, decay: 0.8, sustain: 0.55, release: 0.35, cutoff: 750, echo: 0.08, space: 0.2 },
  { id: "drift", group: "synth", name: "Drift", mood: { pt: "pulsos no espaço", en: "pulses in space" }, wave: "sine", attack: 0.03, decay: 0.6, sustain: 0.65, release: 1, cutoff: 2400, echo: 0.45, space: 0.45 },
  { id: "crystal", group: "pad", name: { pt: "Cristal", en: "Crystal" }, mood: { pt: "vidro que respira", en: "breathing glass" }, wave: "sine", partials: [1, 0, 0.35, 0, 0.2, 0, 0.1], unison: 3, spread: 8, shimmer: 0.3, vibrato: 4, attack: 0.8, decay: 2, sustain: 0.75, release: 3.6, cutoff: 4200, echo: 0.35, space: 0.92 },
  { id: "aurora", group: "pad", name: { pt: "Aurora", en: "Aurora" }, mood: { pt: "vento e brilho", en: "wind and glow" }, wave: "triangle", unison: 4, spread: 20, vibrato: 6, shimmer: 0.18, attack: 1.2, decay: 1.5, sustain: 0.9, release: 3.8, cutoff: 1900, echo: 0.3, space: 0.9 },
  { id: "kalimba", group: "keys", name: { pt: "Kalimba", en: "Kalimba" }, mood: { pt: "gotas de madeira", en: "wooden drops" }, wave: "sine", partials: [1, 0, 0, 0.35, 0, 0, 0.12], attack: 0.002, decay: 1.1, sustain: 0.02, release: 0.6, cutoff: 5200, echo: 0.32, space: 0.55 },
  { id: "musicbox", group: "keys", name: { pt: "Caixinha de música", en: "Music box" }, mood: { pt: "metal delicado", en: "delicate metal" }, wave: "sine", partials: [1, 0, 0.15, 0, 0, 0.5, 0, 0.2], shimmer: 0.25, attack: 0.002, decay: 1.8, sustain: 0.03, release: 1.4, cutoff: 7000, echo: 0.36, space: 0.75 },
  { id: "dreamlead", group: "synth", name: { pt: "Lead sonhador", en: "Dream lead" }, mood: { pt: "solo suave com vibrato", en: "soft solo with vibrato" }, wave: "sawtooth", unison: 3, spread: 9, vibrato: 12, shimmer: 0.12, attack: 0.08, decay: 1, sustain: 0.7, release: 1.2, cutoff: 1700, echo: 0.45, space: 0.7 }
];

type VoiceOsc = { osc: OscillatorNode; semitones: number };
type Voice = { groups: VoiceOsc[][]; gains: GainNode[]; notes: number[]; lfos: OscillatorNode[]; preset: SoundPreset };
/** "main" é o canal de sempre; "accomp" é a mão esquerda nas músicas. */
export type Channel = "main" | "accomp";

export class Synth {
  private context: AudioContext | null = null;
  private voices = new Map<Channel, Voice>();
  private analyser: AnalyserNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private echoWet: GainNode | null = null;
  private spaceWet: GainNode | null = null;
  private glide = 0.45;
  private preset: SoundPreset = PRESETS[0];
  private echo = PRESETS[0].echo;
  private space = PRESETS[0].space;

  get isReady(): boolean { return this.context?.state === "running"; }

  async ready(): Promise<void> {
    if (!this.context) {
      const context = new AudioContext({ latencyHint: "interactive" });
      this.context = context;
      const filter = context.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = this.preset.cutoff;
      this.filter = filter;
      const master = context.createGain();
      master.gain.value = 0.9;
      const limiter = context.createDynamicsCompressor();
      limiter.threshold.value = -14;
      limiter.ratio.value = 6;
      const analyser = context.createAnalyser();
      analyser.fftSize = 2048;
      this.analyser = analyser;
      filter.connect(master);
      master.connect(limiter).connect(analyser).connect(context.destination);

      const delay = context.createDelay(2);
      delay.delayTime.value = 0.42;
      const feedback = context.createGain();
      feedback.gain.value = 0.3;
      const damp = context.createBiquadFilter();
      damp.type = "lowpass";
      damp.frequency.value = 1500;
      const echoWet = context.createGain();
      echoWet.gain.value = this.echo * 0.7;
      this.echoWet = echoWet;
      filter.connect(delay);
      delay.connect(feedback).connect(damp).connect(delay);
      delay.connect(echoWet).connect(master);

      const convolver = context.createConvolver();
      const length = Math.floor(context.sampleRate * 4.2);
      const impulse = context.createBuffer(2, length, context.sampleRate);
      for (let channel = 0; channel < 2; channel++) {
        const data = impulse.getChannelData(channel);
        for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 2.5;
      }
      convolver.buffer = impulse;
      const spaceWet = context.createGain();
      spaceWet.gain.value = this.space * 1.5;
      this.spaceWet = spaceWet;
      filter.connect(convolver).connect(spaceWet).connect(master);
    }
    if (this.context.state === "suspended") await this.context.resume();
  }

  setPreset(preset: SoundPreset): void {
    this.preset = preset;
    this.setEffects(preset.echo, preset.space);
    if (this.context) this.filter?.frequency.setTargetAtTime(preset.cutoff, this.context.currentTime, 0.05);
  }

  /** 0..1: abre ou fecha o filtro (brilho do pad) enquanto a mão sobe ou desce. */
  setBrightness(value: number): void {
    if (!this.context || !this.filter) return;
    const factor = 0.35 + 1.5 * Math.max(0, Math.min(1, value));
    this.filter.frequency.setTargetAtTime(this.preset.cutoff * factor, this.context.currentTime, 0.06);
  }

  setEffects(echo: number, space: number): void {
    this.echo = echo;
    this.space = space;
    if (!this.context) return;
    this.echoWet?.gain.setTargetAtTime(echo * 0.7, this.context.currentTime, 0.05);
    this.spaceWet?.gain.setTargetAtTime(space * 1.5, this.context.currentTime, 0.05);
  }

  getWaveform(): Uint8Array<ArrayBuffer> | null {
    if (!this.analyser) return null;
    const data = new Uint8Array(new ArrayBuffer(this.analyser.fftSize));
    this.analyser.getByteTimeDomainData(data);
    return data;
  }

  /** Toca notas num canal; `preset` permite um timbre próprio para o canal (ex.: pad na mão esquerda). */
  play(notes: number[], velocity = 1, channel: Channel = "main", preset: SoundPreset = this.preset): void {
    const context = this.context;
    if (!context) return;
    this.stop(channel);
    const now = context.currentTime;
    const { attack, decay, sustain, wave, shimmer = 0 } = preset;
    const unison = preset.unison ?? 2;
    const spread = preset.spread ?? 6;
    const peak = (0.13 * velocity * Math.sqrt(2 / unison)) / Math.sqrt(notes.length);
    const groups: VoiceOsc[][] = [];
    const gains: GainNode[] = [];
    const lfos: OscillatorNode[] = [];
    const { partials, sub = 0, vibrato = 0 } = preset;
    const periodic = partials ? context.createPeriodicWave(new Float32Array(partials.length + 1), new Float32Array([0, ...partials])) : null;
    let vibratoDepth: GainNode | null = null;
    if (vibrato > 0) {
      const lfo = context.createOscillator();
      lfo.frequency.value = 5.1;
      vibratoDepth = context.createGain();
      vibratoDepth.gain.value = vibrato;
      lfo.connect(vibratoDepth);
      lfo.start(now);
      lfos.push(lfo);
    }
    const lowest = Math.min(...notes);
    for (const note of notes) {
      const group: VoiceOsc[] = [];
      const gain = context.createGain();
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(peak, now + attack);
      gain.gain.setTargetAtTime(peak * sustain, now + attack, decay / 3);
      gain.connect(this.filter!);
      for (let voice = 0; voice < unison; voice++) {
        const oscillator = context.createOscillator();
        if (periodic) oscillator.setPeriodicWave(periodic); else oscillator.type = wave;
        vibratoDepth?.connect(oscillator.detune);
        oscillator.frequency.value = midiFrequency(note);
        oscillator.detune.value = unison === 2 ? (voice ? spread : 0) : (voice / (unison - 1) - 0.5) * 2 * spread;
        oscillator.connect(gain);
        oscillator.start(now);
        group.push({ osc: oscillator, semitones: 0 });
      }
      if (shimmer > 0) {
        const bell = context.createOscillator();
        const bellGain = context.createGain();
        bell.type = "sine";
        bell.frequency.value = midiFrequency(note + 12);
        bellGain.gain.value = shimmer;
        bell.connect(bellGain).connect(gain);
        bell.start(now);
        group.push({ osc: bell, semitones: 12 });
      }
      if (sub > 0 && note === lowest) {
        const low = context.createOscillator();
        const lowGain = context.createGain();
        low.type = "sine";
        low.frequency.value = midiFrequency(note - 12);
        lowGain.gain.value = sub;
        low.connect(lowGain).connect(gain);
        low.start(now);
        group.push({ osc: low, semitones: -12 });
      }
      groups.push(group);
      gains.push(gain);
    }
    this.voices.set(channel, { groups, gains, notes: [...notes], lfos, preset });
  }

  setGlide(seconds: number): void { this.glide = Math.max(0.03, seconds); }

  /** Troca de acorde ou nota sem reataque: cada voz desliza para a nova altura (como um crossfade). */
  glideTo(notes: number[], channel: Channel = "main"): boolean {
    const context = this.context;
    const voice = this.voices.get(channel);
    if (!context || !voice || notes.length !== voice.notes.length) return false;
    const now = context.currentTime;
    voice.groups.forEach((group, index) => {
      for (const { osc, semitones } of group) {
        const param = osc.frequency;
        const from = param.value;
        if (typeof param.cancelAndHoldAtTime === "function") param.cancelAndHoldAtTime(now);
        else param.cancelScheduledValues(now);
        param.setValueAtTime(from, now);
        param.exponentialRampToValueAtTime(midiFrequency(notes[index] + semitones), now + this.glide);
      }
    });
    voice.notes = [...notes];
    return true;
  }

  isPlaying(channel: Channel = "main"): boolean { return this.voices.has(channel); }

  stop(channel: Channel = "main"): void {
    const voice = this.voices.get(channel);
    if (!this.context || !voice) return;
    const now = this.context.currentTime;
    const release = voice.preset.release;
    for (const gain of voice.gains) {
      const param = gain.gain;
      if (typeof param.cancelAndHoldAtTime === "function") param.cancelAndHoldAtTime(now);
      else param.cancelScheduledValues(now);
      param.setTargetAtTime(0, now, release / 5);
    }
    for (const group of voice.groups) for (const { osc } of group) osc.stop(now + release * 1.5);
    for (const lfo of voice.lfos) lfo.stop(now + release * 1.5);
    this.voices.delete(channel);
  }

  stopAll(): void { for (const channel of [...this.voices.keys()]) this.stop(channel); }

  async dispose(): Promise<void> {
    this.stopAll();
    if (this.context) await this.context.close();
    this.context = null;
  }
}

export function validateProject(value: unknown): Project {
  if (!value || typeof value !== "object") throw new Error(t("err.projectInvalid"));
  const candidate = value as Partial<Project>;
  if (candidate.schemaVersion !== 1 || !["chords", "performance"].includes(candidate.mode ?? "") || !Array.isArray(candidate.events)) {
    throw new Error(t("err.projectFormat"));
  }
  if (candidate.events.length > 10000) throw new Error(t("err.projectBig"));
  for (const event of candidate.events) {
    if (!["chord", "note"].includes(event.type) || !Array.isArray(event.pitchesMidi) || event.pitchesMidi.length > 8 ||
      (event.type === "note" && event.pitchesMidi.length !== 1) ||
      !event.pitchesMidi.every((note) => Number.isInteger(note) && note >= 0 && note <= 127) ||
      !Number.isFinite(event.startBeat) || event.startBeat < 0 ||
      !Number.isFinite(event.durationBeats) || event.durationBeats <= 0 || event.durationBeats > 128) {
      throw new Error(t("err.projectEvents"));
    }
  }
  return candidate as Project;
}
