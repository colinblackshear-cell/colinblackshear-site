/* The Kaleidobox on Colin's site: a playable piece of his groove station (the real thing lives at kaleidobox.app).

   Two ways in, switched at the top of the panel:
   - START SIMPLE (the default) is the web version of the app's own START SIMPLE path: pick a beat, then add a bass,
     a synth and chords in key, sing or play over it into the looper, and end on "Your idea" with tiles to bring
     parts in and out. The beats and lines are the app's own (crate repo: core/ReadyBeats.cpp, core/ReadyLines.cpp,
     the phone's lists), played here by small Web Audio stand-ins for the real instruments.
   - COLIN'S SCENES are his five looks, as before: press play and they build on their own.

   Everything that will change as the Kaleidobox is finished sits near the top: KB_CONFIG (the link and the rail),
   SCENES, BEATS, LINES and CHORD_LINES. Change those and the panel follows.
   window.Kaleidobox.drawMandala is shared with the studio room, which shows the same pattern on the box's window. */
(() => {
const KB_CONFIG = {
  url: 'https://kaleidobox.app',
  model: 'MODEL KB-1 · GROOVE STATION',
  // the full box's rail, in its order. 'simple' marks the tools START SIMPLE plays here, 'scene' the ones a scene uses.
  tools: [
    { id: 'drums',   name: 'Drums',   color: '#d9553b', simple: 'beat', scene: true },
    { id: 'bass',    name: 'Bass',    color: '#e0913a', simple: 'bass', scene: true },
    { id: 'synth',   name: 'Synth',   color: '#d8b23a', simple: 'synth', scene: true },
    { id: 'vocoder', name: 'Vocoder', color: '#4fb39a', scene: true },
    { id: 'sampler', name: 'Sampler', color: '#8a6fd1' },
    { id: 'loops',   name: 'Loops',   color: '#5d8fd6', simple: 'voice' },
    { id: 'linein',  name: 'Line in', color: '#a39a8a' },
    { id: 'drone',   name: 'Drone',   color: '#c0659b', scene: true },
    { id: 'chords',  name: 'Chords',  color: '#6fae5b', simple: 'chords' },
    { id: 'keys',    name: 'Keys',    color: '#7d7466' },
    { id: 'effects', name: 'Effects', color: '#3f8fb0' },
  ],
};
const PART = {  // START SIMPLE's parts: their tile name and the rail colour they wear
  beat:   { name: 'Beat',     color: '#d9553b' },
  bass:   { name: 'Bass',     color: '#e0913a' },
  synth:  { name: 'Synth',    color: '#d8b23a' },
  chords: { name: 'Chords',   color: '#6fae5b' },
  voice:  { name: 'My voice', color: '#5d8fd6' },
};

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

/* ---------- START SIMPLE's ready-made beats and lines (the app's own, from the crate repo) ---------- */
/* A beat is one string per drum row, 16 steps (a bar) or 32 (two): '.' nothing, 'o' soft, 'x' hit, 'X' loud.
   Rows: kick, snare, clap, rim, low tom, mid tom, high tom, clave, cowbell, closed hat, open hat, cymbal.
   kit picks how the stand-in drums sound (dusty, boombap, trap, house, techno, afro). */
const FEELS = [
  { id: 'chill',  name: 'Chill',  line: 'Slow, soft and dusty',   bpm: 82,  hue: 28,  segs: 10 },
  { id: 'bounce', name: 'Bounce', line: 'Head-nod hip hop',       bpm: 90,  hue: 300, segs: 12 },
  { id: 'dance',  name: 'Dance',  line: 'Four on the floor',      bpm: 122, hue: 190, segs: 16 },
  { id: 'tribal', name: 'Tribal', line: 'Hands, toms and bells',  bpm: 108, hue: 12,  segs: 14 },
];
const BEATS = [
  { feel: 0, name: 'Dusty', line: 'Lazy kick, a rim click on 2 and 4, swung hats.', kit: 'dusty', swing: .38,
    rows: ['X.....x...x.....', '', '', '....x.......x...', '', '', '', '', '', 'x.o.x.o.x.o.x.o.', '..............x.', ''] },
  { feel: 0, name: 'Sunday', line: 'Slow half-time: the snare waits for 3, brushes underneath.', kit: 'dusty', swing: .42,
    rows: ['X.....x....x....', '........X.....o.', '', '', '', '', '', 'o.o.o.o.o.o.o.o.', '', 'x.x.x.x.x.x.x.x.', '..............x.', ''] },
  { feel: 0, name: 'Night bus', line: 'Soft drums for a late ride: kick, snare on 2 and 4, hiss of hats.', kit: 'dusty', swing: .30,
    rows: ['X..x.....x.x....', '....x.......x...', '', '', '', '', '', '..o.......o.....', '', 'x.x.x.xox.x.x.xo', '', ''] },
  { feel: 1, name: 'Boom bap', line: 'Dusty hip hop: kick on 1 and 3, snare on 2 and 4, swung eighths.', kit: 'boombap', swing: .30,
    rows: ['X..x....x.x.....', '....X.......X...', '', '', '', '', '', '', '', 'x.x.x.x.x.x.x.x.', '..............x.', ''] },
  { feel: 1, name: 'Stoop', line: 'A rolling kick with a clap on the backbeat. Nod your head.', kit: 'boombap', swing: .18,
    rows: ['X.X.....X.....X.', '....X.......X...', '....x.......x...', '', '', '', '', '', '', 'xoxoxoxoxoxoxoxo', '', ''] },
  { feel: 1, name: 'Trunk', line: 'Trap: a deep kick, the snare on 3, rolling hats.', kit: 'trap', swing: 0,
    rows: ['X.....X...X.....', '........X.......', '........x.......', '', '', '', '', '', '', 'x.xxx.x.x.xxx.xx', '..............x.', ''] },
  { feel: 2, name: 'Four floor', line: 'House: a kick on every beat, claps on 2 and 4, open hats between.', kit: 'house', swing: 0,
    rows: ['X...X...X...X...', '', '....x.......x...', '', '', '', '', '', '', '.o...o...o...o..', '..x...x...x...x.', ''] },
  { feel: 2, name: 'Warehouse', line: 'Techno: hard kick, off-beat hats, a clap and rim ticking over.', kit: 'techno', swing: 0,
    rows: ['X...X...X...X...', '', '....x.......x...', '.x..x.x..x..x.x.', '', '..............x.', '', 'o.o.o.o.o.o.o.o.', '', 'x.xxx.xxx.xxx.xx', '..x...x...x...x.', ''] },
  { feel: 2, name: 'Disco', line: 'Two bars: open hats on every off-beat, a shaker on top, a clap fill at the end.', kit: 'house', swing: 0,
    rows: ['X...X...X...X...X...X...X...X.x.', '', '....x.......x.......x.......xxxx', '', '', '', '', 'xoxoxoxoxoxoxoxoxoxoxoxoxoxoxoxo', 'o...o...o...o...o...o...o...o...', '', '..x...x...x...x...x...x...x...x.', 'X...............................'] },
  { feel: 3, name: 'River', line: 'Deep djembe, a conga answering, shaker flowing.', kit: 'afro', swing: .15,
    rows: ['X.....x...x.....', '', '', '', '.....x.......x..', '..x.....x.x.....', '...........x...x', '', '', 'x.xxx.xxx.xxx.xx', '', ''] },
  { feel: 3, name: 'Drum circle', line: 'A 3-3-2 bell, toms talking to each other, a steady shaker.', kit: 'afro', swing: .10,
    rows: ['X.......X.......', '', '', '', 'X..x..x...x.x...', '..x..x..x..x..x.', '.x...x...x...x.x', '', 'x..x..x.x..x..x.', 'oxoxoxoxoxoxoxox', '', ''] },
  { feel: 3, name: 'Fire dance', line: 'Two bars, a pushing kick, ankle bells, and a tom fill into the gong.', kit: 'afro', swing: .12,
    rows: ['X..x..x.x..x..x.X..x..x.x.x.x...', '', '', '', '.....x.......x.......x......xx.x', '..x.....x.x.....x.x...x.x.x.x.x.', '...........x...x...........xxxxx', '', '', 'x.xoxxxoxxxoxxxox.xoxxxoxxxoxxxo', '..x...x...x...x...x...x...x...x.', 'X...............................'] },
];
/* A line is one bar of hits over that bar's chord: [step, length in steps, scale steps above the chord's root, velocity].
   The chords go round i-VI-III-VII in a minor key, I-V-vi-IV in a major one, one a bar, so every note stays in key. */
const LINES = {
  bass: [
    { name: 'Roll', line: 'Walking eighths', sound: 'finger',
      bar: [[0, 1.8, 0, 100], [2, 1.8, 4, 70], [4, 1.8, 0, 85], [6, 1.8, 4, 70], [8, 1.8, 0, 90], [10, 1.8, 4, 70], [12, 1.8, 2, 80], [14, 1.8, 4, 70]] },
    { name: 'Deep', line: 'Long low notes', sound: 'sub', bar: [[0, 12, 0, 100], [12, 3.5, 4, 70]] },
    { name: 'Bounce', line: 'Syncopated octaves', sound: 'rubber',
      bar: [[0, 2, 0, 100], [3, 1, 7, 80], [6, 2, 0, 90], [10, 1, 7, 80], [12, 2, 4, 85], [14, 1.5, 0, 75]] },
    { name: 'Pulse', line: 'Steady sixteenths on the root', sound: 'pulse',
      bar: [100, 50, 70, 50, 85, 50, 70, 50, 90, 50, 70, 50, 85, 50, 70, 60].map((v, s) => [s, .8, 0, v]) },
  ],
  synth: [
    { name: 'Glow', line: 'Soft held chords', sound: 'pad', base: 48, bar: [[0, 15, 0, 62], [0, 15, 2, 58], [0, 15, 4, 58]] },
    { name: 'Sparkle', line: 'A bright arpeggio', sound: 'musicbox',
      bar: [0, 2, 4, 7, 4, 2, 4, 7].map((o, i) => [i * 2, 1.6, o, i % 2 ? 60 : 85]) },
    { name: 'Drift', line: 'Slow pad swells', sound: 'strings', base: 48, bar: [[0, 15.5, 0, 45], [0, 15.5, 4, 45], [4, 11.5, 9, 38]] },
    { name: 'Pop', line: 'Short stabs on the offbeat', sound: 'stab',
      bar: [80, 100, 80, 100].flatMap((v, i) => [0, 2, 4].map(o => [i * 4 + 2, 1.2, o, v])) },
  ],
};
/* Chord lines are the Mac's Chords tool: how a bar's chord plays (held, strummed, arpeggiated or stabbed) and its notes. */
const CHORD_LINES = [
  { name: 'Pads',  line: 'Held chords, one a bar',       sound: 'pad',      play: 'hold',  voicing: [0, 2, 4] },
  { name: 'Strum', line: 'A soft strum each bar',        sound: 'epiano',   play: 'strum', voicing: [0, 2, 4] },
  { name: 'Arp',   line: 'A rolling arpeggio',           sound: 'musicbox', play: 'arp',   voicing: [0, 4, 9] },
  { name: 'Stabs', line: 'Short stabs on the offbeats',  sound: 'stab',     play: 'stabs', voicing: [0, 2, 4] },
];
const KEY_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
// the keys to try in turn: the first, its relative, a fifth up, a fourth up (the app's TRY ANOTHER KEY)
const KEYS = [{ root: 9, minor: true }, { root: 0, minor: false }, { root: 4, minor: true }, { root: 2, minor: true }];
const keyName = k => `${KEY_NAMES[k.root]} ${k.minor ? 'minor' : 'major'}`;
const progression = minor => minor ? [0, 5, 2, 6] : [0, 4, 5, 3];
function degreeSemis(deg, minor) {
  const sc = minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11], oct = Math.floor(deg / 7);
  return sc[deg - oct * 7] + 12 * oct;
}
const LOOP_STEPS = 64;  // START SIMPLE loops four bars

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

let ac = null, master, tone, dry, delay, fb, delayMix, verb, verbMix, analyser, noiseBuf, freq, drumTone;
const bus = {};  // a gain per part, so a tile can take its part out at once: beat, bass, synth, chords, voice, scene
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
  drumTone = ac.createBiquadFilter(); drumTone.type = 'lowpass'; drumTone.frequency.value = 16000; drumTone.connect(dry);
  for (const id of ['beat', 'bass', 'synth', 'chords', 'voice', 'scene']) { bus[id] = ac.createGain(); bus[id].connect(id === 'beat' ? drumTone : dry); }
  bus.voice.gain.value = 1.4;
  applyKnobs();
  return ac;
}
function env(g, t, a, peak, d, end = .0001) {
  g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(end, t + a + d);
}
function osc(type, f, t, dur, dest) { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(dest); o.start(t); o.stop(t + dur + .05); return o; }
function noise(t, dur, dest) { const s = ac.createBufferSource(); s.buffer = noiseBuf; s.connect(dest); s.start(t, Math.random() * .5); s.stop(t + dur + .02); return s; }
function filt(type, f, q, dest) { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(dest); return b; }
function gainTo(dest, v = 1) { const g = ac.createGain(); g.gain.value = v; g.connect(dest); return g; }
// a held note's level: attack, decay to sustain, hold for the note, release. Returns the gain and when it ends.
function amp(dest, t, dur, { a = .005, d = .2, s = .6, peak = .5, r = .08 } = {}) {
  const g = ac.createGain(), p = g.gain, hold = Math.max(t + a + d, t + dur);
  g.connect(dest);
  p.setValueAtTime(0, t); p.linearRampToValueAtTime(peak, t + a); p.linearRampToValueAtTime(peak * s, t + a + d);
  p.setValueAtTime(peak * s, hold); p.linearRampToValueAtTime(0, hold + r);
  return { g, len: hold + r - t };
}

