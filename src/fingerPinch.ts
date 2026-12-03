/**
 * Pinça por dedo: o polegar é a base e indicador, médio, anelar ou mindinho encostam nele.
 * Cada combinação é um "botão". Usa os pontos 3D do MediaPipe, normalizados pelo tamanho da palma.
 */

type Point3 = { x: number; y: number; z: number };
export type HandSide = "left" | "right";

export const THUMB_TIP = 4;
export const PINCH_TIPS = [8, 12, 16, 20] as const;
/** Anelar e mindinho alcançam o polegar com mais dificuldade: ganham um limiar um pouco mais folgado. */
const REACH_BIAS = [1, 1.05, 1.14, 1.24];
const RELEASE_HOLD_MS = 130;

const distance = (a: Point3, b: Point3) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

/** Distância de cada ponta (indicador → mindinho) até o polegar, em "tamanhos de palma", já compensada. */
export function fingerRatios(points: Point3[]): number[] {
  if (points.length < 21) return [9, 9, 9, 9];
  const palm = Math.max(distance(points[0], points[9]), 1e-4);
  return PINCH_TIPS.map((tip, index) => distance(points[THUMB_TIP], points[tip]) / palm / REACH_BIAS[index]);
}

/** Quais dos quatro dedos estão dobrados para dentro da palma (ponta não passa da junta do meio). */
export function curledFingers(points: Point3[]): boolean[] {
  if (points.length < 21) return [false, false, false, false];
  return PINCH_TIPS.map((tip) => distance(points[tip], points[0]) < distance(points[tip - 2], points[0]) * 1.05);
}

/** Detector de uma mão: devolve o dedo em pinça (0 = indicador … 3 = mindinho) ou -1. */
export class FingerPinch {
  private active = -1;
  private candidate = -1;
  private streak = 0;
  private lastHeld = 0;
  private engage = 0.36;
  private release = 0.55;

  setThresholds(engage: number, release: number): void {
    // Teto de segurança: uma mão relaxada nunca deve contar como pinça.
    this.engage = Math.min(0.46, engage);
    this.release = Math.max(this.engage + 0.1, Math.min(0.68, release));
  }

  get engageAt(): number { return this.engage; }

  update(ratios: number[] | null, now: number, curled: boolean[] = []): number {
    let wanted = -1;
    if (ratios) {
      const best = ratios.indexOf(Math.min(...ratios));
      const second = Math.min(...ratios.filter((_, index) => index !== best));
      // Três ou mais dedos junto do polegar é mão fechada, não uma pinça.
      // Mão fechada = três ou mais dedos dobrados. Sem essa informação, cai na distância ao polegar.
      const fist = curled.length
        ? curled.filter(Boolean).length >= 3
        : ratios.filter((value) => value < this.engage * 1.25).length >= 3;
      const clear = second - ratios[best] > 0.05 || ratios[best] < this.engage * 0.65;
      // Pinça de verdade deixa os outros dedos soltos. Com dois ou mais deles dobrados é uma mão
      // apontando ou fechando, em que o polegar descansa sobre um dedo sem querer tocar.
      const resting = (finger: number) => curled.filter((isCurled, index) => isCurled && index !== finger).length >= 2;
      const canEngage = !fist && !resting(best) && ratios[best] < this.engage && clear;
      if (this.active >= 0) {
        if (canEngage && best !== this.active && ratios[this.active] - ratios[best] > 0.12) wanted = best;
        else if (!resting(this.active) && ratios[this.active] < this.release) wanted = this.active;
      } else if (canEngage) wanted = best;
    }

    if (wanted === this.active) {
      this.streak = 0;
      if (this.active >= 0) this.lastHeld = now;
      return this.active;
    }
    if (wanted === -1) {
      // Segura a soltura: um tremor ou um quadro perdido não corta o som.
      if (now - this.lastHeld >= RELEASE_HOLD_MS) this.active = -1;
      this.streak = 0;
      return this.active;
    }
    // Dedo novo precisa de 2 quadros seguidos.
    this.streak = this.candidate === wanted ? this.streak + 1 : 1;
    this.candidate = wanted;
    if (this.streak >= 2) { this.active = wanted; this.streak = 0; this.lastHeld = now; }
    return this.active;
  }

  reset(): void { this.active = -1; this.candidate = -1; this.streak = 0; this.lastHeld = 0; }
}

/**
 * Qual acorde um dedo toca. Até 4 acordes, qualquer mão toca todos. Com 5 ou mais, a mão esquerda
 * toca do 1º ao 4º e a direita os seguintes; com uma mão só e até 5 acordes, ela fica com os 4 primeiros.
 */
export function chordSlot(side: HandSide, finger: number, chordCount: number, handCount: number): number {
  if (finger < 0) return -1;
  const useSecondBank = chordCount > 4 && side === "right" && !(handCount === 1 && chordCount <= 5);
  const slot = (useSecondBank ? 4 : 0) + finger;
  return slot < chordCount ? slot : -1;
}

/** Duas mãos pinçando: soa a pinça mais recente; ao soltá-la, volta para a que continua segurada. */
export class PinchStack {
  private order: string[] = [];
  update(active: string[]): string | null {
    this.order = this.order.filter((id) => active.includes(id));
    for (const id of active) if (!this.order.includes(id)) this.order.push(id);
    return this.order[this.order.length - 1] ?? null;
  }
  reset(): void { this.order = []; }
}
