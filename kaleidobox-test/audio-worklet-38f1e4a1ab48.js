// Plays the ring that the engine's thread keeps full (tools/web/juce/juce_Web_audio.cpp).
registerProcessor('juce-player', class extends AudioWorkletProcessor {
  constructor({ processorOptions: o }) {
    super();
    this.n = new Uint32Array(o.memory, o.words, 5);          // written, played, underruns, running, late frames
    this.wake = new Int32Array(o.memory, o.words, 5);
    this.left = new Float32Array(o.memory, o.left, o.size);
    this.right = new Float32Array(o.memory, o.right, o.size);
    this.mask = o.size - 1;
    this.started = false;
  }
  process(_, [[l, r]]) {
    const n = this.n;
    if (!Atomics.load(n, 3)) { this.started = false; return true; }
    const played = Atomics.load(n, 1), ready = (Atomics.load(n, 0) - played) >>> 0, count = Math.min(l.length, ready);
    for (let i = 0; i < count; i++) { const p = (played + i) & this.mask; l[i] = this.left[p]; r[i] = this.right[p]; }
    if (count < l.length) { if (this.started) { Atomics.add(n, 2, 1); Atomics.add(n, 4, l.length - count); } }
    else this.started = true;
    Atomics.store(n, 1, (played + count) >>> 0);
    Atomics.notify(this.wake, 1);
    return true;
  }
});