/* the scenes' own voices */
const VOICES = {
  kick(o, t, v) { const g = gainTo(o, 0); env(g, t, .003, .9 * v, .42); const k = osc('sine', 150, t, .5, g); k.frequency.exponentialRampToValueAtTime(42, t + .12); },
  hand(o, t, v, i, f0) {  // a hand drum: pitched body plus a slap
    const g = gainTo(o, 0); env(g, t, .002, .45 * v, .28);
    const f = f0 || [196, 262, 220, 294][i % 4], b = osc('triangle', f * 1.5, t, .3, g); b.frequency.exponentialRampToValueAtTime(f, t + .04);
    const sg = gainTo(o, 0), bp = filt('bandpass', 2400, 1.2, sg); env(sg, t, .001, .25 * v, .05); noise(t, .07, bp);
  },
  shaker(o, t, v) { const g = gainTo(o, 0), hp = filt('highpass', 7000, .7, g); env(g, t, .008, .16 * v, .06); noise(t, .1, hp); },
  clap(o, t, v) { const g = gainTo(o, 0), bp = filt('bandpass', 1500, .9, g);
    for (const d of [0, .012, .024]) env(g, t + d, .001, .5 * v, d === .024 ? .18 : .01); noise(t, .25, bp); },
  bass(o, t, f, dur) {
    const g = gainTo(o, 0), lp = filt('lowpass', 1400, 7, g);
    lp.frequency.setValueAtTime(1400, t); lp.frequency.exponentialRampToValueAtTime(180, t + dur * .9);
    env(g, t, .006, .42, dur); osc('sawtooth', f, t, dur, lp); osc('square', f / 2, t, dur, lp);
  },
  pad(o, t, freqs, dur, v = 1) {
    const g = gainTo(o, 0), lp = filt('lowpass', 1100, 1, g), pk = .09 * v;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(pk, t + dur * .3); g.gain.setValueAtTime(pk, t + dur * .75); g.gain.exponentialRampToValueAtTime(.0001, t + dur + .4);
    for (const f of freqs) for (const det of [-7, 6]) { const s = osc('sawtooth', f, t, dur + .5, lp); s.detune.value = det; }
  },
  vocoder(o, t, freqs, dur, i) {  // a robot voice: a buzzy chord through moving vowel formants
    const VOWELS = [[800, 1150, 2900], [400, 1600, 2700], [350, 2000, 2800], [450, 800, 2830], [325, 700, 2530]];
    const vw = VOWELS[i % VOWELS.length], g = gainTo(o, 0);
    env(g, t, .02, .5, dur * .9);
    const src = ac.createGain(); src.gain.value = .5;
    for (const f of freqs) osc('square', f * 2, t, dur, src);
    vw.forEach((fq, k) => { const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = fq; bp.Q.value = 9; const fg = gainTo(g, [1, .6, .3][k]); src.connect(bp); bp.connect(fg); });
  },
  tanpura(o, t, f, dur) {  // a plucked drone string with a slow buzz
    const g = gainTo(o, 0), bp = filt('bandpass', f * 6, 3, g);
    bp.frequency.setValueAtTime(f * 6, t); bp.frequency.exponentialRampToValueAtTime(f * 2, t + dur);
    env(g, t, .01, .22, dur); osc('sawtooth', f, t, dur, bp); const o2 = osc('sawtooth', f, t, dur, bp); o2.detune.value = 4;
  },
};

