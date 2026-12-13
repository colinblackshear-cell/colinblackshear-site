/* The Kaleidobox teaser: a small, playable taste of Colin's groove station (the real thing lives at kaleidobox.app).
   Visitors get Play, a handful of Colin's scenes and two knobs (Color and Spin). The rest of the rack is on the panel
   but locked behind glass, with a way out to the full box.

   Everything that will change as the Kaleidobox is finished sits in KB_CONFIG and SCENES just below:
   the link, the tool names on the rail, and the scenes. Change those and the panel follows.
   window.Kaleidobox.drawMandala is shared with the studio room, which shows the same pattern on the box's window. */
(() => {
const KB_CONFIG = {
  url: 'https://kaleidobox.app',
  model: 'MODEL KB-1 · GROOVE STATION',
  // the full box's rail, in its order. 'play' marks the ones a scene can switch on here; the rest are locked.
  tools: [
    { id: 'drums',   name: 'Drums',   color: '#d9553b', play: true },
    { id: 'bass',    name: 'Bass',    color: '#e0913a', play: true },
    { id: 'synth',   name: 'Synth',   color: '#d8b23a', play: true },
    { id: 'vocoder', name: 'Vocoder', color: '#4fb39a', play: true },
    { id: 'sampler', name: 'Sampler', color: '#8a6fd1' },
    { id: 'loops',   name: 'Loops',   color: '#5d8fd6' },
    { id: 'linein',  name: 'Line in', color: '#a39a8a' },
    { id: 'drone',   name: 'Drone',   color: '#c0659b', play: true },
    { id: 'chords',  name: 'Chords',  color: '#6fae5b' },
    { id: 'keys',    name: 'Keys',    color: '#7d7466' },
    { id: 'effects', name: 'Effects', color: '#3f8fb0' },
  ],
};

/* Scenes are Colin's looks. Steps are 16 per bar. Drum lanes: x = hit, X = accent.
   bass: one entry per step, a note name or '.'; chords: one chord per bar (root note + shape).
   sections play in turn, 4 bars each, and say which parts are in. */
const SCENES = [
  { name: 'Ritual', bpm: 96, key: 'D', hue: 18, segs: 12,
    drums: { kick: 'X.....x...X..x..', hand: '..x.x..xx.x..x.x', shaker: 'x.xxx.xxx.xxx.xX', clap: '' },
    bass: 'D2 . . . . . D2 . . . A1 . C2 . . .', chords: null,
    sections: [['drone', 'drums'], ['drone', 'drums', 'bass'], ['drone', 'drums', 'bass'], ['drone', 'drums']] },
  { name: 'Drone', bpm: 72, key: 'C#', hue: 290, segs: 16,
    drums: { kick: 'x...............', hand: '........x.......', shaker: '....x.......x...', clap: '' },
    bass: null, chords: ['C#3 m7', 'C#3 m7', 'A2 maj7', 'B2 sus'],
    sections: [['drone'], ['drone', 'synth'], ['drone', 'synth', 'drums'], ['drone', 'synth']] },
  { name: 'Robot', bpm: 104, key: 'F', hue: 165, segs: 10,
    drums: { kick: 'X...x...X...x...', hand: '', shaker: '..x...x...x...xx', clap: '....X.......X...' },
    bass: 'F1 . F2 . . F1 . . G#1 . G#2 . C2 . D#2 .', chords: ['F3 m', 'C#3 maj', 'G#2 maj', 'D#3 maj'],
    sections: [['drums', 'bass'], ['drums', 'bass', 'vocoder'], ['drums', 'bass', 'vocoder', 'synth'], ['bass', 'vocoder']] },
  { name: 'Night walk', bpm: 88, key: 'A', hue: 220, segs: 8,
    drums: { kick: 'X......x..x.....', hand: '...x......x..x..', shaker: 'x.x.x.x.x.x.x.x.', clap: '....x.......x..x' },
    bass: 'A1 . . . . . . . E1 . . . G1 . . .', chords: ['A2 m9', 'F2 maj7', 'C3 maj7', 'G2 6'],
    sections: [['synth', 'bass'], ['synth', 'bass', 'drums'], ['synth', 'bass', 'drums', 'drone'], ['synth', 'drone']] },
  { name: 'Bloom', bpm: 118, key: 'E', hue: 330, segs: 14,
    drums: { kick: 'X...x...X...x...', hand: '.x..x.x..x..x.xx', shaker: 'xxxxxxxxxxxxxxxx', clap: '....x.......x...' },
    bass: 'E1 . E2 . E1 . B1 . E1 . E2 . G1 . A1 .', chords: ['E3 m', 'C3 maj7', 'D3 maj', 'B2 m7'],
    sections: [['drums', 'drone'], ['drums', 'bass', 'drone'], ['drums', 'bass', 'synth', 'vocoder'], ['drums', 'bass', 'synth']] },
];
const SECTION_NAMES = ['A · Intro', 'B · Build', 'C · Drop', 'D · Float'];

/* ---------- the mandala (shared with the room) ---------- */
function drawMandala(ctx, S, t, o = {}) {
  const segs = o.segs || 12, hue = o.hue ?? 290, spin = o.spin ?? .5, lv = o.level ?? .3;
  const bands = o.bands || [.4, .5, .35, .3, .45, .25, .3, .2];
  const m = S / 2;
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  const bg = ctx.createRadialGradient(m, m, 0, m, m, m);
  bg.addColorStop(0, `hsl(${hue + 40},45%,${10 + lv * 10}%)`); bg.addColorStop(.7, `hsl(${hue + 250},40%,6%)`); bg.addColorStop(1, '#07050c');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, S, S);
  ctx.translate(m, m);
  ctx.rotate(t * (.04 + spin * .5));
  ctx.globalCompositeOperation = 'lighter';
  const wedge = Math.PI * 2 / segs;
  for (let i = 0; i < segs; i++) {
    ctx.save();
    ctx.rotate(i * wedge);
    if (i % 2) { ctx.scale(1, -1); }
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, m, -wedge / 2 - .002, wedge / 2 + .002); ctx.closePath(); ctx.clip();
    for (let k = 0; k < 8; k++) {
      const b = bands[k] || 0, r = m * (.1 + k * .11) + Math.sin(t * .7 + k) * m * .02;
      const sz = m * (.025 + b * .09), off = Math.sin(t * (.3 + k * .07) + k * 1.7) * wedge * .4;
      const h = hue + k * 38 + Math.sin(t * .2) * 20;
      ctx.fillStyle = `hsla(${h},90%,${48 + b * 25}%,${.28 + b * .5})`;
      ctx.beginPath(); ctx.ellipse(Math.cos(off) * r, Math.sin(off) * r, sz * 1.8, sz * .7, off + t * .2 * (k % 2 ? 1 : -1), 0, Math.PI * 2); ctx.fill();
      if (k % 2 === 0) {
        ctx.strokeStyle = `hsla(${h + 160},95%,70%,${.18 + b * .4})`; ctx.lineWidth = 1 + b * 3;
        ctx.beginPath(); ctx.arc(0, 0, r + sz * 1.6, -wedge / 2, wedge / 2); ctx.stroke();
      }
      ctx.fillStyle = `hsla(${h + 90},100%,80%,${.35 + b * .5})`;
      ctx.beginPath(); ctx.arc(Math.cos(-off * 1.3) * (r + sz * 2.2), Math.sin(-off * 1.3) * (r + sz * 2.2), 1.2 + b * sz * .35, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = `hsla(${hue + 200},80%,75%,${.1 + lv * .3})`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(m * Math.cos(wedge / 2), m * Math.sin(wedge / 2)); ctx.stroke();
    ctx.restore();
  }
  const core = ctx.createRadialGradient(0, 0, 0, 0, 0, m * (.07 + lv * .07));
  core.addColorStop(0, `hsla(${hue + 30},100%,85%,${.3 + lv * .4})`); core.addColorStop(1, 'hsla(0,0%,0%,0)');
  ctx.fillStyle = core; ctx.beginPath(); ctx.arc(0, 0, m * .3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/* ---------- sound ---------- */
const NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const midi = n => { const m = /^([A-G]#?)(-?\d)$/.exec(n); return 12 * (+m[2] + 1) + NOTE[m[1]]; };
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
const SHAPES = { m: [0, 3, 7], maj: [0, 4, 7], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], m9: [0, 3, 7, 10, 14], sus: [0, 5, 7, 12], 6: [0, 4, 7, 9] };

let ac = null, master, tone, dry, delay, fb, delayMix, verb, verbMix, analyser, noiseBuf, freq;
function audio() {
  if (ac) return ac;
  ac = new (window.AudioContext || window.webkitAudioContext)();
  master = ac.createGain(); master.gain.value = .0;
  tone = ac.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 9000; tone.Q.value = .7;
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
  analyser = ac.createAnalyser(); analyser.fftSize = 512; analyser.smoothingTimeConstant = .8;
  freq = new Uint8Array(analyser.frequencyBinCount);
  dry = ac.createGain();
  delay = ac.createDelay(2); fb = ac.createGain(); fb.gain.value = .35; delayMix = ac.createGain(); delayMix.gain.value = .22;
  verb = ac.createConvolver(); verbMix = ac.createGain(); verbMix.gain.value = .3;
  const len = ac.sampleRate * 2.6, ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
  verb.buffer = ir;
  noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  dry.connect(tone); dry.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(delayMix); delayMix.connect(tone);
  dry.connect(verb); verb.connect(verbMix); verbMix.connect(tone);
  tone.connect(comp); comp.connect(master); master.connect(analyser); analyser.connect(ac.destination);
  return ac;
}
function env(g, t, a, peak, d, end = .0001) {
  g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(end, t + a + d);
}
function osc(type, f, t, dur, dest) { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(dest); o.start(t); o.stop(t + dur + .05); return o; }
function noise(t, dur, dest) { const s = ac.createBufferSource(); s.buffer = noiseBuf; s.connect(dest); s.start(t, Math.random() * .5); s.stop(t + dur + .02); return s; }
const VOICES = {
  kick(t, v) { const g = ac.createGain(); g.connect(dry); env(g, t, .003, .9 * v, .42); const o = osc('sine', 150, t, .5, g); o.frequency.exponentialRampToValueAtTime(42, t + .12); },
  hand(t, v, i) {  // a hand drum: pitched body plus a slap
    const g = ac.createGain(); g.connect(dry); env(g, t, .002, .45 * v, .28);
    const f = [196, 262, 220, 294][i % 4], o = osc('triangle', f * 1.5, t, .3, g); o.frequency.exponentialRampToValueAtTime(f, t + .04);
    const sg = ac.createGain(), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = 1.2;
    bp.connect(sg); sg.connect(dry); env(sg, t, .001, .25 * v, .05); noise(t, .07, bp);
  },
  shaker(t, v) { const g = ac.createGain(), hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7000; hp.connect(g); g.connect(dry); env(g, t, .008, .16 * v, .06); noise(t, .1, hp); },
  clap(t, v) { const g = ac.createGain(), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = .9; bp.connect(g); g.connect(dry);
    for (const d of [0, .012, .024]) env(g, t + d, .001, .5 * v, d === .024 ? .18 : .01); noise(t, .25, bp); },
  bass(t, f, dur) {
    const g = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 7; lp.connect(g); g.connect(dry);
    lp.frequency.setValueAtTime(1400, t); lp.frequency.exponentialRampToValueAtTime(180, t + dur * .9);
    env(g, t, .006, .42, dur); osc('sawtooth', f, t, dur, lp); osc('square', f / 2, t, dur, lp);
  },
  pad(t, freqs, dur) {
    const g = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; lp.Q.value = 1; lp.connect(g); g.connect(dry);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.09, t + dur * .3); g.gain.setValueAtTime(.09, t + dur * .75); g.gain.exponentialRampToValueAtTime(.0001, t + dur + .4);
    for (const f of freqs) for (const det of [-7, 6]) { const o = osc('sawtooth', f, t, dur + .5, lp); o.detune.value = det; }
  },
  vocoder(t, freqs, dur, i) {  // a robot voice: a buzzy chord through moving vowel formants
    const VOWELS = [[800, 1150, 2900], [400, 1600, 2700], [350, 2000, 2800], [450, 800, 2830], [325, 700, 2530]];
    const vw = VOWELS[i % VOWELS.length], g = ac.createGain(); g.connect(dry);
    env(g, t, .02, .5, dur * .9);
    const src = ac.createGain(); src.gain.value = .5;
    for (const f of freqs) osc('square', f * 2, t, dur, src);
    vw.forEach((fq, k) => { const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = fq; bp.Q.value = 9; const fg = ac.createGain(); fg.gain.value = [1, .6, .3][k]; src.connect(bp); bp.connect(fg); fg.connect(g); });
  },
  tanpura(t, f, dur) {  // a plucked drone string with a slow buzz
    const g = ac.createGain(), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 3; bp.connect(g); g.connect(dry);
    bp.frequency.setValueAtTime(f * 6, t); bp.frequency.exponentialRampToValueAtTime(f * 2, t + dur);
    env(g, t, .01, .22, dur); osc('sawtooth', f, t, dur, bp); const o2 = osc('sawtooth', f, t, dur, bp); o2.detune.value = 4;
  },
};

let scene = SCENES[0], playing = false, step = 0, nextAt = 0, timer = null, knobs = { color: .55, spin: .4 };
const on = id => playing && scene.sections[Math.floor(step / 64) % scene.sections.length].includes(id);
function lane(s, i) { const c = (s || '')[i % 16]; return c === 'X' ? 1 : c === 'x' ? .7 : 0; }
function schedule(st, t) {
  const i = st % 16, sp = 60 / scene.bpm / 4, bar = Math.floor(st / 16);
  if (on('drums')) {
    const d = scene.drums;
    if (lane(d.kick, i)) VOICES.kick(t, lane(d.kick, i));
    if (lane(d.hand, i)) VOICES.hand(t, lane(d.hand, i), i);
    if (lane(d.shaker, i)) VOICES.shaker(t, lane(d.shaker, i) * (i % 4 === 0 ? 1 : .6));
    if (lane(d.clap, i)) VOICES.clap(t, lane(d.clap, i));
  }
  if (scene.bass && on('bass')) {
    const notes = scene.bass.split(' '), n = notes[i];
    if (n && n !== '.') { let len = 1; while (notes[(i + len) % 16] === '.' && len < 4) len++; VOICES.bass(t, hz(midi(n)), sp * len * .9); }
  }
  if (i === 0) {
    const ch = scene.chords && scene.chords[bar % scene.chords.length];
    if (ch) {
      const [root, shape] = ch.split(' '), r = midi(root), fs = SHAPES[shape].map(s => hz(r + s));
      if (on('synth')) VOICES.pad(t, fs, sp * 16);
      if (on('vocoder')) for (let k = 0; k < 4; k++) VOICES.vocoder(t + k * sp * 4, fs.slice(0, 3), sp * 3.2, bar * 4 + k);
    }
  }
  if (on('drone') && i % 4 === 0) {  // Pa, Sa', Sa', Sa, one string a beat, round and round
    const sa = midi(scene.key + '2'), strings = [sa + 7, sa + 12, sa + 12, sa];
    VOICES.tanpura(t, hz(strings[(st / 4) % 4]), sp * 14);
  }
}
function tick() {
  while (nextAt < ac.currentTime + .12) {
    schedule(step, nextAt);
    const st = step, at = nextAt;
    setTimeout(() => ui && ui.onStep(st), Math.max(0, (at - ac.currentTime) * 1000));
    nextAt += 60 / scene.bpm / 4; step++;
  }
}
function play() {
  audio(); if (ac.state === 'suspended') ac.resume();
  if (playing) return;
  playing = true; step = 0; nextAt = ac.currentTime + .08;
  master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(.85, ac.currentTime, .05);
  timer = setInterval(tick, 25); tick();
  ui && ui.refresh();
}
function stop() {
  if (!playing) return;
  playing = false; clearInterval(timer);
  master.gain.setTargetAtTime(0, ac.currentTime, .25);
  ui && ui.refresh();
}
function setScene(i) {
  scene = SCENES[i]; delay && (delay.delayTime.value = 60 / scene.bpm * .75);
  if (playing) { step = 0; nextAt = ac.currentTime + .06; }
  ui && ui.refresh();
}
function setKnob(k, v) {
  knobs[k] = Math.min(1, Math.max(0, v));
  if (ac) {
    if (k === 'color') tone.frequency.setTargetAtTime(400 * Math.pow(40, knobs.color), ac.currentTime, .05);
    if (k === 'spin') { fb.gain.setTargetAtTime(.15 + knobs.spin * .5, ac.currentTime, .05); delayMix.gain.setTargetAtTime(.08 + knobs.spin * .3, ac.currentTime, .05); }
  }
  ui && ui.refreshKnobs();
}
function bands() {
  if (!analyser || !playing) return null;
  analyser.getByteFrequencyData(freq);
  const out = [], edges = [1, 3, 6, 10, 16, 26, 42, 70, 120];
  for (let k = 0; k < 8; k++) { let s = 0; for (let j = edges[k]; j < edges[k + 1]; j++) s += freq[j]; out.push(s / (edges[k + 1] - edges[k]) / 255); }
  return out;
}

/* ---------- the panel ---------- */
const css = `
.kb-veil[hidden]{display:none!important}
.kb-veil{position:fixed;inset:0;z-index:40;background:rgba(6,4,10,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:grid;place-items:center;padding:max(10px,env(safe-area-inset-top)) 10px 10px;opacity:0;transition:opacity .5s}
.kb-veil.open{opacity:1}
.kb{--cream:#efe6d2;--ink:#2b241c;--amber:#ffb547;position:relative;width:min(1040px,100%);max-height:calc(100dvh - 20px);overflow:auto;border-radius:16px;padding:12px;
  background:linear-gradient(90deg,#4a2a16,#6b3f22 2%,#5a341c 50%,#6b3f22 98%,#4a2a16);box-shadow:0 30px 80px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,220,170,.25);
  font-family:"IBM Plex Mono",ui-monospace,monospace;color:var(--ink);transform:translateY(16px) scale(.98);transition:transform .5s cubic-bezier(.2,.8,.2,1)}
.kb-veil.open .kb{transform:none}
.kb-face{background:var(--cream);border-radius:9px;padding:14px;display:grid;gap:12px;grid-template-columns:minmax(150px,200px) 1fr minmax(150px,190px);grid-template-areas:"head head head" "rail win side" "scenes scenes scenes" "foot foot foot";box-shadow:inset 0 0 0 1px rgba(0,0,0,.12),inset 0 2px 0 #fff8e8}
.kb-head{grid-area:head;display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px}
.kb-logo{font-family:"Instrument Serif",Georgia,serif;font-style:italic;font-weight:700;font-size:1.9rem;line-height:1;letter-spacing:-.01em}
.kb-model{font-size:.55rem;letter-spacing:.18em;opacity:.65;display:block;font-style:normal;font-family:"IBM Plex Mono",monospace;margin-top:3px}
.kb-btn{appearance:none;border:0;border-radius:6px;background:linear-gradient(#fbf5e7,#ded3bd);box-shadow:0 2px 0 #b7aa90,0 3px 6px rgba(0,0,0,.18),inset 0 1px 0 #fff;padding:8px 12px;font-size:.66rem;letter-spacing:.14em;text-transform:uppercase;font-weight:500;cursor:pointer;color:var(--ink)}
.kb-btn:active{transform:translateY(2px);box-shadow:0 0 0 #b7aa90,inset 0 1px 3px rgba(0,0,0,.25)}
.kb-btn[aria-pressed="true"]{background:linear-gradient(#ffd27f,#f0a93c);box-shadow:0 2px 0 #b97a20,0 0 14px rgba(255,170,60,.5),inset 0 1px 0 #fff3d0}
.kb-lcd{background:#17130e;color:var(--amber);border-radius:5px;padding:6px 10px;font-family:"VT323","IBM Plex Mono",monospace;font-size:1.25rem;line-height:1;box-shadow:inset 0 2px 6px rgba(0,0,0,.7);text-shadow:0 0 8px rgba(255,181,71,.55);min-width:4.5ch;text-align:center}
.kb-lcd small{display:block;font-family:"IBM Plex Mono",monospace;font-size:.5rem;letter-spacing:.16em;opacity:.6;margin-top:3px}
.kb-close{margin-left:auto}
.kb-rail{grid-area:rail;display:flex;flex-direction:column;gap:5px}
.kb-tool{display:flex;align-items:center;gap:8px;border-radius:5px;background:#1d1914;color:#e9dfca;padding:5px 8px 5px 0;font-size:.62rem;letter-spacing:.12em;text-transform:uppercase;border:0;width:100%;text-align:left;cursor:pointer;position:relative;overflow:hidden}
.kb-tool i{width:4px;align-self:stretch;border-radius:2px;flex:none}
.kb-tool b{font-weight:500;flex:1}
.kb-tool em{font-style:normal;font-size:.5rem;opacity:.55;letter-spacing:.14em}
.kb-tool .led{width:7px;height:7px;border-radius:50%;background:#3a332a;flex:none}
.kb-tool.live .led{background:#7dff8a;box-shadow:0 0 8px #7dff8a}
.kb-tool.hit .led{background:#fff;box-shadow:0 0 12px #fff}
.kb-tool.locked{opacity:.55}
.kb-tool.locked::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,0) 30%,rgba(255,255,255,.12) 45%,rgba(255,255,255,0) 60%)}
.kb-win{grid-area:win;position:relative;border-radius:12px;background:#07050c;box-shadow:inset 0 0 0 3px #1d1914,inset 0 4px 18px rgba(0,0,0,.9);overflow:hidden;aspect-ratio:1/1;max-height:min(58vh,460px);justify-self:center;width:100%;max-width:min(58vh,460px)}
.kb-win canvas{position:absolute;inset:0;width:100%;height:100%;border-radius:50%;clip-path:circle(48%)}
.kb-win .ring{position:absolute;inset:2%;border-radius:50%;box-shadow:0 0 0 6px #1d1914,0 0 0 8px #c49a52,inset 0 0 30px rgba(0,0,0,.6);pointer-events:none}
.kb-hint{position:absolute;left:0;right:0;bottom:8px;text-align:center;color:#efe6d2;font-size:.58rem;letter-spacing:.2em;text-transform:uppercase;opacity:.75;pointer-events:none;transition:opacity .6s}
.kb-side{grid-area:side;display:flex;flex-direction:column;gap:12px;align-items:stretch}
.kb-knobs{display:flex;justify-content:space-around;gap:10px;background:#1d1914;border-radius:8px;padding:12px 6px;color:#e9dfca}
.kb-knob{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:.55rem;letter-spacing:.18em;text-transform:uppercase;background:none;border:0;color:inherit;cursor:grab;touch-action:none;padding:0}
.kb-knob .cap{width:54px;height:54px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f4ecda,#bcae92 60%,#8a7d64);box-shadow:0 4px 8px rgba(0,0,0,.6),inset 0 -2px 3px rgba(0,0,0,.3);position:relative}
.kb-knob .cap::after{content:"";position:absolute;left:50%;top:5px;width:3px;height:16px;margin-left:-1.5px;border-radius:2px;background:#2b241c}
.kb-knob output{font-family:"VT323",monospace;font-size:.95rem;color:var(--amber)}
.kb-glass{position:relative;border-radius:8px;background:#1d1914;padding:10px;color:#e9dfca;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;overflow:hidden}
.kb-glass span{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:.46rem;letter-spacing:.14em;text-transform:uppercase;opacity:.45}
.kb-glass span::before{content:"";width:24px;height:24px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#776c5a,#3b342a)}
.kb-glass::after{content:"Locked · full box";position:absolute;inset:0;display:grid;place-items:center;font-size:.56rem;letter-spacing:.2em;text-transform:uppercase;color:#f3e9d4;
  background:linear-gradient(120deg,rgba(255,255,255,.04) 0 30%,rgba(255,255,255,.16) 42%,rgba(255,255,255,.03) 55%),rgba(40,34,26,.35);backdrop-filter:blur(1.5px);-webkit-backdrop-filter:blur(1.5px)}
.kb-scenes{grid-area:scenes;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.kb-scenes .lbl{font-size:.55rem;letter-spacing:.2em;text-transform:uppercase;opacity:.6;margin-right:4px}
.kb-scene{border-top:4px solid var(--c)!important}
.kb-foot{grid-area:foot;display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;justify-content:space-between;border-top:1px solid rgba(0,0,0,.12);padding-top:10px;font-size:.66rem;line-height:1.6}
.kb-foot p{margin:0;max-width:62ch;opacity:.8}
.kb-cta{display:inline-block;text-decoration:none;background:linear-gradient(#ffd27f,#f0a93c);color:#2b1b08;border-radius:7px;padding:10px 16px;font-size:.66rem;letter-spacing:.16em;text-transform:uppercase;font-weight:500;box-shadow:0 2px 0 #b97a20,0 6px 18px rgba(240,169,60,.35);white-space:nowrap}
.kb-toast{position:absolute;left:50%;top:14px;transform:translate(-50%,-10px);background:#17130e;color:var(--amber);padding:8px 14px;border-radius:6px;font-size:.62rem;letter-spacing:.1em;opacity:0;pointer-events:none;transition:opacity .3s,transform .3s;z-index:2;white-space:nowrap;max-width:90%;overflow:hidden;text-overflow:ellipsis}
.kb-toast.show{opacity:1;transform:translate(-50%,0)}
@media (max-width:760px){
  .kb-face{grid-template-columns:1fr 1fr;grid-template-areas:"head head" "win win" "scenes scenes" "side side" "rail rail" "foot foot";padding:10px}
  .kb-rail{display:grid;grid-template-columns:1fr 1fr;gap:4px}
  .kb-side{flex-direction:row}.kb-side>*{flex:1}
  .kb-logo{font-size:1.5rem}
  .kb-win{max-width:min(86vw,46vh)}
}
@media (prefers-reduced-motion: reduce){.kb-veil,.kb{transition:none}}
`;

let ui = null;
function build() {
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const veil = document.createElement('div'); veil.className = 'kb-veil'; veil.hidden = true;
  veil.setAttribute('role', 'dialog'); veil.setAttribute('aria-modal', 'true'); veil.setAttribute('aria-label', 'Kaleidobox, a playable taste');
  veil.innerHTML = `
  <div class="kb">
    <div class="kb-toast" aria-live="polite"></div>
    <div class="kb-face">
      <div class="kb-head">
        <div class="kb-logo">Kaleidobox<span class="kb-model">${KB_CONFIG.model}</span></div>
        <button class="kb-btn" data-act="play" aria-pressed="false">▶ Play</button>
        <button class="kb-btn" data-act="stop">■ Stop</button>
        <div class="kb-lcd" data-lcd="bpm">96.0<small>BPM</small></div>
        <div class="kb-lcd" data-lcd="sec" style="min-width:10ch">A · Intro<small>SECTION</small></div>
        <button class="kb-btn kb-close" data-act="close" aria-label="Close the Kaleidobox">✕ Back to the studio</button>
      </div>
      <div class="kb-rail" aria-label="The rack">${KB_CONFIG.tools.map(t => `<button class="kb-tool${t.play ? '' : ' locked'}" data-tool="${t.id}"><i style="background:${t.color}"></i><b>${t.name}</b><em>${t.play ? 'scene' : 'locked'}</em><span class="led"></span></button>`).join('')}</div>
      <div class="kb-win"><canvas width="720" height="720"></canvas><div class="ring"></div><div class="kb-hint">Press play</div></div>
      <div class="kb-side">
        <div class="kb-knobs">
          <button class="kb-knob" data-knob="color" aria-label="Color"><span class="cap"></span>Color<output></output></button>
          <button class="kb-knob" data-knob="spin" aria-label="Spin"><span class="cap"></span>Spin<output></output></button>
        </div>
        <div class="kb-glass" aria-hidden="true"><span>Bands</span><span>Attack</span><span>Gate</span><span>Swing</span><span>Filter</span><span>Space</span></div>
      </div>
      <div class="kb-scenes"><span class="lbl">Colin's scenes</span>${SCENES.map((s, i) => `<button class="kb-btn kb-scene" data-scene="${i}" style="--c:hsl(${s.hue},70%,50%)">${s.name}</button>`).join('')}</div>
      <div class="kb-foot">
        <p>This is a taste. The full Kaleidobox is eleven tools on one rail: drums, bass, synths, a vocoder, a sampler, a looper and a drone, for your DAW, the stage and your phone.</p>
        <a class="kb-cta" href="${KB_CONFIG.url}" target="_blank" rel="noopener">Get the full box ↗</a>
      </div>
    </div>
  </div>`;
  document.body.appendChild(veil);
  const $ = s => veil.querySelector(s), $$ = s => [...veil.querySelectorAll(s)];
  const cv = $('canvas'), cx = cv.getContext('2d'), toast = $('.kb-toast'), hint = $('.kb-hint');
  let toastT = 0, raf = 0, lastHit = {};
  const say = msg => { toast.textContent = msg; toast.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('show'), 2600); };
  veil.addEventListener('click', e => {
    if (e.target === veil) return close();
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.act === 'play') play();
    else if (b.dataset.act === 'stop') stop();
    else if (b.dataset.act === 'close') close();
    else if (b.dataset.scene) { setScene(+b.dataset.scene); play(); }
    else if (b.dataset.tool) {
      const t = KB_CONFIG.tools.find(x => x.id === b.dataset.tool);
      say(t.play ? `${t.name} comes and goes with the scene. In the full box you play it yourself.` : `${t.name} is in the full box →`);
    }
  });
  // knobs: drag up or down, scroll, or arrow keys
  $$('.kb-knob').forEach(k => {
    const id = k.dataset.knob; let y0 = 0, v0 = 0;
    k.addEventListener('pointerdown', e => { k.setPointerCapture(e.pointerId); y0 = e.clientY; v0 = knobs[id]; k.style.cursor = 'grabbing'; });
    k.addEventListener('pointermove', e => { if (k.hasPointerCapture(e.pointerId)) setKnob(id, v0 + (y0 - e.clientY) / 160); });
    k.addEventListener('pointerup', () => { k.style.cursor = ''; });
    k.addEventListener('wheel', e => { e.preventDefault(); setKnob(id, knobs[id] - e.deltaY / 800); }, { passive: false });
    k.addEventListener('keydown', e => { const d = { ArrowUp: .05, ArrowRight: .05, ArrowDown: -.05, ArrowLeft: -.05 }[e.key]; if (d) { e.preventDefault(); setKnob(id, knobs[id] + d); } });
  });
  addEventListener('keydown', e => { if (!veil.hidden && e.key === 'Escape') close(); });
  let onClose = null;
  function frame(now) {
    const b = bands(), lv = b ? b.reduce((a, x) => a + x, 0) / b.length : .12 + Math.sin(now / 900) * .05;
    drawMandala(cx, cv.width, now / 1000, { segs: scene.segs, hue: scene.hue + (knobs.color - .5) * 160, spin: knobs.spin, level: lv,
      bands: b || [.3, .35, .25, .2, .3, .2, .15, .1].map((x, i) => x + Math.sin(now / 700 + i) * .08) });
    raf = requestAnimationFrame(frame);
  }
  function open(cb) {
    onClose = cb || null; veil.hidden = false; requestAnimationFrame(() => veil.classList.add('open'));
    cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    setTimeout(() => $('[data-act="play"]').focus(), 60);
    refresh(); refreshKnobs();
  }
  function close() {
    stop(); veil.classList.remove('open'); cancelAnimationFrame(raf);
    setTimeout(() => { veil.hidden = true; }, 400);
    if (onClose) onClose();
  }
  function refresh() {
    $('[data-act="play"]').setAttribute('aria-pressed', playing);
    $$('.kb-scene').forEach(b => b.setAttribute('aria-pressed', SCENES[+b.dataset.scene] === scene));
    $('[data-lcd="bpm"]').firstChild.textContent = scene.bpm.toFixed(1);
    hint.style.opacity = playing ? 0 : .75;
    onStep(step);
  }
  function refreshKnobs() {
    $$('.kb-knob').forEach(k => { const v = knobs[k.dataset.knob]; k.querySelector('.cap').style.transform = `rotate(${-135 + v * 270}deg)`; k.querySelector('output').textContent = Math.round(v * 100); k.setAttribute('aria-valuenow', Math.round(v * 100)); k.setAttribute('role', 'slider'); k.setAttribute('aria-valuemin', 0); k.setAttribute('aria-valuemax', 100); });
  }
  function onStep(stp) {
    const sec = Math.floor(stp / 64) % scene.sections.length, i = stp % 16;
    $('[data-lcd="sec"]').firstChild.textContent = playing ? SECTION_NAMES[sec] : 'Stand by';
    $$('.kb-tool').forEach(b => {
      const id = b.dataset.tool, live = on(id);
      b.classList.toggle('live', live);
      let hit = false;
      if (live && id === 'drums') hit = !!(lane(scene.drums.kick, i) || lane(scene.drums.clap, i));
      if (live && id === 'bass' && scene.bass) { const n = scene.bass.split(' ')[i]; hit = !!n && n !== '.'; }
      if (live && (id === 'synth' || id === 'drone')) hit = i % 4 === 0;
      if (live && id === 'vocoder') hit = i % 4 === 0;
      b.classList.toggle('hit', hit);
    });
  }
  return { open, close, refresh, refreshKnobs, onStep };
}

window.Kaleidobox = {
  drawMandala, SCENES, config: KB_CONFIG,
  open(cb) { if (!ui) ui = build(); ui.open(cb); },
};
})();
