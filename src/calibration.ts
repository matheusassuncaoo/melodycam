/**
 * Calibração guiada: mede a pinça da própria pessoa (aberta e fechada) e o alcance vertical da mão.
 * Só conta quadros em que há mão visível, então câmera lenta ou uma mão que sai do quadro não estragam a medida.
 */

export type CalibStep = "find" | "open" | "close" | "up" | "down" | "done";
export type Calibration = { open: number; closed: number; top: number; bottom: number };
/** ratio: abertura da pinça; y: altura do centro da palma na tela (0 = topo). */
export type CalibSample = { ratio: number; y: number };
export type CalibState = { step: CalibStep; progress: number; retry: boolean };

export const CALIB_ORDER: CalibStep[] = ["find", "open", "close", "up", "down"];
const NEEDED: Record<CalibStep, number> = { find: 12, open: 22, close: 22, up: 20, down: 20, done: 0 };
/** Tempo para a pessoa ler a instrução e se posicionar antes de a medida começar. */
const SETTLE_MS = 1100;
const MIN_PINCH_SPAN = 0.15;
const MIN_REACH = 0.18;

function percentile(values: number[], fraction: number): number {
  const ordered = [...values].sort((a, b) => a - b);
  return ordered[Math.min(ordered.length - 1, Math.floor(ordered.length * fraction))];
}

export class CalibrationFlow {
  step: CalibStep = "find";
  private samples: number[] = [];
  private enteredAt: number | null = null;
  private retry = false;
  private failures = 0;
  private values: Calibration = { open: 0, closed: 0, top: 0, bottom: 0 };

  get result(): Calibration | null { return this.step === "done" ? { ...this.values } : null; }

  private go(step: CalibStep, retry = false): void {
    this.step = step;
    this.samples = [];
    this.enteredAt = null;
    this.retry = retry;
  }

  private state(): CalibState {
    const progress = this.step === "done" ? 1 : Math.min(1, this.samples.length / NEEDED[this.step]);
    return { step: this.step, progress, retry: this.retry };
  }

  feed(now: number, sample: CalibSample | null): CalibState {
    if (this.step === "done") return this.state();
    if (this.enteredAt === null) this.enteredAt = now;
    if (this.step === "find") {
      // Exige a mão presente em quadros seguidos.
      if (sample) this.samples.push(1); else this.samples = [];
      if (this.samples.length >= NEEDED.find) this.go("open");
      return this.state();
    }
    if (!sample || now - this.enteredAt < SETTLE_MS) return this.state();
    this.samples.push(this.step === "open" || this.step === "close" ? sample.ratio : sample.y);
    if (this.samples.length < NEEDED[this.step]) return this.state();

    if (this.step === "open") {
      this.values.open = percentile(this.samples, 0.6);
      this.go("close");
    } else if (this.step === "close") {
      this.values.closed = percentile(this.samples, 0.4);
      if (this.values.open - this.values.closed >= MIN_PINCH_SPAN) { this.failures = 0; this.go("up"); }
      else this.go(++this.failures >= 2 ? "open" : "close", true);
    } else if (this.step === "up") {
      this.values.top = percentile(this.samples, 0.3);
      this.go("down");
    } else if (this.step === "down") {
      this.values.bottom = percentile(this.samples, 0.7);
      if (this.values.bottom - this.values.top >= MIN_REACH) this.go("done");
      else this.go("up", true);
    }
    return this.state();
  }
}

export function isCalibration(value: unknown): value is Calibration {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Calibration;
  return [candidate.open, candidate.closed, candidate.top, candidate.bottom].every(Number.isFinite)
    && candidate.open > candidate.closed && candidate.bottom > candidate.top;
}
