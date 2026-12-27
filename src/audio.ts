let ctx: AudioContext | undefined;
export function enable() {
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
  } catch {
    /* Sound is optional. */
  }
}
export function tone(hz: number, length = 0.08, volume = 0.06) {
  if (!ctx || ctx.state !== "running") return;
  const osc = ctx.createOscillator(),
    gain = ctx.createGain(),
    now = ctx.currentTime;
  osc.type = "triangle";
  osc.frequency.setValueAtTime(hz, now);
  osc.frequency.exponentialRampToValueAtTime(hz * 0.42, now + length);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + length);
}
export function tick() {
  tone(1350, 0.027);
  tone(285, 0.1, 0.14);
}
