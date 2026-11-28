/**
 * Orbes de realidade aumentada. Cada ponta de dedo carrega um orbe com o acorde que ela toca;
 * quando o polegar encosta, nasce um orbe ressonante envolto em ondas que vêm do áudio real.
 * Desenha na taxa da tela e suaviza as posições, então fica fluido mesmo com a câmera a 15 fps.
 */

export type OrbFinger = { slot: number; x: number; y: number; label: string; color: string; closeness: number; active: boolean };
export type OrbHand = { key: string; thumb: { x: number; y: number }; fingers: OrbFinger[] };
/** Coordenadas em fração da tela (0..1). `leading` é o orbe que está soando agora. */
export type OrbScene = { hands: OrbHand[]; leading: string | null };

type Smooth = { x: number; y: number; level: number };
type Ripple = { id: string; born: number; color: string };

const TAU = Math.PI * 2;
const alpha = (color: string, value: number) => color + Math.round(Math.max(0, Math.min(1, value)) * 255).toString(16).padStart(2, "0");

export class OrbRenderer {
  private points = new Map<string, Smooth>();
  private ripples: Ripple[] = [];
  private sounding = new Set<string>();

  private follow(id: string, x: number, y: number, level: number): Smooth {
    const previous = this.points.get(id);
    if (!previous) { const created = { x, y, level }; this.points.set(id, created); return created; }
    previous.x += (x - previous.x) * 0.42;
    previous.y += (y - previous.y) * 0.42;
    previous.level += (level - previous.level) * 0.25;
    return previous;
  }

  reset(): void { this.points.clear(); this.ripples = []; this.sounding.clear(); }

  draw(canvas: HTMLCanvasElement, scene: OrbScene | null, samples: Uint8Array | null, time: number, calm = false): void {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    if (!W || !H) return;
    if (canvas.width !== Math.floor(W * ratio) || canvas.height !== Math.floor(H * ratio)) {
      canvas.width = Math.floor(W * ratio);
      canvas.height = Math.floor(H * ratio);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (!scene) { this.reset(); return; }

    // Volume atual do som (0..1)
    let energy = 0;
    if (samples) {
      let total = 0;
      for (let i = 0; i < samples.length; i += 8) { const v = (samples[i] - 128) / 128; total += v * v; }
      energy = Math.min(1, Math.sqrt(total / (samples.length / 8)) * 4.5);
    }
    const unit = Math.max(0.72, Math.min(1.25, Math.min(W, H) / 700));
    const seconds = calm ? 0 : time / 1000;
    const alive = new Set<string>();
    const nowSounding = new Set<string>();
    const resonant: { id: string; x: number; y: number; finger: OrbFinger; leading: boolean }[] = [];

    for (const hand of scene.hands) {
      const thumb = this.follow(`${hand.key}:thumb`, hand.thumb.x * W, hand.thumb.y * H, 1);
      alive.add(`${hand.key}:thumb`);
      this.dot(ctx, thumb.x, thumb.y, 3.5 * unit, "#ffffff", 0.8);

      let nearest: { p: Smooth; finger: OrbFinger } | null = null;
      for (const finger of hand.fingers) {
        const id = `${hand.key}:${finger.slot}`;
        const p = this.follow(id, finger.x * W, finger.y * H, finger.active ? 1 : finger.closeness);
        alive.add(id);
        if (finger.active) {
          resonant.push({ id, x: (p.x + thumb.x) / 2, y: (p.y + thumb.y) / 2, finger, leading: scene.leading === id });
          nowSounding.add(id);
          continue;
        }
        if (!nearest || p.level > nearest.p.level) nearest = { p, finger };
        this.dot(ctx, p.x, p.y, (4 + p.level * 4) * unit, finger.color, 0.65 + p.level * 0.35);
        this.name(ctx, p.x, p.y - (17 + p.level * 4) * unit, finger.label, unit, 0.6 + p.level * 0.4);
      }

      // Um fio fino mostra qual dedo está chegando
      if (nearest && nearest.p.level > 0.45 && !hand.fingers.some((finger) => finger.active)) {
        ctx.beginPath();
        ctx.moveTo(thumb.x, thumb.y);
        ctx.lineTo(nearest.p.x, nearest.p.y);
        ctx.lineWidth = 1;
        ctx.strokeStyle = alpha(nearest.finger.color, nearest.p.level * 0.8);
        ctx.stroke();
      }
    }

    for (const id of nowSounding) {
      const found = resonant.find((item) => item.id === id);
      if (!this.sounding.has(id) && found && !calm) this.ripples.push({ id, born: time, color: found.finger.color });
    }
    this.sounding = nowSounding;

    // Uma única ondulação no instante do toque
    this.ripples = this.ripples.filter((ripple) => time - ripple.born < 700 && resonant.some((item) => item.id === ripple.id));
    for (const ripple of this.ripples) {
      const item = resonant.find((entry) => entry.id === ripple.id)!;
      const progress = (time - ripple.born) / 700;
      ctx.beginPath();
      ctx.arc(item.x, item.y, (24 + progress * 80) * unit, 0, TAU);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = alpha(ripple.color, 0.6 * (1 - progress));
      ctx.stroke();
    }

    for (const item of resonant.sort((a, b) => Number(a.leading) - Number(b.leading))) {
      this.resonate(ctx, item.x, item.y, item.finger, item.leading ? energy : energy * 0.25, item.leading, samples, seconds, unit);
    }
    for (const id of this.points.keys()) if (!alive.has(id)) this.points.delete(id);
  }

  private dot(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string, strength: number): void {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fillStyle = alpha(color, strength);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, radius + 3, 0, TAU);
    ctx.lineWidth = 1;
    ctx.strokeStyle = alpha("#ffffff", 0.35 * strength);
    ctx.stroke();
  }

