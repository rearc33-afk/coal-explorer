// Voice mask: a 20 band vocoder. Your words stay, your pitch and tone are replaced
// by one shared carrier, so every miner sounds alike. Raw mic audio never leaves the computer.
class Mask extends AudioWorkletProcessor {
  constructor() {
    super();
    const n = 20, lo = 180, hi = Math.min(6500, sampleRate * 0.45);
    this.bands = Array.from({ length: n }, (_, i) => {
      const f = lo * Math.pow(hi / lo, i / (n - 1));
      const w = 2 * Math.PI * f / sampleRate, alpha = Math.sin(w) / (2 * 6);
      const c = { b0: alpha / (1 + alpha), a1: -2 * Math.cos(w) / (1 + alpha), a2: (1 - alpha) / (1 + alpha) };
      return { c, f, m: [0, 0], k: [0, 0], env: 0 };
    });
    this.phase = 0;
    this.out = [];
    this.step = sampleRate / 16000;
    this.acc = 0; this.sum = 0; this.count = 0;
    this.hang = 0;
  }
  bq(c, s, x) { // transposed direct form II bandpass
    const y = c.b0 * x + s[0];
    s[0] = -c.a1 * y + s[1];
    s[1] = -c.b0 * x - c.a2 * y;
    return y;
  }
  process(inputs) {
    const input = inputs[0][0];
    if (!input) return true;
    for (const x of input) {
      this.phase = (this.phase + 105 / sampleRate) % 1;
      const saw = this.phase * 2 - 1, noise = Math.random() * 2 - 1;
      let y = 0;
      for (const b of this.bands) {
        const a = Math.abs(this.bq(b.c, b.m, x));
        b.env += (a - b.env) * (a > b.env ? 0.02 : 0.004);
        y += this.bq(b.c, b.k, b.f > 3000 ? noise : saw) * b.env;
      }
      y = Math.tanh(y * 28);
      this.sum += y; this.count++; this.acc++;
      if (this.acc >= this.step) {
        this.acc -= this.step;
        this.out.push(this.sum / this.count);
        this.sum = 0; this.count = 0;
        if (this.out.length === 640) this.flush();
      }
    }
    return true;
  }
  flush() {
    const pcm = new Int16Array(640);
    let e = 0;
    for (let i = 0; i < 640; i++) { e += this.out[i] * this.out[i]; pcm[i] = Math.max(-1, Math.min(1, this.out[i] * 0.8)) * 32767; }
    this.out = [];
    const level = Math.sqrt(e / 640);
    if (level > 0.025) this.hang = 10; // keep 400 ms tail
    if (this.hang-- > 0) this.port.postMessage(pcm.buffer, [pcm.buffer]);
  }
}
registerProcessor('mask', Mask);