/* START SIMPLE's drum machine: twelve rows, each kit a different character */
const KITS = {
  dusty:   { kick: [118, 46, .34], snare: 170, lp: 4200, clave: 'brush' },
  boombap: { kick: [138, 48, .46], snare: 185, lp: 9000 },
  trap:    { kick: [150, 38, 1.1], snare: 200, lp: 16000 },
  house:   { kick: [150, 48, .30], snare: 190, lp: 16000, cymbal: 'ride' },
  techno:  { kick: [175, 44, .26], snare: 200, lp: 16000, click: true },
  afro:    { kick: [110, 62, .30], snare: 0, lp: 12000, hands: true, cymbal: 'gong' },
};
const DRUM = [
  /* kick */ (o, t, v, K) => {
    const [f0, f1, d] = K.kick, g = gainTo(o, 0); env(g, t, .003, .95 * v, d);
    const k = osc('sine', f0, t, d + .1, g); k.frequency.exponentialRampToValueAtTime(f1, t + .11);
    if (K.click) { const c = gainTo(o, 0); env(c, t, .001, .3 * v, .012); noise(t, .02, filt('highpass', 3000, .7, c)); }
    if (K.hands) VOICES.hand(o, t, v * .6, 0, 98);
  },
  /* snare */ (o, t, v, K) => {
    if (K.hands) return VOICES.hand(o, t, v, 0, 262);
    const n = gainTo(o, 0); env(n, t, .001, .5 * v, .17); noise(t, .2, filt('bandpass', 1900, .8, n));
    const b = gainTo(o, 0); env(b, t, .001, .35 * v, .09); const s = osc('triangle', K.snare * 1.2, t, .12, b); s.frequency.exponentialRampToValueAtTime(K.snare, t + .03);
  },
  /* clap */ (o, t, v) => VOICES.clap(o, t, v * .9),
  /* rim */ (o, t, v, K) => {
    if (K.hands) return VOICES.hand(o, t, v * .8, 0, 392);
    const g = gainTo(o, 0); env(g, t, .001, .35 * v, .035); osc('square', 1650, t, .05, filt('bandpass', 1700, 4, g));
  },
  /* low tom */ (o, t, v, K) => tom(o, t, v, K, 110),
  /* mid tom */ (o, t, v, K) => tom(o, t, v, K, 150),
  /* high tom */ (o, t, v, K) => tom(o, t, v, K, 205),
  /* clave row: a shaker, or brushes in the dusty kit */ (o, t, v, K) => {
    if (K.clave === 'brush') { const g = gainTo(o, 0); env(g, t, .02, .14 * v, .12); noise(t, .16, filt('bandpass', 3200, .6, g)); }
    else VOICES.shaker(o, t, v * 1.1);
  },
  /* cowbell, an agogo in the afro kit */ (o, t, v, K) => {
    const g = gainTo(o, 0); env(g, t, .001, .22 * v, K.hands ? .18 : .28);
    const bp = filt('bandpass', K.hands ? 1300 : 800, 2, g);
    for (const f of K.hands ? [880, 1320] : [540, 800]) osc(K.hands ? 'sine' : 'square', f, t, .3, bp);
  },
  /* closed hat */ (o, t, v) => hat(o, t, v, .045),
  /* open hat */ (o, t, v) => hat(o, t, v, .32),
  /* cymbal: a crash, a ride, or a gong */ (o, t, v, K) => {
    if (K.cymbal === 'gong') { const g = gainTo(o, 0); env(g, t, .02, .3 * v, 3.2); for (const f of [98, 147, 233, 311]) osc('sine', f, t, 3.3, g); return; }
    const ride = K.cymbal === 'ride', g = gainTo(o, 0); env(g, t, .002, (ride ? .12 : .2) * v, ride ? 1.1 : 1.8);
    noise(t, ride ? 1.2 : 1.9, filt('highpass', ride ? 6000 : 4200, .7, g));
    if (ride) osc('square', 3150, t, .6, filt('bandpass', 3150, 8, g));
  },
];
function tom(o, t, v, K, f) {
  if (K.hands) return VOICES.hand(o, t, v, 0, f * 1.6);
  const g = gainTo(o, 0); env(g, t, .002, .6 * v, .32); const s = osc('sine', f * 1.7, t, .36, g); s.frequency.exponentialRampToValueAtTime(f, t + .06);
}
function hat(o, t, v, d) { const g = gainTo(o, 0); env(g, t, .001, .2 * v, d); noise(t, d + .05, filt('highpass', 7600, .7, filt('bandpass', 10000, .6, g))); }

/* the instruments the lines play: small stand-ins for the app's sounds */
const INST = {
  finger(o, t, f, dur, v) { const lp = filt('lowpass', 900, 2, o), e = amp(lp, t, dur, { a: .004, d: .25, s: .35, peak: .6 * v, r: .06 }); osc('triangle', f, t, e.len, e.g); osc('sine', f, t, e.len, e.g); },
  sub(o, t, f, dur, v) { const e = amp(o, t, dur, { a: .012, d: .3, s: .85, peak: .62 * v, r: .12 }); osc('sine', f, t, e.len, e.g); osc('triangle', f * 2, t, e.len, gainTo(e.g, .12)); },
  rubber(o, t, f, dur, v) {
    const lp = filt('lowpass', 2200, 9, o), e = amp(lp, t, dur, { a: .004, d: .15, s: .5, peak: .32 * v, r: .06 });
    lp.frequency.setValueAtTime(2200, t); lp.frequency.exponentialRampToValueAtTime(260, t + .22);
    osc('sawtooth', f, t, e.len, e.g); osc('square', f / 2, t, e.len, gainTo(e.g, .6));
  },
  pulse(o, t, f, dur, v) { const lp = filt('lowpass', 700, 4, o), e = amp(lp, t, dur, { a: .003, d: .08, s: .4, peak: .38 * v, r: .04 }); osc('square', f, t, e.len, e.g); },
  pad(o, t, f, dur, v) { const lp = filt('lowpass', 1300, 1, o), e = amp(lp, t, dur, { a: .25, d: .4, s: .9, peak: .075 * v, r: .5 }); for (const det of [-8, 7]) osc('sawtooth', f, t, e.len, e.g).detune.value = det; },
  musicbox(o, t, f, dur, v) { const e = amp(o, t, dur, { a: .002, d: .9, s: 0, peak: .22 * v, r: .2 }); osc('sine', f, t, e.len, e.g); osc('sine', f * 4, t, e.len, gainTo(e.g, .18)); },
  strings(o, t, f, dur, v) { const lp = filt('lowpass', 1800, .8, o), e = amp(lp, t, dur, { a: .7, d: .5, s: 1, peak: .06 * v, r: .9 }); for (const det of [-11, 0, 9]) osc('sawtooth', f, t, e.len, e.g).detune.value = det; },
  stab(o, t, f, dur, v) {
    const lp = filt('lowpass', 2800, 2, o), e = amp(lp, t, dur, { a: .003, d: .16, s: .2, peak: .13 * v, r: .06 });
    lp.frequency.setValueAtTime(2800, t); lp.frequency.exponentialRampToValueAtTime(700, t + .2);
    osc('sawtooth', f, t, e.len, e.g); osc('square', f * 1.003, t, e.len, e.g);
  },
  epiano(o, t, f, dur, v) {
    const e = amp(o, t, dur, { a: .003, d: 1.1, s: .25, peak: .2 * v, r: .3 });
    osc('sine', f, t, e.len, e.g); const bell = gainTo(e.g, 0); env(bell, t, .002, .35, .25); osc('sine', f * 2, t, e.len, bell);
  },
};

/* ---------- the engine ---------- */
let mode = 'simple', scene = SCENES[0], playing = false, step = 0, nextAt = 0, timer = null, knobs = { color: .55, spin: .4 };
// START SIMPLE's song: what is in it, what is being tried, and what is muted
const S = { feel: 0, beat: null, bpm: FEELS[0].bpm, key: 0, bass: null, synth: null, chords: null, voice: null, muted: {}, kept: {} };
const bpm = () => mode === 'simple' ? S.bpm : scene.bpm;
const sceneOn = id => playing && scene.sections[Math.floor(step / 64) % scene.sections.length].includes(id);
const partOn = id => playing && S[id] != null && !S.muted[id];
let rec = null;  // a take in progress: { startStep, t0, t1, chunks, ... }

function lane(s, i) { const c = (s || '')[i % 16]; return c === 'X' ? 1 : c === 'x' ? .7 : 0; }
function scheduleScene(st, t) {
  const i = st % 16, sp = 60 / scene.bpm / 4, bar = Math.floor(st / 16), o = bus.scene;
  if (sceneOn('drums')) {
    const d = scene.drums;
    if (lane(d.kick, i)) VOICES.kick(o, t, lane(d.kick, i));
    if (lane(d.hand, i)) VOICES.hand(o, t, lane(d.hand, i), i);
    if (lane(d.shaker, i)) VOICES.shaker(o, t, lane(d.shaker, i) * (i % 4 === 0 ? 1 : .6));
    if (lane(d.clap, i)) VOICES.clap(o, t, lane(d.clap, i));
  }
  if (scene.bass && sceneOn('bass')) {
    const notes = scene.bass.split(' '), n = notes[i];
    if (n && n !== '.') { let len = 1; while (notes[(i + len) % 16] === '.' && len < 4) len++; VOICES.bass(o, t, hz(midi(n)), sp * len * .9); }
  }
  if (i === 0) {
    const ch = scene.chords && scene.chords[bar % scene.chords.length];
    if (ch) {
      const [root, shape] = ch.split(' '), r = midi(root), fs = SHAPES[shape].map(s => hz(r + s));
      if (sceneOn('synth')) VOICES.pad(o, t, fs, sp * 16);
      if (sceneOn('vocoder')) for (let k = 0; k < 4; k++) VOICES.vocoder(o, t + k * sp * 4, fs.slice(0, 3), sp * 3.2, bar * 4 + k);
    }
  }
  if (sceneOn('drone') && i % 4 === 0) {  // Pa, Sa', Sa', Sa, one string a beat, round and round
    const sa = midi(scene.key + '2'), strings = [sa + 7, sa + 12, sa + 12, sa];
    VOICES.tanpura(o, t, hz(strings[(st / 4) % 4]), sp * 14);
  }
}