  private name(ctx: CanvasRenderingContext2D, x: number, y: number, label: string, unit: number, strength: number): void {
    ctx.font = `700 ${Math.round(12 * unit)}px "Manrope Variable", system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 3;
    ctx.strokeStyle = `rgba(8, 6, 20, ${0.5 * strength})`;
    ctx.strokeText(label, x, y);
    ctx.fillStyle = alpha("#ffffff", strength);
    ctx.fillText(label, x, y);
    ctx.textBaseline = "alphabetic";
  }

  /** Orbe ressonante: um núcleo de vidro, um anel de onda e uma linha synthwave fina, ambos seguindo o áudio. */
  private resonate(ctx: CanvasRenderingContext2D, x: number, y: number, finger: OrbFinger, energy: number, leading: boolean, samples: Uint8Array | null, seconds: number, unit: number): void {
    const color = finger.color;
    const radius = (22 + energy * 7) * unit;
    const wave = (position: number) => samples ? (samples[Math.floor(position * (samples.length - 1))] - 128) / 128 : 0;

    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * 2.6);
    glow.addColorStop(0, alpha(color, leading ? 0.42 : 0.22));
    glow.addColorStop(1, alpha(color, 0));
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, radius * 2.6, 0, TAU); ctx.fill();

    if (leading) {
      const reach = 130 * unit;
      const fade = ctx.createLinearGradient(x - reach, y, x + reach, y);
      fade.addColorStop(0, alpha(color, 0));
      fade.addColorStop(0.5, alpha(color, 0.9));
      fade.addColorStop(1, alpha(color, 0));
      ctx.strokeStyle = fade;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let step = 0; step <= 80; step++) {
        const t = step / 80;
        const envelope = Math.sin(t * Math.PI) ** 2;
        const height = (wave(t) * 56 + Math.sin(t * 20 - seconds * 6) * (2 + energy * 6)) * envelope * unit;
        const px = x - reach + t * reach * 2;
        if (step === 0) ctx.moveTo(px, y + height); else ctx.lineTo(px, y + height);
      }
      ctx.stroke();
    }

    // Anel de onda em volta do orbe (amostra espelhada para fechar sem emenda)
    ctx.beginPath();
    for (let step = 0; step <= 96; step++) {
      const t = step / 96;
      const mirrored = t < 0.5 ? t * 2 : (1 - t) * 2;
      const r = radius * 1.5 + wave(mirrored * 0.5) * 18 * unit + Math.sin(t * TAU * 6 + seconds * 4) * (1 + energy * 3) * unit;
      const angle = t * TAU + seconds * 0.6;
      const px = x + Math.cos(angle) * r;
      const py = y + Math.sin(angle) * r;
      if (step === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = alpha(color, leading ? 0.9 : 0.45);
    ctx.stroke();

    // Núcleo de vidro
    ctx.beginPath(); ctx.arc(x, y, radius, 0, TAU);
    ctx.fillStyle = alpha(color, leading ? 0.62 : 0.35);
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = alpha("#ffffff", 0.75);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = `700 ${Math.round(15 * unit)}px "Manrope Variable", system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(finger.label, x, y + 0.5);
    ctx.textBaseline = "alphabetic";
  }
}