// the notes of a line (or a chord line) over the four-bar loop, as [step, length, midi note, velocity], by start step
function lineNotes(kind, idx) {
  const key = KEYS[S.key], chords = progression(key.minor), out = [];
  const note = (deg, base) => base + key.root + degreeSemis(deg, key.minor);
  if (kind === 'chords') {
    const L = CHORD_LINES[idx];
    chords.forEach((c, b) => {
      const ns = L.voicing.map(o => note(c + o, 48)), at = b * 16;
      if (L.play === 'hold') ns.forEach(n => out.push([at, 15.5, n, 70]));
      if (L.play === 'strum') ns.forEach((n, k) => out.push([at + k * .1, 15, n, 75]));
      if (L.play === 'arp') for (let k = 0; k < 8; k++) out.push([at + k * 2, 1.8, ns[[0, 1, 2, 1][k % 4]] + (k >= 4 ? 12 : 0), k % 2 ? 60 : 80]);
      if (L.play === 'stabs') for (const s of [2, 6, 10, 14]) ns.forEach(n => out.push([at + s, 1.2, n, s % 8 === 6 ? 95 : 78]));
    });
  } else {
    const L = LINES[kind][idx], base = L.base ?? (kind === 'bass' ? 36 : 60);
    chords.forEach((c, b) => L.bar.forEach(([s, len, off, vel]) => out.push([b * 16 + s, len, note(c + off, base), vel])));
  }
  const byStep = {};
  for (const n of out) (byStep[Math.floor(n[0])] ||= []).push(n);
  return byStep;
}
let notes = {};  // part -> notes by step, rebuilt when a line or the key changes
function rebuild() { for (const p of ['bass', 'synth', 'chords']) notes[p] = S[p] == null ? null : lineNotes(p, S[p]); }
function soundOf(p) { return p === 'chords' ? CHORD_LINES[S.chords].sound : LINES[p][S[p]].sound; }

function scheduleSimple(st, t) {
  const i = st % LOOP_STEPS, sp = 60 / S.bpm / 4;
  const beat = S.beat != null ? BEATS[S.beat] : null;
  const swing = (beat ? beat.swing : 0) * sp * .55, sw = i % 2 ? swing : 0;
  if (beat && partOn('beat')) {
    const K = KITS[beat.kit], n = beat.rows[0].length, j = i % n;
    beat.rows.forEach((row, r) => { const c = row[j]; if (c && c !== '.') DRUM[r](bus.beat, t + sw, c === 'X' ? 1 : c === 'x' ? .8 : .45, K); });
  }
  for (const p of ['bass', 'synth', 'chords']) {
    if (!partOn(p) || !notes[p] || !notes[p][i]) continue;
    const play = INST[soundOf(p)];
    for (const [s, len, m, vel] of notes[p][i]) play(bus[p], t + (s - i) * sp + sw, hz(m), len * sp, vel / 100);
  }
  if (i === 0 && S.voice && partOn('voice') && !rec) {
    const src = ac.createBufferSource(); src.buffer = S.voice; src.connect(bus.voice); src.start(t); S.voiceSrc = src;
  }
  if (rec && st === rec.startStep) rec.t0 = t;
  if (rec && st === rec.startStep + LOOP_STEPS) { rec.t1 = t; setTimeout(finishTake, Math.max(0, (t - ac.currentTime) * 1000) + 250); }
}
function tick() {
  while (nextAt < ac.currentTime + .12) {
    (mode === 'simple' ? scheduleSimple : scheduleScene)(step, nextAt);
    const st = step, at = nextAt;
    setTimeout(() => ui && ui.onStep(st), Math.max(0, (at - ac.currentTime) * 1000));
    nextAt += 60 / bpm() / 4; step++;
  }
}
function play() {
  audio(); if (ac.state === 'suspended') ac.resume();
  if (playing) return;
  playing = true; step = 0; nextAt = ac.currentTime + .08;
  delay.delayTime.value = 60 / bpm() * .75;
  master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(.85, ac.currentTime, .05);
  timer = setInterval(tick, 25); tick();
  ui && ui.refresh();
}
function stop() {
  if (!playing) return;
  playing = false; clearInterval(timer);
  master.gain.setTargetAtTime(0, ac.currentTime, .25);
  if (S.voiceSrc) { try { S.voiceSrc.stop(ac.currentTime + .3); } catch (e) {} S.voiceSrc = null; }
  if (rec) cancelTake();
  ui && ui.refresh();
}
function setMode(m) { if (m === mode) return; stop(); mode = m; ui && ui.refresh(); }
function setScene(i) {
  scene = SCENES[i]; delay && (delay.delayTime.value = 60 / scene.bpm * .75);
  if (playing) { step = 0; nextAt = ac.currentTime + .06; }
  ui && ui.refresh();
}
function applyKnobs() {
  if (!ac) return;
  tone.frequency.setTargetAtTime(400 * Math.pow(40, knobs.color), ac.currentTime, .05);
  fb.gain.setTargetAtTime(.15 + knobs.spin * .5, ac.currentTime, .05); delayMix.gain.setTargetAtTime(.08 + knobs.spin * .3, ac.currentTime, .05);
}
function setKnob(k, v) { knobs[k] = Math.min(1, Math.max(0, v)); applyKnobs(); ui && ui.refreshKnobs(); }
function bands() {
  if (!analyser || !playing) return null;
  analyser.getByteFrequencyData(freq);
  const out = [], edges = [1, 3, 6, 10, 16, 26, 42, 70, 120];
  for (let k = 0; k < 8; k++) { let s = 0; for (let j = edges[k]; j < edges[k + 1]; j++) s += freq[j]; out.push(s / (edges[k + 1] - edges[k]) / 255); }
  return out;
}

/* START SIMPLE: changing the song */
function setBeat(i) {
  audio(); S.beat = i; S.feel = BEATS[i].feel; drumTone.frequency.setTargetAtTime(KITS[BEATS[i].kit].lp, ac.currentTime, .02);
  if (!S.kept.beat && !S.voice) { S.bpm = FEELS[S.feel].bpm; if (delay) delay.delayTime.value = 60 / S.bpm * .75; }
  play(); ui && ui.refresh();
}
function setLine(p, i) { S[p] = i; rebuild(); play(); ui && ui.refresh(); }
function setKey(k) { S.key = k; rebuild(); ui && ui.refresh(); }
function setTempo(v) { if (S.voice) return; S.bpm = Math.max(60, Math.min(160, Math.round(v))); if (delay) delay.delayTime.value = 60 / S.bpm * .75; ui && ui.refresh(); }
function setMuted(p, m) { S.muted[p] = m; if (ac) bus[p].gain.setTargetAtTime(m ? 0 : (p === 'voice' ? 1.4 : 1), ac.currentTime, .015); ui && ui.refresh(); }
function startOver() {
  stop(); cancelTake();
  Object.assign(S, { voicePrev: null, voiceFresh: false, beat: null, bass: null, synth: null, chords: null, voice: null, key: 0, muted: {}, kept: {}, bpm: FEELS[S.feel].bpm });
  if (ac) for (const p in bus) bus[p].gain.value = p === 'voice' ? 1.4 : 1;
  rebuild(); ui && ui.refresh();
}

/* START SIMPLE: singing or playing over the loop. The take starts on a loop's first beat after one bar to get ready,
   lasts one time round, and then plays from the top of every loop. */
let mic = null;
async function openMic() {
  if (mic) return mic;
  audio();
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  const src = ac.createMediaStreamSource(stream), proc = ac.createScriptProcessor(1024, 1, 1), sink = gainTo(ac.destination, 0);
  src.connect(proc); proc.connect(sink);
  mic = { stream, src, proc, level: 0 };
  proc.onaudioprocess = e => {
    const d = e.inputBuffer.getChannelData(0); let sum = 0;
    for (let k = 0; k < d.length; k += 4) sum += d[k] * d[k];
    mic.level = Math.sqrt(sum / (d.length / 4));
    if (rec && rec.t0 != null) rec.chunks.push({ t: ac.currentTime - d.length / ac.sampleRate, d: new Float32Array(d) });
  };
  return mic;
}
function closeMic() { if (!mic) return; mic.stream.getTracks().forEach(tr => tr.stop()); mic.proc.disconnect(); mic.src.disconnect(); mic = null; }
async function startTake() {
  await openMic();
  if (!playing) play();
  // the first loop top at least one bar from now
  const minStart = step + 16;
  rec = { startStep: Math.ceil(minStart / LOOP_STEPS) * LOOP_STEPS, t0: null, t1: null, chunks: [], prev: S.voice };
  ui && ui.refresh();
}
function cancelTake() { if (!rec) return; rec = null; ui && ui.refresh(); }
function finishTake() {
  if (!rec || rec.t1 == null) return;
  const sr = ac.sampleRate, lat = (ac.outputLatency || 0) + (ac.baseLatency || 0) + .01;
  const len = Math.round((rec.t1 - rec.t0) * sr), buf = ac.createBuffer(1, len, sr), out = buf.getChannelData(0), from = rec.t0 + lat;
  for (const c of rec.chunks) {
    const at = Math.round((c.t - from) * sr);
    for (let k = 0; k < c.d.length; k++) { const j = at + k; if (j >= 0 && j < len) out[j] = c.d[k]; }
  }
  const fade = Math.min(256, len >> 2);  // no click where the loop goes round
  for (let k = 0; k < fade; k++) { out[k] *= k / fade; out[len - 1 - k] *= k / fade; }
  rec = null; S.voice = buf; S.voiceFresh = true;
  ui && ui.refresh();
}

/* saving: two times round the loop, recorded from the master, as an audio file */
let saving = null;
function saveAudio() {
  if (saving || !window.MediaRecorder) return false;
  audio(); if (!playing) play();
  const dest = ac.createMediaStreamDestination(); master.connect(dest);
  const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find(m => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '';
  const mr = new MediaRecorder(dest.stream, type ? { mimeType: type } : undefined), parts = [];
  mr.ondataavailable = e => e.data.size && parts.push(e.data);
  mr.onstop = () => {
    master.disconnect(dest); saving = null;
    const blob = new Blob(parts, { type: mr.mimeType || type || 'audio/webm' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `my-kaleidobox-idea.${/mp4/.test(blob.type) ? 'm4a' : 'webm'}`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    ui && ui.refresh();
  };
  // start on the next loop top, stop two loops later
  const sp = 60 / S.bpm / 4, toTop = (LOOP_STEPS - step % LOOP_STEPS) % LOOP_STEPS, startIn = nextAt + toTop * sp - ac.currentTime;
  saving = { mr };
  setTimeout(() => { mr.start(); setTimeout(() => mr.stop(), LOOP_STEPS * 2 * sp * 1000 + 600); }, Math.max(0, startIn * 1000 - 30));
  ui && ui.refresh();
  return true;
}

/* ---------- the panel ---------- */
const css = `
.kb-veil[hidden]{display:none!important}
.kb-veil{position:fixed;inset:0;z-index:40;background:rgba(6,4,10,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:grid;place-items:center;padding:max(10px,env(safe-area-inset-top)) 10px 10px;opacity:0;transition:opacity .5s}
.kb-veil.open{opacity:1}
.kb{--cream:#efe6d2;--ink:#2b241c;--amber:#ffb547;--glass:#1d1914;position:relative;width:min(1080px,100%);max-height:calc(100dvh - 20px);overflow:auto;border-radius:16px;padding:12px;
  background:linear-gradient(90deg,#4a2a16,#6b3f22 2%,#5a341c 50%,#6b3f22 98%,#4a2a16);box-shadow:0 30px 80px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,220,170,.25);
  font-family:"IBM Plex Mono",ui-monospace,monospace;color:var(--ink);transform:translateY(16px) scale(.98);transition:transform .5s cubic-bezier(.2,.8,.2,1)}
.kb-veil.open .kb{transform:none}
.kb-face{background:var(--cream);border-radius:9px;padding:14px;display:grid;gap:12px;grid-template-columns:minmax(150px,190px) minmax(0,1fr) minmax(150px,190px);grid-template-areas:"head head head" "rail win side" "guide guide guide" "foot foot foot";box-shadow:inset 0 0 0 1px rgba(0,0,0,.12),inset 0 2px 0 #fff8e8}
.kb-head{grid-area:head;display:flex;flex-wrap:wrap;align-items:center;gap:10px 12px;position:relative}
.kb-head [data-act="play"]{min-width:9.5ch}
.kb-logo{font-family:"Instrument Serif",Georgia,serif;font-style:italic;font-weight:700;font-size:1.9rem;line-height:1;letter-spacing:-.01em;margin-right:4px}
.kb-model{font-size:.55rem;letter-spacing:.18em;opacity:.65;display:block;font-style:normal;font-family:"IBM Plex Mono",monospace;margin-top:3px}
.kb-modes{display:flex;background:var(--glass);border-radius:8px;padding:3px;gap:3px}
.kb-modes button{appearance:none;border:0;border-radius:6px;background:none;color:#cfc3ab;padding:7px 11px;font:inherit;font-size:.6rem;letter-spacing:.16em;text-transform:uppercase;cursor:pointer}
.kb-modes button[aria-pressed="true"]{background:linear-gradient(#ffd27f,#f0a93c);color:#2b1b08}
.kb-btn{appearance:none;border:0;border-radius:6px;background:linear-gradient(#fbf5e7,#ded3bd);box-shadow:0 2px 0 #b7aa90,0 3px 6px rgba(0,0,0,.18),inset 0 1px 0 #fff;padding:8px 12px;font:inherit;font-size:.66rem;letter-spacing:.14em;text-transform:uppercase;font-weight:500;cursor:pointer;color:var(--ink)}
.kb-btn:active{transform:translateY(2px);box-shadow:0 0 0 #b7aa90,inset 0 1px 3px rgba(0,0,0,.25)}
.kb-btn[aria-pressed="true"]{background:linear-gradient(#ffd27f,#f0a93c);box-shadow:0 2px 0 #b97a20,0 0 14px rgba(255,170,60,.5),inset 0 1px 0 #fff3d0}
.kb-btn:disabled{opacity:.4;cursor:default;transform:none}
.kb-btn.gold{background:linear-gradient(#ffd27f,#f0a93c);box-shadow:0 2px 0 #b97a20,0 6px 18px rgba(240,169,60,.35)}
.kb-btn.rec{background:linear-gradient(#ff7a5c,#d63c22);color:#fff3ea;box-shadow:0 2px 0 #8f2412,0 0 14px rgba(255,90,60,.4)}
.kb-btn.small{padding:6px 9px;font-size:.58rem}
.kb-link{background:none;border:0;padding:4px 0;font:inherit;font-size:.6rem;letter-spacing:.16em;text-transform:uppercase;color:var(--ink);opacity:.7;cursor:pointer;text-decoration:underline;text-underline-offset:3px}
.kb-lcd{background:#17130e;color:var(--amber);border-radius:5px;padding:6px 10px;font-family:"VT323","IBM Plex Mono",monospace;font-size:1.25rem;line-height:1;box-shadow:inset 0 2px 6px rgba(0,0,0,.7);text-shadow:0 0 8px rgba(255,181,71,.55);min-width:4.5ch;text-align:center}
.kb-lcd small{display:block;font-family:"IBM Plex Mono",monospace;font-size:.5rem;letter-spacing:.16em;opacity:.6;margin-top:3px}
.kb-tempo{display:flex;align-items:center;gap:4px}
.kb-tempo .kb-btn{padding:6px 8px}
.kb-site{margin-left:auto;font-size:.62rem;letter-spacing:.14em;text-transform:uppercase;color:var(--ink);text-decoration:none;border-bottom:1px solid currentColor;padding-bottom:1px}
.kb-rail{grid-area:rail;display:flex;flex-direction:column;gap:5px}
.kb-tool{display:flex;align-items:center;gap:8px;border-radius:5px;background:var(--glass);color:#e9dfca;padding:5px 8px 5px 0;font:inherit;font-size:.62rem;letter-spacing:.12em;text-transform:uppercase;border:0;width:100%;text-align:left;cursor:pointer;position:relative;overflow:hidden}
.kb-tool i{width:4px;align-self:stretch;border-radius:2px;flex:none}
.kb-tool b{font-weight:500;flex:1}
.kb-tool em{font-style:normal;font-size:.5rem;opacity:.55;letter-spacing:.14em}
.kb-tool .led{width:7px;height:7px;border-radius:50%;background:#3a332a;flex:none}
.kb-tool.live .led{background:#7dff8a;box-shadow:0 0 8px #7dff8a}
.kb-tool.hit .led{background:#fff;box-shadow:0 0 12px #fff}
.kb-tool.locked{opacity:.5}
.kb-tool.locked::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,0) 30%,rgba(255,255,255,.12) 45%,rgba(255,255,255,0) 60%)}
.kb-win{grid-area:win;position:relative;border-radius:12px;background:#07050c;box-shadow:inset 0 0 0 3px var(--glass),inset 0 4px 18px rgba(0,0,0,.9);overflow:hidden;aspect-ratio:1/1;justify-self:center;width:100%;max-width:min(40vh,360px)}
.kb-win canvas{position:absolute;inset:0;width:100%;height:100%;border-radius:50%;clip-path:circle(48%)}
.kb-win .ring{position:absolute;inset:2%;border-radius:50%;box-shadow:0 0 0 6px var(--glass),0 0 0 8px #c49a52,inset 0 0 30px rgba(0,0,0,.6);pointer-events:none}
.kb-hint{position:absolute;left:0;right:0;bottom:8px;text-align:center;color:#efe6d2;font-size:.58rem;letter-spacing:.2em;text-transform:uppercase;opacity:.75;pointer-events:none;transition:opacity .6s}
.kb-side{grid-area:side;display:flex;flex-direction:column;gap:12px;align-items:stretch}
.kb-knobs{display:flex;justify-content:space-around;gap:10px;background:var(--glass);border-radius:8px;padding:12px 6px;color:#e9dfca}
.kb-knob{display:flex;flex-direction:column;align-items:center;gap:6px;font:inherit;font-size:.55rem;letter-spacing:.18em;text-transform:uppercase;background:none;border:0;color:inherit;cursor:grab;touch-action:none;padding:0}
.kb-knob .cap{width:54px;height:54px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f4ecda,#bcae92 60%,#8a7d64);box-shadow:0 4px 8px rgba(0,0,0,.6),inset 0 -2px 3px rgba(0,0,0,.3);position:relative}
.kb-knob .cap::after{content:"";position:absolute;left:50%;top:5px;width:3px;height:16px;margin-left:-1.5px;border-radius:2px;background:#2b241c}
.kb-knob output{font-family:"VT323",monospace;font-size:.95rem;color:var(--amber)}
.kb-glass{position:relative;border-radius:8px;background:var(--glass);padding:10px;color:#e9dfca;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;overflow:hidden}
.kb-glass span{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:.46rem;letter-spacing:.14em;text-transform:uppercase;opacity:.45}
.kb-glass span::before{content:"";width:24px;height:24px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#776c5a,#3b342a)}
.kb-glass::after{content:"Locked · full box";position:absolute;inset:0;display:grid;place-items:center;font-size:.56rem;letter-spacing:.2em;text-transform:uppercase;color:#f3e9d4;
  background:linear-gradient(120deg,rgba(255,255,255,.04) 0 30%,rgba(255,255,255,.16) 42%,rgba(255,255,255,.03) 55%),rgba(40,34,26,.35);backdrop-filter:blur(1.5px);-webkit-backdrop-filter:blur(1.5px)}
.kb-guide{grid-area:guide;background:var(--glass);border-radius:10px;padding:14px 16px 12px;color:#efe6d2;min-height:190px}
.kb-guide h3{font-family:"Instrument Serif",Georgia,serif;font-style:italic;font-weight:400;font-size:1.7rem;line-height:1;margin:0 0 4px;color:#fff3dc}
.kb-guide p{margin:0 0 10px;font-size:.66rem;line-height:1.6;color:#cfc3ab;max-width:70ch}
.kb-crumbs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
.kb-crumbs span{font-size:.5rem;letter-spacing:.18em;text-transform:uppercase;padding:3px 7px;border-radius:999px;border:1px solid rgba(239,230,210,.2);color:#9d927d}
.kb-crumbs span.on{border-color:var(--amber);color:var(--amber)}
.kb-crumbs span.done{color:#8fe39a;border-color:rgba(143,227,154,.4)}
.kb-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
.kb-tabs button{appearance:none;border:1px solid rgba(239,230,210,.25);background:none;color:#cfc3ab;border-radius:999px;padding:6px 12px;font:inherit;font-size:.58rem;letter-spacing:.16em;text-transform:uppercase;cursor:pointer}
.kb-tabs button[aria-pressed="true"]{background:#efe6d2;color:var(--ink);border-color:#efe6d2}
.kb-tabs button.added::after{content:" ✓";color:#2f8f3e}
.kb-choices{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px;margin-bottom:12px}
.kb-choice{appearance:none;text-align:left;border:0;border-radius:8px;padding:10px 12px 10px 14px;cursor:pointer;font:inherit;color:var(--ink);position:relative;
  background:linear-gradient(#f6efdf,#ddd2bb);box-shadow:0 2px 0 #9e927a,0 4px 10px rgba(0,0,0,.35),inset 0 1px 0 #fff}
.kb-choice::before{content:"";position:absolute;left:0;top:8px;bottom:8px;width:4px;border-radius:0 3px 3px 0;background:var(--c,#c49a52)}
.kb-choice b{display:block;font-size:.72rem;letter-spacing:.12em;text-transform:uppercase;font-weight:500}
.kb-choice span{display:block;font-size:.58rem;line-height:1.45;opacity:.7;margin-top:3px}
.kb-choice[aria-pressed="true"]{background:linear-gradient(#ffd27f,#f0a93c);box-shadow:0 2px 0 #b97a20,0 0 18px rgba(255,170,60,.45),inset 0 1px 0 #fff3d0}
.kb-choice.added::after{content:"Added";position:absolute;right:8px;top:8px;font-size:.48rem;letter-spacing:.16em;text-transform:uppercase;background:#1f3a22;color:#8fe39a;padding:2px 6px;border-radius:3px}
.kb-choice.big{padding:16px 14px 16px 16px}
.kb-choice.big b{font-size:.82rem}
.kb-row{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center}
.kb-row .grow{flex:1}
.kb-chip{font-size:.6rem;letter-spacing:.14em;text-transform:uppercase;color:var(--amber);font-family:"IBM Plex Mono",monospace}
.kb-meter{height:8px;border-radius:4px;background:#0c0a08;overflow:hidden;flex:1;min-width:120px;box-shadow:inset 0 1px 3px rgba(0,0,0,.8)}
.kb-meter i{display:block;height:100%;width:0;background:linear-gradient(90deg,#7dff8a,#ffd27f 70%,#ff6a4a);transition:width .06s}
.kb-status{font-family:"VT323",monospace;font-size:1.3rem;color:var(--amber);text-shadow:0 0 8px rgba(255,181,71,.5);min-height:1.3rem}
.kb-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin-bottom:12px}
.kb-tile{appearance:none;border:0;border-radius:10px;min-height:86px;padding:10px;text-align:left;cursor:pointer;font:inherit;color:#1c160f;background:var(--c);position:relative;box-shadow:inset 0 -3px 0 rgba(0,0,0,.25),0 4px 10px rgba(0,0,0,.4);display:flex;flex-direction:column;justify-content:space-between}
.kb-tile b{font-size:.72rem;letter-spacing:.14em;text-transform:uppercase;font-weight:500}
.kb-tile span{font-size:.55rem;letter-spacing:.1em;text-transform:uppercase;opacity:.75}
.kb-tile.hit{box-shadow:inset 0 -3px 0 rgba(0,0,0,.25),0 0 0 2px #fff8e0,0 0 22px var(--c)}
.kb-tile.muted{background:transparent;color:#a89d88;outline:2px dashed rgba(239,230,210,.3);outline-offset:-2px;box-shadow:none}
.kb-tile.add{background:transparent;color:#efe6d2;outline:2px dashed rgba(239,230,210,.35);outline-offset:-2px;box-shadow:none;align-items:center;justify-content:center;text-align:center}
.kb-scenes{grid-area:guide;display:flex;flex-wrap:wrap;gap:8px;align-items:center;align-content:flex-start}
.kb-scenes .lbl{font-size:.55rem;letter-spacing:.2em;text-transform:uppercase;opacity:.6;margin-right:4px}
.kb-scene{border-top:4px solid var(--c)!important}
.kb-foot{grid-area:foot;display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;justify-content:space-between;border-top:1px solid rgba(0,0,0,.12);padding-top:10px;font-size:.66rem;line-height:1.6}
.kb-foot p{margin:0;max-width:66ch;opacity:.8}
.kb-cta{display:inline-block;text-decoration:none;background:linear-gradient(#ffd27f,#f0a93c);color:#2b1b08;border-radius:7px;padding:10px 16px;font-size:.66rem;letter-spacing:.16em;text-transform:uppercase;font-weight:500;box-shadow:0 2px 0 #b97a20,0 6px 18px rgba(240,169,60,.35);white-space:nowrap}
.kb-toast{position:absolute;left:50%;top:14px;transform:translate(-50%,-10px);background:#17130e;color:var(--amber);padding:8px 14px;border-radius:6px;font-size:.62rem;letter-spacing:.1em;opacity:0;pointer-events:none;transition:opacity .3s,transform .3s;z-index:2;white-space:nowrap;max-width:90%;overflow:hidden;text-overflow:ellipsis}
.kb-toast.show{opacity:1;transform:translate(-50%,0)}
.kb-toast.added{color:#8fe39a}
@media (max-width:760px){
  .kb{padding:8px}
  .kb-face{grid-template-columns:1fr 1fr;grid-template-areas:"head head" "win win" "guide guide" "side side" "rail rail" "foot foot";padding:10px}
  .kb-rail{display:grid;grid-template-columns:1fr 1fr;gap:4px}
  .kb-side{flex-direction:row}.kb-side>*{flex:1}
  .kb-logo{font-size:1.5rem}
  .kb-win{max-width:min(62vw,30vh)}
  .kb-site{margin-left:0}
  .kb-head{gap:8px 10px}
  .kb-modes{flex-basis:100%}.kb-modes button{flex:1}
  .kb-head [data-act="close"]{position:absolute;right:0;top:0}
  .kb-model{display:none}
  .kb-choices{grid-template-columns:1fr 1fr}
  .kb-choice span{display:none}
  .kb-choice[aria-pressed="true"] span{display:block}
}
@media (prefers-reduced-motion: reduce){.kb-veil,.kb{transition:none}}
`;

let ui = null;
function build() {
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const veil = document.createElement('div'); veil.className = 'kb-veil'; veil.hidden = true;
  veil.setAttribute('role', 'dialog'); veil.setAttribute('aria-modal', 'true'); veil.setAttribute('aria-label', 'The Kaleidobox');
  veil.innerHTML = `
  <div class="kb">
    <div class="kb-toast" aria-live="polite"></div>
    <div class="kb-face">
      <div class="kb-head">
        <div class="kb-logo">Kaleidobox<span class="kb-model">${KB_CONFIG.model}</span></div>
        <div class="kb-modes" role="group" aria-label="Mode"><button data-mode="simple">Start simple</button><button data-mode="scenes">Colin's scenes</button></div>
        <button class="kb-btn" data-act="play" aria-pressed="false">▶ Play</button>
        <div class="kb-tempo"><button class="kb-btn small" data-act="slower" aria-label="Slower">−</button><div class="kb-lcd" data-lcd="bpm">96<small>BPM</small></div><button class="kb-btn small" data-act="faster" aria-label="Faster">+</button></div>
        <div class="kb-lcd" data-lcd="sec" style="min-width:9ch">A minor<small>KEY</small></div>
        <a class="kb-site" href="${KB_CONFIG.url}" target="_blank" rel="noopener">kaleidobox.app ↗</a>
        <button class="kb-btn" data-act="close" aria-label="Close the Kaleidobox">✕ Studio</button>
      </div>
      <div class="kb-rail" aria-label="The rack"></div>
      <div class="kb-win"><canvas width="640" height="640"></canvas><div class="ring"></div><div class="kb-hint">Pick a beat</div></div>
      <div class="kb-side">
        <div class="kb-knobs">
          <button class="kb-knob" data-knob="color" aria-label="Color"><span class="cap"></span>Color<output></output></button>
          <button class="kb-knob" data-knob="spin" aria-label="Spin"><span class="cap"></span>Spin<output></output></button>
        </div>
        <div class="kb-glass" aria-hidden="true"><span>Bands</span><span>Attack</span><span>Gate</span><span>Swing</span><span>Filter</span><span>Space</span></div>
      </div>
      <div class="kb-guide" aria-live="polite"></div>
      <div class="kb-scenes" hidden><span class="lbl">Colin's scenes</span>${SCENES.map((s, i) => `<button class="kb-btn kb-scene" data-scene="${i}" style="--c:hsl(${s.hue},70%,50%)">${s.name}</button>`).join('')}</div>
      <div class="kb-foot">
        <p>This is a taste. The full Kaleidobox is eleven tools on one rail: drums, bass, synths, a vocoder, a sampler, a looper and a drone. It hears the tempo in your hum, and runs on your Mac, in your DAW and on your iPhone.</p>
        <a class="kb-cta" href="${KB_CONFIG.url}" target="_blank" rel="noopener">Get the full box at kaleidobox.app ↗</a>
      </div>
    </div>
  </div>`;
  document.body.appendChild(veil);
  const $ = s => veil.querySelector(s), $$ = s => [...veil.querySelectorAll(s)];
  const cv = $('canvas'), cx = cv.getContext('2d'), toast = $('.kb-toast'), hint = $('.kb-hint'), guide = $('.kb-guide'), rail = $('.kb-rail');
  let toastT = 0, raf = 0, view = 'beat', tab = 'bass', trial = null, sure = false, micError = '';
  const say = (msg, added) => { toast.textContent = msg; toast.classList.toggle('added', !!added); toast.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('show'), 2400); };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const made = p => S[p] != null && (S.kept[p] || false);

  /* START SIMPLE's cards */
  function go(v, t) {
    // leaving a card puts back whatever was only being tried
    if (trial && (v !== 'lines' || t !== trial.p)) { S[trial.p] = trial.prev; rebuild(); trial = null; }
    if (view === 'sing' && v !== 'sing') { cancelTake(); if (S.voiceFresh) { S.voice = S.voicePrev || null; S.voiceFresh = false; } closeMic(); }
    view = v; if (t) tab = t; sure = false;
    if (v === 'lines') trial = { p: tab, prev: S[tab] };
    if (v === 'sing') S.voicePrev = S.voice;
    renderGuide();
  }
  function crumbs() {
    const steps = [['beat', 'Beat'], ['next', 'Add parts'], ['sing', 'Sing over it'], ['idea', 'Your idea']];
    const on = view === 'lines' ? 'next' : view;
    return `<div class="kb-crumbs">${steps.map(([id, n]) => `<span class="${id === on ? 'on' : (id === 'beat' && made('beat')) || (id === 'sing' && made('voice')) ? 'done' : ''}">${n}</span>`).join('')}</div>`;
  }
  function renderGuide() {
    let h = crumbs();
    if (view === 'beat') {
      const f = FEELS[S.feel];
      h += `<h3>Pick a beat</h3><p>Four feels, three beats each, straight from the Kaleidobox's START SIMPLE. Tap one to hear it, then keep it.</p>
      <div class="kb-tabs">${FEELS.map((x, i) => `<button data-feel="${i}" aria-pressed="${i === S.feel}">${x.name}</button>`).join('')}<span class="kb-chip" style="align-self:center;margin-left:6px">${esc(f.line)}</span></div>
      <div class="kb-choices">${BEATS.map((b, i) => b.feel !== S.feel ? '' : `<button class="kb-choice" data-beat="${i}" aria-pressed="${S.beat === i}" style="--c:${PART.beat.color}"><b>${esc(b.name)}</b><span>${esc(b.line)}</span></button>`).join('')}</div>
      <div class="kb-row"><button class="kb-btn gold" data-act="keep-beat" ${S.beat == null ? 'disabled' : ''}>Keep it</button>${made('beat') ? '<button class="kb-link" data-go="idea">Back to your idea</button>' : ''}</div>`;
    } else if (view === 'next') {
      h += `<h3>What next?</h3><p>Any order. Everything plays in time and in ${keyName(KEYS[S.key])}.</p>
      <div class="kb-choices">
        ${['bass', 'synth', 'chords'].map(p => `<button class="kb-choice big${made(p) ? ' added' : ''}" data-go="lines" data-tab="${p}" style="--c:${PART[p].color}"><b>${PART[p].name}</b><span>${{ bass: 'A bass line under the beat', synth: 'Something on top', chords: 'The chords going round' }[p]}</span></button>`).join('')}
        <button class="kb-choice big${made('voice') ? ' added' : ''}" data-go="sing" style="--c:${PART.voice.color}"><b>Sing or play over it</b><span>Your voice, a guitar, anything, looped</span></button>
        <button class="kb-choice big" data-go="idea" style="--c:#a39a8a"><b>Just jam</b><span>Go to your idea</span></button>
      </div>
      <div class="kb-row"><button class="kb-link" data-go="beat">Change the beat</button></div>`;
    } else if (view === 'lines') {
      const list = tab === 'chords' ? CHORD_LINES : LINES[tab];
      h += `<h3>Pick ${tab === 'chords' ? 'the chords' : `a ${tab} line`}</h3>
      <div class="kb-row" style="margin-bottom:10px"><span class="kb-chip">You're in ${keyName(KEYS[S.key])}</span><button class="kb-btn small" data-act="key">Try another key</button></div>
      <div class="kb-tabs">${['bass', 'synth', 'chords'].map(p => `<button data-go="lines" data-tab="${p}" aria-pressed="${p === tab}" class="${made(p) ? 'added' : ''}">${PART[p].name}</button>`).join('')}</div>
      <div class="kb-choices">${list.map((l, i) => `<button class="kb-choice" data-line="${i}" aria-pressed="${S[tab] === i}" style="--c:${PART[tab].color}"><b>${esc(l.name)}</b><span>${esc(l.line)}</span></button>`).join('')}</div>
      <div class="kb-row"><button class="kb-btn gold" data-act="keep-line" ${S[tab] == null ? 'disabled' : ''}>Keep it</button><button class="kb-btn" data-act="not-now">Not now</button></div>`;
    } else if (view === 'sing') {
      const canRec = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
      h += `<h3>Sing or play over it</h3><p>Headphones on, so the beat stays out of the mic. Hum, sing, play a guitar or tap the table: it records one time round (four bars) after a bar to get ready, and loops it with the rest.</p>`;
      if (!canRec) h += `<p>This browser can't use a microphone here. The full box records anything you plug in.</p><div class="kb-row"><button class="kb-btn" data-go="next">Back</button></div>`;
      else if (S.voiceFresh && !rec) h += `<div class="kb-status">Listen back</div><div class="kb-row" style="margin-top:8px"><button class="kb-btn gold" data-act="keep-voice">Keep it</button><button class="kb-btn" data-act="rec">Try again</button><button class="kb-btn" data-act="not-now">Not now</button></div>`;
      else h += `<div class="kb-row" style="margin:4px 0 10px"><div class="kb-status">${rec ? 'Get ready' : micError ? esc(micError) : S.beat == null ? 'Pick a beat first' : 'Ready'}</div><div class="kb-meter"><i></i></div></div>
        <div class="kb-row">${rec ? '<button class="kb-btn" data-act="cancel-rec">Cancel</button>' : `<button class="kb-btn rec" data-act="rec" ${S.beat == null ? 'disabled' : ''}>● Rec</button>`}<button class="kb-btn" data-act="not-now">Not now</button></div>`;
    } else if (view === 'idea') {
      const parts = ['beat', 'bass', 'synth', 'chords', 'voice'].filter(made);
      const sub = p => p === 'beat' ? BEATS[S.beat].name : p === 'voice' ? 'looped' : p === 'chords' ? CHORD_LINES[S.chords].name : LINES[p][S[p]].name;
      h += `<h3>Your idea</h3><p>${parts.length ? `${S.bpm} BPM in ${keyName(KEYS[S.key])}. Tap a tile to take it out or bring it back in.` : 'Nothing kept yet. Start with a beat.'}</p>
      <div class="kb-tiles">${parts.map(p => `<button class="kb-tile${S.muted[p] ? ' muted' : ''}" data-tile="${p}" style="--c:${PART[p].color}"><b>${PART[p].name}</b><span>${esc(sub(p))}${S.muted[p] ? ' · tap to bring in' : ''}</span></button>`).join('')}
        <button class="kb-tile add" data-go="${made('beat') ? 'next' : 'beat'}"><b>+ Add a part</b></button></div>
      <div class="kb-row"><button class="kb-btn" data-act="save" ${!parts.length || !window.MediaRecorder ? 'disabled' : ''}>${saving ? 'Saving two times round…' : '⤓ Save audio'}</button>
        <button class="kb-btn" data-act="over">${sure ? 'Sure? Start over' : 'Start over'}</button><span class="grow"></span>
        <a class="kb-cta" href="${KB_CONFIG.url}" target="_blank" rel="noopener">Make it a song in the full box ↗</a></div>`;
    }
    guide.innerHTML = h;
  }

  /* the rail */
  function renderRail() {
    rail.innerHTML = KB_CONFIG.tools.map(t => {
      const here = mode === 'simple' ? !!t.simple : !!t.scene;
      const label = !here ? 'locked' : mode === 'scenes' ? 'scene' : made(t.simple) ? 'in' : S[t.simple] != null ? 'trying' : 'add';
      return `<button class="kb-tool${here ? '' : ' locked'}" data-tool="${t.id}"><i style="background:${t.color}"></i><b>${t.name}</b><em>${label}</em><span class="led"></span></button>`;
    }).join('');
  }

  veil.addEventListener('click', async e => {
    if (e.target === veil) return close();
    const b = e.target.closest('button'); if (!b) return;
    const a = b.dataset.act;
    if (b.dataset.mode) { setMode(b.dataset.mode); if (mode === 'scenes') play(); }
    else if (a === 'play' && playing) stop();
    else if (a === 'play') { if (mode === 'simple' && S.beat == null && S.bass == null && S.synth == null && S.chords == null) { setBeat(BEATS.findIndex(x => x.feel === S.feel)); } else play(); }
    else if (a === 'stop') stop();
    else if (a === 'close') close();
    else if (a === 'slower' || a === 'faster') { if (S.voice) say('The tempo is set by your recording'); else setTempo(S.bpm + (a === 'faster' ? 2 : -2)); }
    else if (b.dataset.scene) { setScene(+b.dataset.scene); play(); }
    else if (b.dataset.feel) { S.feel = +b.dataset.feel; renderGuide(); }
    else if (b.dataset.beat) setBeat(+b.dataset.beat);
    else if (a === 'keep-beat') { S.kept.beat = true; say('Added · Beat', true); go(made('bass') || made('synth') || made('chords') || made('voice') ? 'idea' : 'next'); }
    else if (b.dataset.go) go(b.dataset.go, b.dataset.tab);
    else if (b.dataset.line) setLine(tab, +b.dataset.line);
    else if (a === 'key') { setKey((S.key + 1) % KEYS.length); say(`Now in ${keyName(KEYS[S.key])}`); }
    else if (a === 'keep-line') { S.kept[tab] = true; trial = null; say(`Added · ${PART[tab].name}`, true); go('idea'); }
    else if (a === 'not-now') go(made('beat') ? (view === 'lines' || view === 'sing' ? 'next' : 'idea') : 'beat');
    else if (a === 'rec') {
      micError = ''; S.voiceFresh = false; S.voice = S.voicePrev || null;
      try { await startTake(); } catch (err) { micError = 'No microphone (allow it in your browser and try again)'; }
      renderGuide();
    }
    else if (a === 'cancel-rec') { cancelTake(); renderGuide(); }
    else if (a === 'keep-voice') { S.kept.voice = true; S.voiceFresh = false; S.voicePrev = S.voice; closeMic(); say('Added · My voice', true); go('idea'); }
    else if (b.dataset.tile) setMuted(b.dataset.tile, !S.muted[b.dataset.tile]);
    else if (a === 'save') { if (saveAudio()) say('Recording two times round, then it downloads'); }
    else if (a === 'over') { if (!sure) { sure = true; renderGuide(); } else { closeMic(); startOver(); trial = null; go('beat'); } }
    else if (b.dataset.tool) {
      const t = KB_CONFIG.tools.find(x => x.id === b.dataset.tool);
      if (mode === 'simple' && t.simple) {
        if (t.simple === 'beat') go('beat'); else if (t.simple === 'voice') go('sing'); else go('lines', t.simple);
        if (t.simple !== 'beat' && S.beat == null) say('Pick a beat too');
      } else say(mode === 'scenes' && t.scene ? `${t.name} comes and goes with the scene. In START SIMPLE you add parts yourself.` : `${t.name} is in the full box at kaleidobox.app →`);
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
  function look() {
    if (mode === 'scenes') return { segs: scene.segs, hue: scene.hue };
    const f = FEELS[S.feel]; return { segs: f.segs + (S.bass != null ? 2 : 0), hue: f.hue + S.key * 25 };
  }
  function frame(now) {
    const b = bands(), lv = b ? b.reduce((a, x) => a + x, 0) / b.length : .12 + Math.sin(now / 900) * .05, L = look();
    drawMandala(cx, cv.width, now / 1000, { segs: L.segs, hue: L.hue + (knobs.color - .5) * 160, spin: knobs.spin, level: lv,
      bands: b || [.3, .35, .25, .2, .3, .2, .15, .1].map((x, i) => x + Math.sin(now / 700 + i) * .08) });
    const m = $('.kb-meter i'); if (m) m.style.width = `${Math.min(100, (mic ? mic.level : 0) * 400)}%`;
    raf = requestAnimationFrame(frame);
  }
  function open(cb) {
    onClose = cb || null; veil.hidden = false; requestAnimationFrame(() => veil.classList.add('open'));
    cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    setTimeout(() => ($('.kb-choice') || $('[data-act="play"]')).focus(), 60);
    refresh(); refreshKnobs();
  }
  function close() {
    stop(); cancelTake(); closeMic(); veil.classList.remove('open'); cancelAnimationFrame(raf);
    setTimeout(() => { veil.hidden = true; }, 400);
    if (onClose) onClose();
  }
  function refresh() {
    const simple = mode === 'simple';
    $$('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
    $('[data-act="play"]').setAttribute('aria-pressed', playing); $('[data-act="play"]').textContent = playing ? '■ Stop' : '▶ Play';
    $('.kb-scenes').hidden = simple; guide.hidden = !simple;
    $$('.kb-tempo .small').forEach(b => { b.hidden = !simple; b.disabled = !!S.voice; });
    $$('.kb-scene').forEach(b => b.setAttribute('aria-pressed', SCENES[+b.dataset.scene] === scene));
    $('[data-lcd="bpm"]').firstChild.textContent = simple ? S.bpm : scene.bpm.toFixed(1);
    $('[data-lcd="sec"] small').textContent = simple ? 'KEY' : 'SECTION';
    hint.textContent = simple ? (S.beat == null ? 'Pick a beat' : 'Press play') : 'Press play';
    hint.style.opacity = playing ? 0 : .75;
    renderRail();
    if (simple) renderGuide();
    onStep(step);
  }
  function refreshKnobs() {
    $$('.kb-knob').forEach(k => { const v = knobs[k.dataset.knob]; k.querySelector('.cap').style.transform = `rotate(${-135 + v * 270}deg)`; k.querySelector('output').textContent = Math.round(v * 100); k.setAttribute('aria-valuenow', Math.round(v * 100)); k.setAttribute('role', 'slider'); k.setAttribute('aria-valuemin', 0); k.setAttribute('aria-valuemax', 100); });
  }
  function hitAt(p, i) {
    if (p === 'beat') { const b = BEATS[S.beat], j = i % b.rows[0].length; return [0, 1, 2].some(r => b.rows[r][j] && b.rows[r][j] !== '.'); }
    if (p === 'voice') return i % 16 === 0;
    return !!(notes[p] && notes[p][i]);
  }
  function onStep(stp) {
    const sec = Math.floor(stp / 64) % scene.sections.length, i = stp % 16, li = stp % LOOP_STEPS;
    $('[data-lcd="sec"]').firstChild.textContent = mode === 'simple' ? keyName(KEYS[S.key]) : playing ? SECTION_NAMES[sec] : 'Stand by';
    $$('.kb-tool').forEach(b => {
      const t = KB_CONFIG.tools.find(x => x.id === b.dataset.tool);
      let live = false, hit = false;
      if (mode === 'simple') { live = !!t.simple && partOn(t.simple); hit = live && hitAt(t.simple, li); }
      else {
        const id = t.id; live = sceneOn(id);
        if (live && id === 'drums') hit = !!(lane(scene.drums.kick, i) || lane(scene.drums.clap, i));
        if (live && id === 'bass' && scene.bass) { const n = scene.bass.split(' ')[i]; hit = !!n && n !== '.'; }
        if (live && (id === 'synth' || id === 'drone' || id === 'vocoder')) hit = i % 4 === 0;
      }
      b.classList.toggle('live', live); b.classList.toggle('hit', hit);
    });
    if (mode !== 'simple') return;
    $$('.kb-tile[data-tile]').forEach(b => b.classList.toggle('hit', partOn(b.dataset.tile) && hitAt(b.dataset.tile, li)));
    const status = $('.kb-status');
    if (status && rec) {
      status.textContent = stp < rec.startStep ? `Get ready · ${Math.ceil((rec.startStep - stp) / 16)}` : `Recording · bar ${Math.min(4, Math.floor((stp - rec.startStep) / 16) + 1)} of 4`;
    }
  }
  return { open, close, refresh, refreshKnobs, onStep };
}

window.Kaleidobox = {
  drawMandala, SCENES, BEATS, LINES, CHORD_LINES, config: KB_CONFIG,
  open(cb) { if (!ui) ui = build(); ui.open(cb); },
};
})();
